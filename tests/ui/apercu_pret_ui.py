"""Test of the honest preview (23/12/2026, mobile audit n° 1, 2 and 19; src/app.js oddOf / segFit / fillHoles / blackGate,
src/mobile3.js goalUi / rdyUi, src/sprint.js sync). Made-up songs with the videos of a phone: from another part of the song,
with another song, with no sound, with no picture. On a phone (EN, FR): the passage goes where the videos are, no black in the
edit, the doubtful video is named with another one offered, the preview plays by itself, « Listen » when the sound is kept
back, the export asks before a black part; the counters. On a computer: the passage stays, the export asks.

    python3 /abs/path/tests/ui/apercu_pret_ui.py <built public/ folder> [folder for the pictures]
    ONLY=move,odd,mute,black,desk to run some parts only"""
import functools, http.server, json, os, shutil, subprocess, sys, tempfile, threading, wave
os.environ.setdefault('PLAYWRIGHT_BROWSERS_PATH', '/opt/pw-browsers')
import numpy as np
from playwright.sync_api import sync_playwright

PUBLIC = os.path.abspath(sys.argv[1])
SHOTS = os.path.abspath(sys.argv[2]) if len(sys.argv) > 2 else None
ONLY = [x for x in os.environ.get('ONLY', '').split(',') if x]
SR = 22050
results = []
T = {'en': {'ok': "You’re ready! Let’s make your snippet.", 'mv': 'I picked the part your videos show.', 'rdy': 'Your snippet is ready!', 'sound': 'I can’t hear your song in take 2.', 'none': 'Take 2 has no sound, so I can’t sync it.',
            'pic': 'I can’t read the picture of take 2.', 'go': 'Pick another video', 'hear': 'Tap to hear it', 'cut': 'Keep the', 'any': 'Export anyway'},
     'fr': {'ok': 'T’es prêt ! On fait ton snippet.', 'mv': 'J’ai pris le moment que tes vidéos montrent.', 'rdy': 'Ton snippet est prêt !', 'sound': 'Je n’entends pas ton son dans la prise 2.', 'none': 'La prise 2 n’a pas de son : je ne peux pas la caler.',
            'pic': 'Je n’arrive pas à lire l’image de la prise 2.', 'go': 'Choisir une autre vidéo', 'hear': 'Écouter', 'cut': 'Garder les', 'any': 'Exporter quand même'}}
INIT = ('window.__stalakM2on = 1; window.__stalakM3on = 1; window.__stalakM4on = 1; window.__stalakM5on = 1; window.__stalakSCon = 1; window.__stalakGuideOn = 1; try { '
        'localStorage.setItem("stalak:tuto", "1"); localStorage.setItem("stalak:onbdone", "1"); } catch(e){}')


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass


def check(name, ok, info=''):
    results.append(bool(ok)); print(('PASS ' if ok else 'FAIL ') + name + (('  — ' + str(info)) if info != '' and not ok else ''), flush=True)
def ev(pg, c): return pg.evaluate('s => __ev(s)', c)
def norm(s): return (s or '').replace('\u00a0', ' ').replace('\u202f', ' ').strip()
def want(name): return not ONLY or name in ONLY
def shot(pg, name):
    if SHOTS: os.makedirs(SHOTS, exist_ok=True); pg.screenshot(path=os.path.join(SHOTS, name + '.png'))


def song(seed, dur, bpm):
    """drums, a bass, chords and a « voice » that never repeats: enough for a take to have one right place"""
    r = np.random.default_rng(seed); n = int(dur * SR); x = np.zeros(n); st = 15 / bpm
    def put(t, y):
        a = int(t * SR); m = min(len(y), n - a)
        if m > 0: x[a:a + m] += y[:m]
    t = np.arange(int(.25 * SR)) / SR; kick = .9 * np.sin(2 * np.pi * (50 * t + 6 * (1 - np.exp(-t * 30)))) * np.exp(-t * 14)
    K = r.random(16) < .25; K[0] = True; H = r.random(16) < .65; ch = r.integers(0, 12, 4)
    for i in range(int(dur / st)):
        q, bar = i % 16, i // 16
        if K[q]: put(i * st, kick)
        if q in (4, 12): u = np.arange(int(.18 * SR)) / SR; put(i * st, .5 * r.uniform(-1, 1, len(u)) * np.exp(-u * 22))
        if H[q]: u = np.arange(int(.05 * SR)) / SR; put(i * st, .2 * np.diff(r.uniform(-1, 1, len(u) + 1)) * np.exp(-u * 90))
        if q % 8 == 0:
            u = np.arange(int(8 * st * SR)) / SR; put(i * st, sum(.09 * np.sin(2 * np.pi * 220 * 2 ** ((ch[bar % 4] + k) / 12) * u) for k in (0, 3, 7)) * np.exp(-u * 1.2))
        if r.random() < .62:
            f0, F1, F2, L = r.uniform(130, 250), r.uniform(350, 850), r.uniform(1000, 2500), r.uniform(.6, 1.5) * st
            u = np.arange(int(L * SR)) / SR; h = np.arange(1, 16)[:, None] * f0
            put(i * st + r.random() * .02, .35 * (np.sin(2 * np.pi * h * u) * (np.exp(-((h - F1) / 150) ** 2) + .7 * np.exp(-((h - F2) / 250) ** 2) + .05)).sum(0) * np.sin(np.pi * u / L))
    return x / max(1e-6, np.abs(x).max()) * .8


