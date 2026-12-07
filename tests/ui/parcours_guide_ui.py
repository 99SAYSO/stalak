"""Test: the guided journey of a phone (owner's « oui » of 3/12 on docs/audit/maquettes/parcours-guide-2026-12-03, with his 3
touch-ups and the new step 1; branch app/parcours-guide). Python Playwright (chromium, iPhone 12, English).

    python3 /abs/path/tests/ui/parcours_guide_ui.py <built public/ folder>

Asked for with window.__stalakGuideOn (under test the journey stays off, so the older tests keep the screens they know).
1. Without the flag: nothing changes (« Choose my song », « See an example »).
2. The home, versions a and b: no tutorial at the first launch, no « See an example », « Make my video », the note kept under
   it, the mascot's blue bubble « Tap here, pick your song », the button beats; only the example video tells a from b.
3. TikTok format from the start, even when « Clip » was kept on this phone; no TikTok / Clip choice at step 1.
4. Step 1 of 3: the chorus is the part (« I picked your chorus. Give it a listen! »); « Chorus », « 15 s », « 30 s » in this
   order above the waveform; no « Listen », no « Play the part », no handles; « More settings » folded; « Continue » beats alone.
5. The frame slides under a finger: it lands on a bar, keeps its length, and the part plays by itself; « 15 s » makes it 15 s.
6. A song without a chorus: its 15 strongest seconds, « I picked a part for you. Give it a listen! », « Chorus » greyed.
7. Step 2 of 3: « Tap, rap your part, tap again. », « Film take 1 » beats; with 2 takes « Continue » beats, the bubble is gone.
8. « Continue » goes straight to the edit (no lyrics step); the bar has 3 parts; back from the edit: the takes.
9. The lyrics are a tool of the edit: its « edit the lyrics » button opens them, back returns to the edit.
10. The nudge: after the wait without a touch, « Export my video » beats and the mascot says « Looks fire. Export it! »; a touch
    takes it away; the next time the button beats again, without the bubble; no counter on screen.
11. Signed in: a giant « New edit », no « See an example ».
12. The offer after a free video is saved: Creator Plus alone (« 10 different edits of this song for the week », the logo
    argument kept, « Get Creator Plus »), one discreet link « Just remove the logo — Pro », no « Maybe later » button.
    No error in the page."""
import array, functools, http.server, json, math, os, random, shutil, sys, tempfile, threading, wave
os.environ.setdefault('PLAYWRIGHT_BROWSERS_PATH', '/opt/pw-browsers')
from playwright.sync_api import sync_playwright

PUBLIC = os.path.abspath(sys.argv[1])
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from _probe import add_probe
results = []


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass


def check(name, ok, info=''):
    results.append(bool(ok))
    print(('PASS ' if ok else 'FAIL ') + name + (('  — ' + str(info)) if info and not ok else ''), flush=True)


def ev(pg, c): return pg.evaluate('s => __ev(s)', c)
def vis(pg, sel): return pg.evaluate("s => { const e = document.querySelector(s); return !!e && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden' && !e.hidden; }", sel)
def txt(pg, sel): return pg.evaluate("s => { const e = document.querySelector(s); return e ? e.textContent.trim() : null; }", sel)
def rect(pg, sel): return pg.evaluate("s => { const r = document.querySelector(s).getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; }", sel)
def whole(pg, sels):
    """(4/12, owner: nothing is ever cut at the sides) each element shown stays inside the screen, and inside what clips it, while it moves"""
    bad = []
    for k in range(4):
        bad += pg.evaluate("""sels => sels.map(s => { const e = document.querySelector(s); if (!e || !e.getClientRects().length || e.hidden) return null; const r = e.getBoundingClientRect();
          let lo = 1, hi = innerWidth - 1; for (let p = e.parentElement; p && p !== document.documentElement; p = p.parentElement){ const c = getComputedStyle(p); if (c.position === 'fixed') break; if (c.overflowX !== 'visible'){ const q = p.getBoundingClientRect(); lo = Math.max(lo, q.left); hi = Math.min(hi, q.right); } }
          return r.left < lo - 0.5 || r.right > hi + 0.5 ? s + ' ' + Math.round(r.left) + '..' + Math.round(r.right) + ' / ' + Math.round(lo) + '..' + Math.round(hi) : null; }).filter(Boolean)""", sels)
        pg.wait_for_timeout(260)
    return sorted(set(bad))


def ice_out(pg, sel='#mhNew', radius=28):
    """(4/12, 5 h, owner's iPhone: the ice cap came out of the round corners of « New edit ») the number of pixels the band of ice
    paints OUTSIDE the card's rounded shape: two pictures of the top of the card, with and without its ::before, everything else
    frozen; any pixel that differs outside the rounded rectangle is ice out of the card."""
    import io
    from PIL import Image, ImageChops
    pg.add_style_tag(content='*,*::before,*::after{animation:none !important;transition:none !important}')
    pg.wait_for_timeout(300)
    r = rect(pg, sel); pad = 10; clip = {'x': r[0] - pad, 'y': r[1] - pad, 'width': r[2] + 2 * pad, 'height': 90}
    a = Image.open(io.BytesIO(pg.screenshot(clip=clip))).convert('RGB')
    tag = pg.add_style_tag(content=sel + '::before{display:none !important}'); pg.wait_for_timeout(200)
    b = Image.open(io.BytesIO(pg.screenshot(clip=clip))).convert('RGB')
    tag.evaluate('e => e.remove()')
    k = a.width / clip['width']; d = ImageChops.difference(a, b).load(); out = inside = 0
    x0, y0, x1, R = pad * k, pad * k, (pad + r[2]) * k, radius * k
    for y in range(a.height):
        for x in range(a.width):
            if max(d[x, y]) < 24: continue
            ok = x0 <= x <= x1 and y >= y0
            if ok and y < y0 + R:
                cx = x0 + R if x < x0 + R else x1 - R if x > x1 - R else None
                if cx is not None and (x - cx) ** 2 + (y - (y0 + R)) ** 2 > (R + k) ** 2: ok = False
            if ok: inside += 1
            else: out += 1
    return out, inside


def pulses(pg): return pg.evaluate("() => [...document.querySelectorAll('button, label')].filter(e => e.getClientRects().length && getComputedStyle(e).animationName === 'gdPulse').map(e => e.id || e.className)")


def song(path, plan):
    """A song at 120 BPM made of 8-bar parts: 'i' intro, 'v' verse, 'c' chorus (louder, its own tune, always the same), 'w'
    another verse with its own tune. 22.05 kHz mono."""
    sr, beat = 22050, 0.5; rnd = random.Random(3)
    tunes = {'v': [220, 0, 262, 0, 196, 0, 220, 247], 'c': [440, 523, 587, 523, 659, 587, 523, 440], 'i': [220, 0, 0, 0, 196, 0, 0, 0], 'w': [175, 208, 0, 233, 0, 175, 156, 0]}
    def part(k, bars):
        n = int(bars * 4 * beat * sr); x = [0.0] * n
        def add(f, t, d, a, dec):
            i0 = int(t * sr); w = 2 * math.pi * f / sr
            for i in range(min(int(d * sr), n - i0)): x[i0 + i] += a * math.sin(w * i) * math.exp(-dec * i / sr)
        def noise(t, d, a, dec):
            i0 = int(t * sr)
            for i in range(min(int(d * sr), n - i0)): x[i0 + i] += a * (rnd.random() * 2 - 1) * math.exp(-dec * i / sr)
        for b in range(bars):
            for q in range(4):
                t = (b * 4 + q) * beat
                if k != 'i':
                    if q in (0, 2): add(60, t, .18, .9, 18)
                    if q in (1, 3): noise(t, .15, .4 if k == 'c' else .25, 28)
                    noise(t, .04, .2, 120); noise(t + beat / 2, .04, .2, 120)
                f = tunes[k][(b * 4 + q) % 8]
                if f: add(f, t, beat * .9, .5 if k == 'c' else .22, 3)
                if k == 'c': add((f or 330) * 1.5, t, beat * .9, .3, 3); add(110, t, beat, .4, 2)
        g = 1.0 if k == 'c' else .3 if k == 'i' else .55
        return [v * g for v in x]
    made, out = {}, []
    for k, bars in plan:
        if (k, bars) not in made: made[(k, bars)] = part(k, bars)
        out += made[(k, bars)]
    m = max(abs(v) for v in out) or 1
    w = wave.open(path, 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr)
    w.writeframes(array.array('h', [int(v / m * 0.9 * 32767) for v in out]).tobytes()); w.close()