def wav(path, x):
    with wave.open(path, 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x, -1, 1) * 32767).astype('<i2').tobytes())


def media(d):
    ff = shutil.which('ffmpeg'); A, B = song(5, 60, 92), song(6, 60, 92); wav(os.path.join(d, 'a.wav'), A)
    def take(name, x, a, dur, hue, sound=True):
        y = x[int(a * SR):int((a + dur) * SR)].copy(); rr = np.random.default_rng(1)
        y = np.diff(y, prepend=0) * 1.5 + .4 * y; y += rr.normal(0, .25 * np.sqrt((y ** 2).mean()), len(y)); p = os.path.join(d, name + '.wav'); wav(p, y / np.abs(y).max() * .7)
        subprocess.run([ff, '-nostdin', '-v', 'error', '-y', '-f', 'lavfi', '-i', 'testsrc2=s=360x640:r=30:d=%s,hue=h=%d' % (dur, hue)] + (['-i', p, '-c:a', 'aac'] if sound else []) +
                       ['-c:v', 'libx264', '-preset', 'ultrafast', '-pix_fmt', 'yuv420p', '-g', '30', '-shortest', os.path.join(d, name + '.mp4')], check=True)
    take('in1', A, 34, 18, 0); take('in2', A, 36.5, 17, 90); take('in3', A, 33, 9, 180)   # the same moment of the song, 34 s or so
    take('early', A, 2, 17, 240); take('other', B, 20, 16, 140); take('mute', A, 34, 14, 300, False)
    open(os.path.join(d, 'broken.mp4'), 'wb').write(b'\x00\x00\x00\x18ftypisom' + bytes(range(256)) * 400)


def open_page(b, PW, base, lang, dev, init=''):
    kw = dict(PW.devices[dev]) if dev != 'desktop' else {'viewport': {'width': 1280, 'height': 800}}
    ctx = b.new_context(**kw, locale='fr-FR' if lang == 'fr' else 'en-US'); ctx.add_init_script(INIT + init); sent = []
    def api(r):
        if r.request.url.split('?')[0].endswith('/api/event'):
            try: sent.append(json.loads(r.request.post_data or '{}'))
            except Exception: pass
        return r.fulfill(status=204, body='')
    ctx.route('**/api/**', api)
    pg = ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    pg.goto(base + ('fr/' if lang == 'fr' else ''), wait_until='load', timeout=120000)
    pg.wait_for_function('() => typeof window.__ev === "function" && window.StalakM && window.StalakSprint && !!window.StalakSprint.exportAsk', timeout=60000, polling=200)
    pg.wait_for_timeout(600); return ctx, pg, errs, sent


def load(pg, d, a=4, L=15):
    """the song, the passage at a, then the takes step"""
    pg.set_input_files('#songFile', os.path.join(d, 'a.wav')); pg.wait_for_function('() => __ev("!!S.song")', timeout=60000)
    ev(pg, "S.segPick = null, segPut(%s, %s), S.segUser = true, rebuild(false), go(2), 0" % (a, a + L)); pg.wait_for_timeout(300)
def add(pg, d, names):
    pg.set_input_files('#takeFiles', [os.path.join(d, n + '.mp4') for n in names])
    pg.wait_for_function('() => __ev("!document.querySelector(\'#takeFiles\').value")', timeout=120000); pg.wait_for_timeout(400)
def names(sent): return [e.get('name') + (':' + e['cat'] if e.get('cat') else '') for e in sent]
def bubble(pg): return norm(pg.locator('.m3-bn > span').first.text_content())
NOSIDE = '() => document.documentElement.scrollWidth <= document.documentElement.clientWidth'