FLAGS = 'window.__stalakM2on = 1; window.__stalakM3on = 1; window.__stalakM4on = 1; window.__stalakM5on = 1; try { localStorage.setItem("stalak:onbdone", "1"); } catch(e){}'
GUIDE = FLAGS + 'window.__stalakGuideOn = 1; window.__stalakNudgeMs = 3000;'
ME = {"user": {"id": "u_test", "email": "a@b.co", "name": "sayso", "plan": "free"}}


def main():
    tmp = tempfile.mkdtemp(); site = tmp + '/site'; shutil.copytree(PUBLIC, site); add_probe(site)
    ref = tmp + '/refrain.wav'; song(ref, [('i', 4), ('v', 8), ('c', 8), ('v', 8), ('c', 8), ('v', 4)])
    flat = tmp + '/sans.wav'; song(flat, [('i', 4), ('v', 8), ('w', 8)])
    takes = [os.path.join(PUBLIC, 'demo', 'example', 'take%d.mp4' % i) for i in (1, 2)]
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=site)); threading.Thread(target=srv.serve_forever, daemon=True).start()
    base = 'http://127.0.0.1:%d/' % srv.server_address[1]
    with sync_playwright() as PW:
        b = PW.chromium.launch(args=['--autoplay-policy=no-user-gesture-required']); errs = []
        def page(init, me=None):
            ctx = b.new_context(**PW.devices['iPhone 12'], locale='en-US'); ctx.add_init_script(init)
            ctx.route('**/api/**', lambda r: r.fulfill(status=200, content_type='application/json', body=json.dumps(me)) if (me and r.request.url.split('?')[0].endswith('/api/me')) else r.fulfill(status=204, body=''))
            pg = ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
            pg.goto(base, wait_until='load'); pg.wait_for_function('() => typeof window.__ev === "function" && window.StalakM && window.StalakM3', timeout=60000, polling=200); pg.wait_for_timeout(2500)
            return pg, ctx
        def load(pg, f):
            pg.set_input_files('#songFile', f); pg.wait_for_function('() => __ev("!!S.song && !S.song.demo && !!S.song.music && S.song.music.ready")', timeout=120000, polling=200)
            pg.wait_for_timeout(1500); ev(pg, 'stop(true)'); ev(pg, "status('')"); pg.wait_for_timeout(400)
        try:
            # 1. without the flag
            pg, ctx = page(FLAGS + 'try { localStorage.setItem("stalak:tuto", "1"); } catch(e){}')
            check('1. sans le drapeau : « Choose my song » et « See an example » restent', txt(pg, '#heroSong span') == 'Choose my song' and vis(pg, '#heroDemo') and not vis(pg, '#gdBub'), txt(pg, '#heroSong span'))
            ctx.close()
            # 2. the home, a and b
            for ab in 'ab':
                pg, ctx = page(GUIDE + 'window.__stalakHomeAB = "%s"; try { localStorage.setItem("stalak:kind", "clip"); } catch(e){}' % ab)
                pg.wait_for_timeout(1500)
                check('2%s. pas de tutoriel au premier lancement' % ab, not vis(pg, '.m4-tu') and ev(pg, "localStorage.getItem('stalak:tuto')") is None)
                check('2%s. « See an example » retiré, « Make my video »' % ab, not vis(pg, '#heroDemo') and not vis(pg, '#mhEx') and txt(pg, '#heroSong span') == 'Make my video', txt(pg, '#heroSong span'))
                check('2%s. la bulle bleue de la mascotte, le bouton pulse seul' % ab, vis(pg, '#gdBub') and txt(pg, '#gdBub span') == 'Tap here, pick your song' and pulses(pg) == ['heroSong'], pulses(pg))
                pr, bt = rect(pg, '#heroProof'), rect(pg, '#heroSong'); tb = rect(pg, '#tabBar')
                check('2%s. la note reste, en petit, sous le bouton et au-dessus de la barre' % ab, vis(pg, '#heroProof') and '4' in (txt(pg, '#heroProof') or '') and pr[1] >= bt[1] + bt[3] - 2 and pr[1] + pr[3] <= tb[1] + 2 and pr[3] < bt[3], (pr, bt, tb))
                w = whole(pg, ['#heroSong', '#gdBub > span', '#gdBub .gd-m', '#heroProof'])
                check('2%s. rien n’est coupé sur les côtés (bouton qui pulse, bulle, mascotte)' % ab, w == [], w)
                check('2%s. la mascotte du guide bouge toute seule' % ab, pg.evaluate("() => getComputedStyle(document.querySelector('#gdBub .gd-m')).animationName") == 'gdFly, gdLive')
                check('2%s. la vidéo d’exemple seulement en version b' % ab, vis(pg, '.hb-hero .hero-v') == (ab == 'b'))
                check('3%s. format TikTok au départ' % ab, ev(pg, 'S.kind') == 'reel')
                ctx.close()
            # 4. step 1, a song with a chorus
            pg, ctx = page(GUIDE)
            load(pg, ref)
            st = json.loads(ev(pg, "JSON.stringify({ a: S.segStart, b: S.segEnd, pick: S.segPick, c: segChorus(), step: S.step })"))
            check('4. le refrain est le passage de départ', st['pick'] == 'ref' and st['c'] and abs(st['a'] - st['c']['t0']) < 0.01 and 6 <= st['b'] - st['a'] <= 30.01, st)
            check('4. bulle « I picked your chorus. Give it a listen! »', vis(pg, '.m3-tip') and txt(pg, '.m3-tip p') == 'I picked your chorus. Give it a listen!', txt(pg, '.m3-tip p'))
            bs = pg.evaluate("() => [...document.querySelectorAll('#segQuick button')].filter(b => b.getClientRects().length).sort((x, y) => x.getBoundingClientRect().left - y.getBoundingClientRect().left).map(b => b.textContent.trim() + (b.getAttribute('aria-pressed') === 'true' ? '*' : ''))")
            qy, wy = rect(pg, '#segQuick')[1], rect(pg, '#wave')[1]
            check('4. « 15 s », « 30 s », « 60 s » au-dessus de la vague (plus de bouton « Chorus » : Sprint conversion, 7/12)', bs == ['15 s', '30 s', '60 s'] and qy < wy, (bs, qy, wy))
            check('4. plus de « Listen », « Play the part », poignées ni choix TikTok / Clip', not vis(pg, '#songPlay') and not vis(pg, '#segPlay') and not vis(pg, '#gripL') and not vis(pg, '#kindSeg'))
            check('4. le grand cadre sur la vague', vis(pg, '#wFrame') and rect(pg, '#wFrame')[2] > 20 and vis(pg, '#wPart'), txt(pg, '#wPart'))
            check('4. plus de « More settings » ; la bulle de la mascotte au-dessus du choix du passage, dès l’arrivée', not vis(pg, '.m3-more') and rect(pg, '.m3-tip')[1] + rect(pg, '.m3-tip')[3] <= rect(pg, '#songBox')[1] + 1 and pg.evaluate('() => scrollY') == 0, (rect(pg, '.m3-tip'), rect(pg, '#songBox')))
            nb = rect(pg, '#next1'); sb = rect(pg, '#songBox')
            check('4. tout se voit sans défiler : la bulle, le passage, « Continue »', sb[1] + sb[3] <= nb[1] + 2 and nb[1] + nb[3] <= pg.evaluate('() => innerHeight'), (sb, nb))
            w = whole(pg, ['#segQuick [data-q="ref"]', '#segQuick [data-q="60"]', '#wFrame', '.m3-tip p', '.m3-tip i', '#next1', '#songBox'])
            check('4. rien n’est coupé sur les côtés (boutons rapides, cadre, bulle, « Continue »)', w == [], w)
            check('4. la bulle : bleu clair, bien arrondie ; la mascotte bouge toute seule', pg.evaluate("() => { const c = getComputedStyle(document.querySelector('.m3-tip p')); return c.backgroundColor + ' ' + parseFloat(c.borderTopLeftRadius); }") == 'rgb(191, 227, 255) 24' and pg.evaluate("() => getComputedStyle(document.querySelector('.m3-tip i')).animationName") == 'gdFly, gdLive')
            check('4. « Step 1 of 3 », 3 parts dans la barre', txt(pg, '.m3-k') == 'Step 1 of 3' and pg.evaluate("() => [...document.querySelectorAll('.m3-segs li')].filter(l => l.getClientRects().length).length") == 3, txt(pg, '.m3-k'))
            check('4. « Continue » pulse seul', pulses(pg) == ['next1'], pulses(pg))
            # 5. the frame under a finger
            r = rect(pg, '#wave'); a, e2, d = ev(pg, '[S.segStart, S.segEnd, S.song.duration]'); x0 = r[0] + r[2] * ((a + e2) / 2 / d); y = r[1] + r[3] / 2
            cdp = ctx.new_cdp_session(pg)
            def touch(t, x): cdp.send('Input.dispatchTouchEvent', {'type': t, 'touchPoints': [] if t == 'touchEnd' else [{'x': x, 'y': y}]})
            touch('touchStart', x0)
            for k in range(1, 11): touch('touchMove', x0 - k * 6); pg.wait_for_timeout(30)
            touch('touchEnd', 0); pg.wait_for_timeout(900)
            s2 = json.loads(ev(pg, "JSON.stringify({ a: S.segStart, b: S.segEnd, play: S.playing, user: S.segUser, bar: S.song.beats.some((t, i) => i % 4 === S.song.down % 4 && Math.abs(Math.max(0, t) - S.segStart) < 0.002) })"))
            check('5. le cadre glisse au doigt, calé sur une mesure, même durée', s2['a'] < a - 1 and s2['bar'] and abs((s2['b'] - s2['a']) - (e2 - a)) < 0.01 and s2['user'], s2)
            check('5. le passage se joue tout seul au lâcher', s2['play'] is True, s2)
            check('5. la bulle s’en va une fois le passage changé', not vis(pg, '.m3-tip'))
            ev(pg, 'stop(true)'); pg.locator('#segQuick [data-q="15"]').tap(force=True); pg.wait_for_timeout(700)
            check('5. « 15 s » : 15 secondes', abs(ev(pg, 'S.segEnd - S.segStart') - 15) < 0.01 and '15 s' in (txt(pg, '#wPart') or ''), txt(pg, '#wPart'))
            ev(pg, 'stop(true)'); pg.locator('#segQuick [data-q="60"]').tap(force=True); pg.wait_for_timeout(700)
            check('5. « 60 s » : 60 secondes', abs(ev(pg, 'S.segEnd - S.segStart') - 60) < 0.01 and '60 s' in (txt(pg, '#wPart') or ''), txt(pg, '#wPart'))
            ev(pg, 'stop(true)')
            # 7. step 2
            pg.locator('#next1').tap(force=True); pg.wait_for_timeout(1500); ev(pg, "status('')")
            check('7. « Step 2 of 3 », la mascotte explique « Rap the same part in 2 different videos. » (7/12 au soir)', ev(pg, 'S.step') == 2 and txt(pg, '.m3-k') == 'Step 2 of 3' and vis(pg, '.m3-goal') and vis(pg, '.m3-gm') and txt(pg, '.m3-bn').startswith('Rap the same part in 2 different videos.'), (txt(pg, '.m3-k'), txt(pg, '.m3-bn')))
            check('7. « Film take 1 » pulse seul', pulses(pg) == ['recOpen'], pulses(pg))
            w = whole(pg, ['.m3-bn', '.m3-gm', '#recOpen', '#next2'])
            check('7. on arrive en haut de l’écran, la bulle et le bouton se voient sans défiler, rien n’est coupé', pg.evaluate('() => scrollY') == 0 and rect(pg, '.m3-goal')[1] + rect(pg, '.m3-goal')[3] < rect(pg, '#recOpen')[1] and w == [], (pg.evaluate('() => scrollY'), rect(pg, '.m3-goal'), rect(pg, '#recOpen'), w))
            pg.set_input_files('#takeFiles', takes); pg.wait_for_function('() => !document.querySelector("#next2").disabled', timeout=120000, polling=200); pg.wait_for_timeout(1500); ev(pg, "status('')")
            w = whole(pg, ['.m3-gb', '#next2', '#recOpen'])
            check('7. avec 2 prises « Continue » pulse seul, la bulle est partie', pulses(pg) == ['next2'] and not vis(pg, '.m3-tip') and w == [], (pulses(pg), w))
            # 8. straight to the edit
            pg.locator('#next2').tap(force=True); pg.wait_for_timeout(900); ev(pg, "status('')")
            on = pg.evaluate("() => [...document.querySelectorAll('.m3-segs li')].filter(l => l.getClientRects().length).map(l => l.classList.contains('on'))")
            check('8. « Continue » va droit au montage (pas d’étape paroles)', ev(pg, 'S.step') == 4 and on == [True, True, True], (ev(pg, 'S.step'), on))
            # 10. the nudge
            check('10. rien ne pulse avant l’attente, pas de compteur', pulses(pg) == [] and not vis(pg, '.m3-nudge') and not pg.evaluate("() => /No tap for/i.test(document.body.innerText)"), pulses(pg))
            pg.wait_for_timeout(3600)
            w = whole(pg, ['.m3-nudge p', '.m3-nudge i', '#expFab .expbar-go'])
            check('10. après l’attente : « Export my video » pulse, « Looks fire. Export it! »', pulses(pg) == ['btn expbar-go gd-pulse'] and vis(pg, '.m3-nudge') and txt(pg, '.m3-nudge p') == 'Looks fire. Export it!' and w == [], (pulses(pg), txt(pg, '.m3-nudge p'), w))
            pg.touchscreen.tap(195, 8); pg.wait_for_timeout(300)
            check('10. un toucher l’enlève', pulses(pg) == [] and not vis(pg, '.m3-nudge'), pulses(pg))
            pg.wait_for_timeout(3600)
            check('10. la fois suivante : le bouton pulse, sans la bulle', pulses(pg) == ['btn expbar-go gd-pulse'] and not vis(pg, '.m3-nudge'), pulses(pg))
            # 9. the lyrics, a tool of the edit
            pg.evaluate("() => document.querySelector('.m3-tools button[data-tool=\"ly\"]').click()"); pg.wait_for_timeout(700)
            check('9. l’outil « Paroles » du montage (7/12 : un champ pour les coller et « Done », dans le panneau)', vis(pg, '.m3-lq-t') and vis(pg, '.m3-lq-ok'))
            # (7/12 evening, owner: « l'ancien affichage ne doit plus être utilisé ») nothing in the panel leads to the old lyrics screen
            check('9. les paroles restent dans le panneau du montage : plus de lien vers l’ancien écran', pg.locator('.m3-lyedit').count() == 0 and ev(pg, 'S.step') == 4, ev(pg, 'S.step'))
            pg.evaluate("() => document.querySelector('#m3Sh_ly .m3-rd').click()"); pg.wait_for_timeout(600)
            pg.locator('.m3-back').tap(force=True); pg.wait_for_timeout(1200)
            check('8. retour depuis le montage : les prises', ev(pg, 'S.step') == 2, ev(pg, 'S.step'))
            ctx.close()
            # 6. no chorus
            pg, ctx = page(GUIDE)
            load(pg, flat)
            st = json.loads(ev(pg, "JSON.stringify({ a: S.segStart, b: S.segEnd, pick: S.segPick, c: segChorus(), e: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(k => { let s = 0, n = 0; for (let f = Math.floor(k * 2 * FPS); f < (k * 2 + 15) * FPS && f < S.song.rms.length; f++){ s += S.song.rms[f]; n++; } return s / n; }) })"))
            check('6. sans refrain : 15 s, « I picked a part for you. Give it a listen! »', st['pick'] == 'part' and not st['c'] and abs(st['b'] - st['a'] - 15) < 0.01 and txt(pg, '.m3-tip p') == 'I picked a part for you. Give it a listen!', (st, txt(pg, '.m3-tip p')))
            check('6. ce sont les 15 s les plus fortes', st['a'] >= 7.5, st)
            check('6. « Chorus » grisé', pg.evaluate("() => document.querySelector('#segQuick [data-q=\"ref\"]').disabled"))
            ctx.close()
            # 11 and 12. signed in
            pg, ctx = page(GUIDE + 'try { localStorage.setItem("stalak:hadAcct", "1"); } catch(e){}', me=ME)
            pg.wait_for_timeout(1000)
            nw, vw = rect(pg, '#mhNew'), pg.evaluate('() => [innerWidth, innerHeight]')
            w = whole(pg, ['#mhNew', '#mhNew .mh-go'])
            check('11. connecté : le gros bouton « Make my snippet » sur toute la largeur, sans « See an example » (5/12, lobby)', vis(pg, '#mhNew') and nw[3] >= 88 and nw[2] >= vw[0] - 60 and not vis(pg, '#mhNew b') and not vis(pg, '#mhEx') and txt(pg, '#mhNew .mh-go span') == 'Make my snippet' and w == [], (nw, txt(pg, '#mhNew .mh-go span'), vis(pg, '#mhNew b'), vis(pg, '#mhEx'), w, vw))
            ev(pg, 'ppOpen()'); pg.wait_for_timeout(800)
            check('12. l’offre : Creator Plus seul', vis(pg, '#proPop') and txt(pg, '#proPopT') == '10 different edits of this song for the week' and txt(pg, '#proPopGo') == 'Get Creator Plus', (txt(pg, '#proPopT'), txt(pg, '#proPopGo')))
            check('12. l’argument « sans logo » gardé', 'logo' in (txt(pg, '#proPop .pp-s') or '') and vis(pg, '#ppB') and 'PLUS' in (txt(pg, '#proPop .pp-fb figcaption') or ''), txt(pg, '#proPop .pp-s'))
            cp = ev(pg, "plMoney(plAmounts('creator').m, plAmounts('creator').cur)")
            check('12. le prix au mois de Creator Plus en premier (pas l’annuel)', txt(pg, '#ppAmt') == cp and not vis(pg, '#ppWas') and not vis(pg, '#ppMonths') and 'monthly' in (txt(pg, '#ppBill') or ''), (txt(pg, '#ppAmt'), cp, txt(pg, '#ppBill')))
            check('12. sans essai côté serveur pour Creator Plus : aucun essai annoncé', 'free' not in pg.locator('#proPop .pp-txt').inner_text().lower(), pg.locator('#proPop .pp-txt').inner_text())
            fa, fb = rect(pg, '#proPop .pp-fa figcaption'), rect(pg, '#proPop .pp-fb figcaption')
            check('12. les deux légendes (avec / sans le logo) ne se chevauchent pas', fa[0] + fa[2] <= fb[0] + 1, (fa, fb))
            lk, go = rect(pg, '#proPop .pp-also'), rect(pg, '#proPopGo')
            check('12. un petit lien « Just remove the logo — Pro » en bas, pas de « Maybe later »', txt(pg, '#proPop .pp-also') == 'Just remove the logo — Pro' and lk[1] > go[1] + go[3] - 2 and lk[3] < go[3] and not vis(pg, '#proPopLater'), (lk, go))
            # the 7-day trial, said only when the server gives it to Creator Plus and this account may have it
            ev(pg, "ppClose(), plCfg = Object.assign({}, plCfg || {}, { trial: { days: 7, plans: ['pro', 'creator'] } }), ACCT.state.entitlements = Object.assign({}, ACCT.state.entitlements || {}, { trialEligible: true }), ppOpen()"); pg.wait_for_timeout(800)
            check('12. avec l’essai côté serveur : « Try Creator Plus free for 7 days » (la ligne légale dit la suite)', txt(pg, '#proPopGo') == 'Try Creator Plus free for 7 days' and not vis(pg, '#ppBill'), (txt(pg, '#proPopGo'), txt(pg, '#ppBill')))
            lgt = 'Then ' + cp + '/month from ' + ev(pg, 'trialDay(7)') + ' unless you cancel. Cancel anytime.'   # 5/12, Juridique: the short line
            lg, gb = rect(pg, '#ppLegal'), rect(pg, '#proPopGo')
            check('12. la ligne légale de l’essai, lisible, juste avant le bouton', vis(pg, '#ppLegal') and txt(pg, '#ppLegal') == lgt and lg[1] + lg[3] <= gb[1] + 1 and pg.evaluate("() => parseFloat(getComputedStyle(document.querySelector('#ppLegal')).fontSize)") >= 13, (txt(pg, '#ppLegal'), lg, gb))
            w = whole(pg, ['#ppLegal', '#proPopGo', '#ppBill'])
            check('12. rien n’est coupé dans l’offre avec l’essai', w == [], w)
            ev(pg, "ppClose(), ACCT.state.entitlements = Object.assign({}, ACCT.state.entitlements || {}, { trialEligible: false }), ppOpen()"); pg.wait_for_timeout(800)
            check('12. déjà eu un essai : ni essai ni ligne légale, le prix au mois', not vis(pg, '#ppLegal') and txt(pg, '#proPopGo') == 'Get Creator Plus' and vis(pg, '#ppBill') and 'monthly' in (txt(pg, '#ppBill') or ''), (txt(pg, '#proPopGo'), vis(pg, '#ppLegal')))
            ev(pg, "ppClose(), plCfg = Object.assign({}, plCfg, { trial: { days: 7, plans: ['pro'] } }), ACCT.state.entitlements.trialEligible = true, ppOpen()"); pg.wait_for_timeout(800)
            check('12. essai réservé à Pro côté serveur : rien n’est annoncé sur Creator Plus', not vis(pg, '#ppLegal') and txt(pg, '#proPopGo') == 'Get Creator Plus', txt(pg, '#proPopGo'))
            pg.locator('#proPop .pp-also').tap(force=True); pg.wait_for_timeout(1200)
            check('12. le lien ouvre les formules', not vis(pg, '#proPop') and pg.evaluate('() => StalakM.view()') == 'pro', pg.evaluate('() => StalakM.view()'))
            ctx.close()
            # 13. the ice cap of « New edit » stays inside the card's round corners (EN and FR; Chrome's engine, and Safari's when it is there)
            for eng in ('chromium', 'webkit'):
                try: b2 = b if eng == 'chromium' else getattr(PW, eng).launch()
                except Exception as e: print('     (moteur %s absent ici : %s)' % (eng, str(e)[:60])); continue
                for lg in ('', 'fr/'):
                    ctx = b2.new_context(**PW.devices['iPhone 12'], locale='en-US'); ctx.add_init_script(GUIDE + 'try { localStorage.setItem("stalak:hadAcct", "1"); } catch(e){}')
                    ctx.route('**/api/**', lambda r: r.fulfill(status=200, content_type='application/json', body=json.dumps(ME)) if r.request.url.split('?')[0].endswith('/api/me') else r.fulfill(status=204, body=''))
                    pg = ctx.new_page(); pg.goto(base + lg, wait_until='load'); pg.wait_for_function('() => typeof window.__ev === "function" && window.StalakM', timeout=60000, polling=200); pg.wait_for_timeout(3000)
                    # (5/12, owner, mock-up « D2 ») the blue card and its ice cap are gone: one big yellow button with icicles under it, no filter
                    st = pg.evaluate("() => { const m = document.querySelector('#mhNew'), a = getComputedStyle(m, '::after'), b = getComputedStyle(m, '::before'), g = m.querySelector('.mh-go').getBoundingClientRect(); return [b.display, a.filter, getComputedStyle(m).backgroundColor, g.left >= 0 && g.right <= innerWidth, document.documentElement.scrollWidth <= innerWidth]; }")
                    check('13. %s %s : plus de carte bleue ni de glace au-dessus ; le bouton jaune entier, ses glaçons sans filtre' % (eng, lg or 'en'), st == ['none', 'none', 'rgba(0, 0, 0, 0)', True, True], st)
                    ctx.close()
                if eng != 'chromium': b2.close()
            check('aucune erreur dans la page', not errs, errs[:3])
        except Exception as e: check('déroulé complet', False, str(e)[:500])
        b.close()
    srv.shutdown(); shutil.rmtree(tmp, ignore_errors=True)
    print('%d/%d réussis' % (sum(results), len(results)))
    sys.exit(0 if all(results) else 1)


main()