def move(b, PW, base, d, lang, dev):
    t, tag = T[lang], '%s %s' % (dev, lang); ctx, pg, errs, sent = open_page(b, PW, base, lang, dev); load(pg, d); add(pg, d, ['in1', 'in2', 'in3'])
    seg = ev(pg, '[S.segStart, S.segEnd]'); black = ev(pg, 'blackSecs()')
    check(tag + ' · vidéos d’un autre moment : le passage va où elles sont, même durée', seg[0] >= 32.9 and seg[1] <= 53.6 and seg[1] - seg[0] > 14.5, seg)
    check(tag + ' · … aucune image noire dans le montage, plusieurs prises utilisées', black == 0 and ev(pg, 'new Set(S.cuts.map(c => c.take)).size') >= 2, [black, ev(pg, 'S.cuts.map(c => [c.t0, c.t1, c.take.id, c.take.offset, c.take.duration])')])
    check(tag + ' · … la bulle le dit', t['mv'] in bubble(pg), bubble(pg)); shot(pg, 'deplace-prises-%s-%s' % (lang, dev.replace(' ', '')))
    pg.locator('#next2').click(force=True); pg.wait_for_function('() => __ev("S.step === 4 && S.playing")', timeout=8000)
    check(tag + ' · l’aperçu se lance tout seul', True); pg.wait_for_timeout(3600)
    ti = norm(pg.locator('.m3-rdy').text_content()); check(tag + ' · le titre dit « prêt », sans redire le passage déjà annoncé', t['rdy'] in ti and t['mv'] not in ti, ti)
    n = names(sent); check(tag + ' · mesures : aperçu lu (tout seul), passage déplacé, pas d’image noire', 'preview_play:auto' in n and 'seg_moved' in n and 'preview_auto' in n and not any(x.startswith('preview_black') or x.startswith('take_doubt') for x in n), n)
    check(tag + ' · pas de bouton « %s » quand le son sort' % t['hear'], not ev(pg, '!!S.mute') and pg.locator('.m3-play.hear').count() == 0)
    r = pg.evaluate("""() => { const q = s => document.querySelector(s).getBoundingClientRect(), v = q('#view'), e = q('#expFab .expbar-go'), tl = q('#p4 .tlwrap'), to = q('.m3-tools'), h = q('.m3-rdy'), bar = q('.m3-bar');
      return { v: [v.width, v.height, v.top], free: e.top - to.bottom, exp: e.bottom <= innerHeight, title: h.top - bar.bottom + 12, share: v.height / innerHeight, y: scrollY }; }""")
    print('   aperçu', tag, r); shot(pg, 'apercu-%s-%s' % (lang, dev.replace(' ', '')))
    check(tag + ' · « Exporter » visible, la frise et les outils au-dessus', r['exp'] and r['free'] >= 0, r)
    pg.wait_for_function('() => __ev("!S.playing")', timeout=25000); pg.wait_for_timeout(300)
    check(tag + ' · mesure : aperçu vu jusqu’au bout', 'preview_full' in names(sent), names(sent))
    check(tag + ' · rien ne dépasse, aucune erreur', pg.evaluate(NOSIDE) and not errs, errs); ctx.close()


def odd(b, PW, base, d, lang, dev):
    t, tag = T[lang], '%s %s' % (dev, lang)
    for kind, f in (('sound', 'other'), ('none', 'mute'), ('pic', 'broken')):
        ctx, pg, errs, sent = open_page(b, PW, base, lang, dev); load(pg, d, 35); add(pg, d, ['in1', f]); pg.wait_for_timeout(300)
        if kind == 'pic': pg.wait_for_function('() => __ev("S.takes.some(t => t.unreadable)")', timeout=60000); pg.wait_for_timeout(300)
        w = bubble(pg); btn = pg.locator('.m3-sw')
        check(tag + ' · %s : la bulle nomme la vidéo, jamais « prêt »' % kind, w == t[kind] and btn.is_visible() and norm(btn.text_content()) == t['go'], [w, ev(pg, 'S.takes.map(t => [t.status, t.odd, t.conf])')])
        check(tag + ' · %s : la bulle tient dans l’écran' % kind, pg.evaluate("() => { const r = document.querySelector('.m3-bn').getBoundingClientRect(), g = document.querySelector('.m3-grid').getBoundingClientRect(); return r.right <= innerWidth && r.bottom <= g.top; }") and pg.evaluate(NOSIDE))
        check(tag + ' · %s : mesure « vidéo douteuse »' % kind, 'take_doubt:' + kind in names(sent), names(sent)); shot(pg, 'doute-%s-%s-%s' % (kind, lang, dev.replace(' ', '')))
        if kind == 'sound':
            with pg.expect_file_chooser() as fc: btn.click()
            fc.value.set_files(os.path.join(d, 'in2.mp4')); pg.wait_for_function('() => __ev("!document.querySelector(\'#takeFiles\').value && S.takes.length === 2 && S.takes.every(t => t.status !== \'pending\')")', timeout=60000); pg.wait_for_timeout(400)
            check(tag + ' · « %s » : la nouvelle remplace la mauvaise' % t['go'], ev(pg, 'S.takes.map(t => t.name).join()') == 'in1.mp4,in2.mp4' and t['ok'] in bubble(pg) and 'take_doubt_swap' in names(sent), [ev(pg, 'S.takes.map(t => t.name).join()'), bubble(pg)])
        elif kind == 'none':
            pg.wait_for_timeout(900); pg.locator('#next2').click(force=True); pg.wait_for_function('() => __ev("S.step === 4 && S.playing")', timeout=8000)
            check(tag + ' · gardée quand même : elle suit le début du passage, rien de noir', ev(pg, 'blackSecs()') == 0 and ev(pg, 'Math.abs(S.takes[1].offset - S.segStart) < 0.01') and 'take_doubt_keep' in names(sent), [ev(pg, '[blackSecs(), S.takes[1].offset, S.segStart]'), names(sent)])
        else:
            pg.wait_for_timeout(900); pg.locator('#next2').click(force=True); pg.wait_for_function('() => __ev("S.step === 4 && S.playing")', timeout=8000)
            check(tag + ' · vidéo illisible : le montage se fait sans elle', ev(pg, 'S.cuts.every(c => !c.take.unreadable)') and ev(pg, 'blackSecs()') == 0)
        check(tag + ' · %s : aucune erreur' % kind, not errs, errs); ctx.close()
    # touched at once, before the bubble could be read: back to the takes, the bubble says it
    ctx, pg, errs, sent = open_page(b, PW, base, lang, dev); load(pg, d, 35)
    pg.set_input_files('#takeFiles', [os.path.join(d, n + '.mp4') for n in ('in1', 'other')]); pg.wait_for_function('() => __ev("S.takes.length === 2")', timeout=30000); pg.locator('#next2').click(force=True)
    pg.wait_for_function("() => __ev(\"S.takes.length === 2 && S.takes.every(t => t.status !== 'pending')\") && !document.querySelector('.sc-sy')", timeout=60000); pg.wait_for_timeout(500)
    check(tag + ' · « Make my snippet » touché trop tôt : retour aux prises, la bulle le dit', ev(pg, 'S.step') == 2 and bubble(pg) == t['sound'], [ev(pg, 'S.step'), bubble(pg)]); ctx.close()


def mute(b, PW, base, d, lang, dev):
    """a phone that keeps the sound back: a context that never starts (Safari)"""
    t, tag = T[lang], '%s %s' % (dev, lang)
    ctx, pg, errs, sent = open_page(b, PW, base, lang, dev, ";window.__held = 1; { const P = AudioContext.prototype, R = P.resume; Object.defineProperty(P, 'state', { get(){ return window.__held ? 'suspended' : 'running'; } }); P.resume = function(){ return window.__held ? Promise.resolve() : R.call(this); }; }")
    ev(pg, 'S.waSong = true'); load(pg, d, 35); add(pg, d, ['in1', 'in2']); pg.wait_for_timeout(300); pg.locator('#next2').click(force=True)
    pg.wait_for_function('() => __ev("!!S.mute")', timeout=8000); pg.wait_for_timeout(700)
    btn = pg.locator('.m3-play.hear'); a = ev(pg, 'S.cursor'); pg.wait_for_timeout(500)
    check(tag + ' · son bloqué : les images avancent, gros bouton « %s »' % t['hear'], btn.is_visible() and norm(btn.text_content()) == t['hear'] and ev(pg, 'S.cursor') > a and btn.bounding_box()['height'] >= 60, [ev(pg, 'S.cursor'), a]); shot(pg, 'ecouter-%s-%s' % (lang, dev.replace(' ', '')))
    check(tag + ' · son bloqué : mesuré, et pas compté comme lu', 'preview_blocked' in names(sent) and not any(x.startswith('preview_play') for x in names(sent)) and norm(pg.locator('#status').text_content()) == '', names(sent))
    pg.evaluate('() => { window.__held = 0; }'); btn.click(); pg.wait_for_timeout(1500)
    check(tag + ' · « %s » : repart du début, avec le son' % t['hear'], not ev(pg, '!!S.mute') and ev(pg, 'S.playing && wa.started') and ev(pg, 'S.cursor - S.segStart') < 2.5 and pg.locator('.m3-play.hear').count() == 0, ev(pg, '[S.mute, S.playing, wa.started, S.cursor - S.segStart]'))
    check(tag + ' · aucune erreur', not errs, errs); ctx.close()


def black(b, PW, base, d, lang, dev):
    t, tag = T[lang], '%s %s' % (dev, lang); ctx, pg, errs, sent = open_page(b, PW, base, lang, dev); load(pg, d, 28)
    if dev == 'desktop':
        add(pg, d, ['in1', 'in2']); check(tag + ' · ordinateur : le passage choisi ne bouge pas', abs(ev(pg, 'S.segStart') - 28) < .1); ev(pg, 'go(4)')
    else:
        add(pg, d, ['in1', 'in2']); ev(pg, 'segPut(28, 43), rebuild(false), go(4), 0')   # a passage put back by hand on a part nobody filmed
    pg.wait_for_timeout(700); n = ev(pg, 'blackSecs()'); ev(pg, "window.__exp = 0, SPRINT.exportAsk = async () => { window.__exp++; return null; }, 0")
    if dev != 'desktop': check(tag + ' · partie noire : le titre ne dit pas « prêt »', t['rdy'] not in norm(pg.locator('.m3-rdy').text_content()), pg.locator('.m3-rdy').text_content())
    ev(pg, 'void exportOne()'); pg.wait_for_timeout(500); box = pg.locator('#blackAsk .card'); r = box.bounding_box()
    check(tag + ' · export : la partie noire est dite avant (%.1f s), l’export attend' % n, n > 3 and pg.locator('#blackAsk').is_visible() and ev(pg, 'window.__exp') == 0 and norm(pg.locator('#blackCut').text_content()).startswith(t['cut']) and norm(pg.locator('#blackGo').text_content()) == t['any'], n)
    check(tag + ' · la question tient dans l’écran', r['x'] >= 0 and r['x'] + r['width'] <= pg.evaluate('innerWidth') and r['y'] >= 0 and r['y'] + r['height'] <= pg.evaluate('innerHeight'), r); shot(pg, 'noir-%s-%s' % (lang, dev.replace(' ', '')))
    pg.locator('#blackNo').click(); pg.wait_for_timeout(200); check(tag + ' · Annuler : rien n’est exporté', ev(pg, 'window.__exp') == 0 and not pg.locator('#blackAsk').is_visible())
    ev(pg, 'void exportOne()'); pg.wait_for_timeout(300); pg.locator('#blackCut').click(); pg.wait_for_timeout(500)
    check(tag + ' · « %s… » : plus rien de noir, l’export continue' % t['cut'], ev(pg, 'blackSecs()') == 0 and ev(pg, 'window.__exp') == 1 and ev(pg, 'Math.abs(S.cuts[0].t0 - S.segStart) < 0.01 && Math.abs(S.cuts[S.cuts.length - 1].t1 - S.segEnd) < 0.01'), ev(pg, '[blackSecs(), window.__exp, S.segStart, S.segEnd]'))
    check(tag + ' · mesure de la question, aucune erreur', 'export_black_ask' in names(sent) and not errs, [names(sent), errs]); ctx.close()


def main():
    tmp = tempfile.mkdtemp(prefix='stalak-apret-'); site = os.path.join(tmp, 'site'); shutil.copytree(PUBLIC, site); d = os.path.join(tmp, 'media'); os.mkdir(d); media(d)
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    from _probe import add_probe; add_probe(site)
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=site)); threading.Thread(target=srv.serve_forever, daemon=True).start()
    base = 'http://127.0.0.1:%d/' % srv.server_address[1]
    with sync_playwright() as PW:
        b = PW.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
        for part, f, runs in (('move', move, [('fr', 'iPhone 13'), ('en', 'Pixel 7')]), ('odd', odd, [('fr', 'iPhone 13'), ('en', 'iPhone 13')]), ('mute', mute, [('fr', 'iPhone 13'), ('en', 'Pixel 7')]),
                              ('black', black, [('fr', 'iPhone 13'), ('en', 'iPhone 13')]), ('desk', black, [('fr', 'desktop'), ('en', 'desktop')])):
            if not want(part): continue
            for lang, dev in runs:
                try: f(b, PW, base, d, lang, dev)
                except Exception as e: check('%s · %s %s : déroulé complet' % (part, dev, lang), False, str(e)[:500])
        b.close()
    srv.shutdown(); shutil.rmtree(tmp, ignore_errors=True)
    print('%d/%d' % (sum(results), len(results))); sys.exit(0 if results and all(results) else 1)


if __name__ == '__main__': main()
