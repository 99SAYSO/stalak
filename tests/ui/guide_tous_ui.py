"""Test: the mascot's guide for everyone, once, and the cookie banner that never hides the button it shows (owner, 4/12/2026, 7 h;
branch app/guide-tous). Python Playwright, WebKit (Safari's engine), iPhone 12 and iPhone SE, English and French.

    python3 /abs/path/tests/ui/guide_tous_ui.py <built public/ folder>

Three people: a new phone, a phone where videos were already made (the old markers: stalak:snips, stalak:gd:home, stalak:m3tip1b,
the tutorial seen), a signed-in account. For each one:
1. the guide's bubble is on the home (« Make my video » signed out, under the giant « New edit » signed in) and the button beats;
2. no cookie banner before the first tap; after it the banner is small, stuck at the bottom, « Refuse » as big as « Accept », its
   words whole;
3. on every screen of the journey (home, step 1, step 2, step 2 with 2 takes, the edit) the button that beats is whole on the
   screen: not under the banner, not under the tab bar, not cut at the sides;
4. the bubbles of the steps (1b, 2b) and the nudge towards the export are there.
Then: the ✕ of a bubble closes the guide (the button still beats, nothing comes back after a reload); « See the guide again » in the
help brings it back on the home; the end of an export ends it too; « Refuse » takes the banner away and the bars come back down.
No error in the page."""
import array, functools, http.server, json, math, os, shutil, sys, tempfile, threading, wave
os.environ.setdefault('PLAYWRIGHT_BROWSERS_PATH', '/opt/pw-browsers')
from playwright.sync_api import sync_playwright

PUBLIC = os.path.abspath(sys.argv[1])
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from _probe import add_probe
results = []
CFG = {'measure': {'clarity': 'abc123def', 'ga4': 'G-ABCD1234'}}
ME = {'user': {'id': 'u_test', 'email': 'a@b.co', 'name': 'sayso', 'plan': 'free'}}
FLAGS = ('window.__stalakM2on = 1; window.__stalakM3on = 1; window.__stalakM4on = 1; window.__stalakM5on = 1; window.__stalakGuideOn = 1; '
         'window.__stalakNudgeMs = 2500; try { localStorage.setItem("stalak:onbdone", "1"); ')
OLD = ('localStorage.setItem("stalak:snips", "[1,2]"); localStorage.setItem("stalak:tuto", "1"); localStorage.setItem("stalak:gd:home", "1"); '
       'localStorage.setItem("stalak:m3tip1b", "1"); localStorage.setItem("stalak:m3tip2b", "1"); localStorage.setItem("stalak:hadAcct", "1"); ')
T = {'en': {'home': 'Tap here, pick your song', 'homeS': 'Tap here to make your video', 'x': 'Close the guide', 'again': 'See the guide again', 'no': 'Refuse', 'yes': 'Accept',
            'tip1': 'I picked a part for you. Give it a listen!', 'tip2': 'Tap, rap your part, tap again.', 'nudge': 'Looks fire. Export it!', 'cc': 'Nothing is stored if you refuse.'},
     'fr': {'home': 'Touche ici, choisis ton son', 'homeS': 'Touche ici pour faire ta vidéo', 'x': 'Fermer le guide', 'again': 'Revoir le guide', 'no': 'Refuser', 'yes': 'Accepter',
            'tip1': 'J’ai choisi un passage pour toi. Écoute-le !', 'tip2': 'Appuie, rappe ton passage, appuie encore.', 'nudge': 'Ça rend bien. Exporte-la !', 'cc': 'Rien n’est déposé si tu refuses.'}}


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass


def check(name, ok, info=''):
    results.append(bool(ok))
    print(('PASS ' if ok else 'FAIL ') + name + (('  — ' + str(info)) if info and not ok else ''), flush=True)


def ev(pg, c): return pg.evaluate('s => __ev(s)', c)


def song(path):
    """40 s at 120 BPM: a kick on each beat and a tune, 22.05 kHz mono"""
    sr = 22050; n = sr * 40; x = [0.0] * n
    for k in range(80):
        i0 = int(k * 0.5 * sr)
        for i in range(min(int(0.2 * sr), n - i0)): x[i0 + i] += 0.8 * math.sin(2 * math.pi * 60 * i / sr) * math.exp(-15 * i / sr)
        f = [220, 262, 196, 247][k % 4]
        for i in range(min(int(0.45 * sr), n - i0)): x[i0 + i] += 0.3 * math.sin(2 * math.pi * f * i / sr) * math.exp(-3 * i / sr)
    w = wave.open(path, 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr)
    w.writeframes(array.array('h', [int(max(-1, min(1, v)) * 0.9 * 32767) for v in x]).tobytes()); w.close()


# what is shown: the cookie banner, the button that beats (the mascot's), whole or not, the bubbles
STATE = """() => {
  const vis = e => !!e && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden' && getComputedStyle(e).display !== 'none';
  const R = e => { const b = e.getBoundingClientRect(); return { t: b.top, b: b.bottom, l: b.left, r: b.right }; };
  const cc = document.querySelector('.st-cc'), ccTop = vis(cc) ? R(cc).t : innerHeight;
  const tb = document.querySelector('#tabBar'), tbTop = vis(tb) ? R(tb).t : innerHeight;
  const g = [...document.querySelectorAll('.gd-pulse, #heroSong, #mhNew .mh-go, #expFab .expbar-go')].filter(e => vis(e) && getComputedStyle(e).animationName === 'gdPulse');
  return { cc: vis(cc) ? { t: Math.round(ccTop), compact: cc.classList.contains('st-cc-m'), text: cc.querySelector('p').textContent,
             btn: [...cc.querySelectorAll('button')].map(b => { const r = b.getBoundingClientRect(), s = getComputedStyle(b); return [b.textContent, Math.round(r.width), Math.round(r.height), s.fontWeight, s.fontSize, s.backgroundColor]; }),
             bottom: Math.round(innerHeight - R(cc).b), sides: [Math.round(R(cc).l), Math.round(innerWidth - R(cc).r)] } : null,
           guided: g.map(e => { const r = R(e), lim = Math.min(ccTop, e.closest('#tabBar') ? innerHeight : tbTop); return [e.id || e.className.split(' ').slice(0, 2).join('.'), Math.round(r.t), Math.round(r.b), r.t >= -0.5 && r.b <= lim + 0.5 && r.l >= -0.5 && r.r <= innerWidth + 0.5]; }),
           bub: [...document.querySelectorAll('.gd-bub, .m3-tip')].filter(vis).map(e => (e.querySelector('span > span, p > span') || e).textContent.trim()),
           x: [...document.querySelectorAll('.gd-bub .gd-x, .m3-tip .gd-x')].filter(vis).map(e => { const r = R(e); return [e.getAttribute('aria-label'), r.l >= 0 && r.r <= innerWidth && r.t >= 0]; }) }; }"""


def whole(st, n=1): return len(st['guided']) == n and all(g[3] for g in st['guided'])


def page(b, PW, base, dev, lang, init, me=None):
    ctx = b.new_context(**PW.devices[dev], locale='fr-FR' if lang == 'fr' else 'en-US'); ctx.add_init_script(init)
    def api(r):
        u = r.request.url.split('?')[0]
        if u.endswith('/api/config'): return r.fulfill(status=200, content_type='application/json', body=json.dumps(CFG))
        if me and u.endswith('/api/me'): return r.fulfill(status=200, content_type='application/json', body=json.dumps(me))
        return r.fulfill(status=204, body='')
    ctx.route('**/api/**', api)
    pg = ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
    pg.goto(base + ('fr/' if lang == 'fr' else ''), wait_until='load', timeout=120000)
    pg.wait_for_function('() => typeof window.__ev === "function" && window.StalakM', timeout=60000, polling=200); pg.wait_for_timeout(3000)
    return ctx, pg, errs


def journey(b, PW, base, dev, lang, who, wav):
    t = T[lang]; tag = '%s %s %s' % (dev, lang, who)
    init = FLAGS + (OLD if who != 'neuf' else '') + '} catch(e){}'
    ctx, pg, errs = page(b, PW, base, dev, lang, init, ME if who == 'compte' else None)
    st = pg.evaluate(STATE)
    want = t['homeS'] if who == 'compte' else t['home']
    check(tag + ' : accueil : la bulle « %s » et le bouton qui pulse, entier' % want, st['bub'] == [want] and whole(st), st)
    check(tag + ' : accueil : pas de bannière cookies avant le premier toucher', st['cc'] is None, st['cc'])
    # (5/12, owner) the bubble of the main menu has no ✕ any more: the little guide cannot be closed from there
    check(tag + ' : accueil : pas de croix sur la bulle', st['x'] == [], st['x'])
    # the first tap: « Make my video » (the song is given to its file input)
    pg.locator('#mhNew .mh-go' if who == 'compte' else '#heroSong').dispatch_event('click'); pg.wait_for_timeout(1600)
    son = pg.evaluate("() => [!!document.querySelector('.m3-son.on'), !!document.querySelector('.st-cc')]")
    check(tag + ' : « Où est ton son ? » s’ouvre ; la bannière attend qu’il se ferme', son == [True, False], son)
    with pg.expect_file_chooser() as fc: pg.locator('.m3-son.on .op').first.click()
    fc.value.set_files(wav)
    pg.wait_for_function('() => __ev("!!S.song && S.song.music.ready")', timeout=120000); pg.wait_for_timeout(2500); ev(pg, 'stop(true)'); pg.wait_for_timeout(300)
    st = pg.evaluate(STATE)
    cc = st['cc'] or {}
    check(tag + ' : après le premier toucher : la bannière, petite, collée tout en bas, les mêmes mots', bool(cc) and cc['compact'] and cc['bottom'] == 0 and cc['sides'] == [0, 0] and t['cc'] in cc['text'], cc)
    bt = cc.get('btn', [])
    check(tag + ' : « %s » aussi visible que « %s » (même taille, même graisse, même couleur)' % (t['no'], t['yes']),
          len(bt) == 2 and bt[0][0] == t['no'] and bt[1][0] == t['yes'] and bt[0][1:] == bt[1][1:] and bt[0][2] >= 44, bt)
    check(tag + ' : étape 1 : « Continue » pulse, entier au-dessus de la bannière ; la bulle de l’étape', whole(st) and st['guided'][0][0] == 'next1' and st['bub'] == [t['tip1']], st)
    pg.locator('#next1').tap(force=True); pg.wait_for_timeout(1500); st = pg.evaluate(STATE)
    check(tag + ' : étape 2 : « Film take 1 » pulse, entier ; la bulle', whole(st) and st['guided'][0][0] == 'recOpen' and st['bub'] == [t['tip2']], st)
    pg.set_input_files('#takeFiles', [os.path.join(PUBLIC, 'demo', 'example', 'take%d.mp4' % i) for i in (1, 2)])
    pg.wait_for_function('() => !document.querySelector("#next2").disabled', timeout=120000); pg.wait_for_timeout(2500); st = pg.evaluate(STATE)
    check(tag + ' : étape 2 avec 2 prises : « Continue » pulse, entier', whole(st) and st['guided'][0][0] == 'next2', st)
    pg.locator('#next2').tap(force=True); pg.wait_for_timeout(4500); st = pg.evaluate(STATE)
    check(tag + ' : montage : « Export my video » pulse, entier ; la mascotte « %s »' % t['nudge'], whole(st) and 'expbar-go' in st['guided'][0][0] and st['bub'] == [t['nudge']], st)
    # « Refuse »: the banner goes, the bars come back down
    y0 = pg.evaluate("() => document.querySelector('#expFab').getBoundingClientRect().bottom")
    pg.locator('.st-cc button[data-cc="n"]').click(); pg.wait_for_timeout(500)
    y1 = pg.evaluate("() => document.querySelector('#expFab').getBoundingClientRect().bottom")
    check(tag + ' : « %s » : la bannière part, le bouton d’export redescend' % t['no'], pg.locator('.st-cc').count() == 0 and y1 > y0 + 40 and 'st-cc-on' not in pg.evaluate('() => document.documentElement.className'), (y0, y1))
    check(tag + ' : aucune erreur', not errs, errs)
    ctx.close()


def close_again(b, PW, base, dev, lang):
    t = T[lang]; tag = '%s %s' % (dev, lang)
    ctx, pg, errs = page(b, PW, base, dev, lang, FLAGS + OLD + 'document.cookie = "stalak_cc=n; Path=/"; } catch(e){}', ME)
    pg.evaluate('() => window.StalakM.gdEnd()'); pg.wait_for_timeout(500); st = pg.evaluate(STATE)   # (5/12) closed from a bubble of the editor (no ✕ on the home any more)
    check(tag + ' : le guide fermé : plus de bulle, le bouton pulse toujours, entier', st['bub'] == [] and whole(st), st)
    pg.reload(wait_until='load'); pg.wait_for_function('() => typeof window.__ev === "function" && window.StalakM', timeout=60000, polling=200); pg.wait_for_timeout(2500)
    st = pg.evaluate(STATE)
    check(tag + ' : rechargé : le guide reste fermé, le bouton pulse', st['bub'] == [] and whole(st), st)
    pg.locator('#helpBtn').click(); pg.wait_for_timeout(800)
    chip = pg.locator('#helpLog .hp-gd')
    check(tag + ' : dans l’aide : « %s »' % t['again'], chip.count() == 1 and chip.inner_text().strip() == t['again'])
    chip.click(); pg.wait_for_timeout(900); st = pg.evaluate(STATE)
    check(tag + ' : « %s » : l’aide se ferme, la bulle revient sur l’accueil' % t['again'], pg.locator('#helpPanel').is_hidden() and st['bub'] == [t['homeS']] and whole(st), st)
    # the profile row says « See the guide again » too
    ev(pg, 'guideEnd(), 0'); pg.wait_for_timeout(300)
    pg.locator('#tabBar [data-tab="account"]').click(); pg.wait_for_timeout(1200)
    lab = pg.evaluate("() => { const a = document.querySelector('#m4Again'); return a && a.getClientRects().length ? a.querySelector('span').textContent.trim() : null; }")
    check(tag + ' : le profil dit « %s »' % t['again'], lab == t['again'], lab)
    pg.evaluate("() => document.querySelector('#m4Again').click()"); pg.wait_for_timeout(1200); st = pg.evaluate(STATE)
    check(tag + ' : « %s » dans le profil : retour à l’accueil, la bulle revient' % t['again'], st['bub'] == [t['homeS']] and whole(st), st)
    # the end of an export ends the guide (doneShow)
    ev(pg, 'S.done = false, doneShow(), 0'); pg.wait_for_timeout(400)
    check(tag + ' : la fin d’un export termine le guide', pg.evaluate("() => localStorage.getItem('stalak:gd2')") == 'off' and not ev(pg, 'guideBub()') and ev(pg, 'guideOn()'))
    check(tag + ' : aucune erreur (fermer, revoir)', not errs, errs)
    ctx.close()


def desktop(b, PW, base):
    ctx = b.new_context(viewport={'width': 1280, 'height': 900}, locale='en-US'); ctx.add_init_script('window.__stalakGuideOn = 1;')
    ctx.route('**/api/**', lambda r: r.fulfill(status=200, content_type='application/json', body=json.dumps(CFG)) if r.request.url.split('?')[0].endswith('/api/config') else r.fulfill(status=204, body=''))
    pg = ctx.new_page(); pg.goto(base, wait_until='load', timeout=120000); pg.wait_for_timeout(3500)
    cc = pg.evaluate("() => { const c = document.querySelector('.st-cc'); return c ? [c.classList.contains('st-cc-m'), document.documentElement.classList.contains('st-cc-on')] : null; }")
    check('ordinateur : la bannière comme avant, tout de suite, pas la petite', cc == [False, False], cc)
    ctx.close()


def main():
    tmp = tempfile.mkdtemp(); site = tmp + '/site'; shutil.copytree(PUBLIC, site); add_probe(site)
    wav = tmp + '/son.wav'; song(wav)
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=site)); threading.Thread(target=srv.serve_forever, daemon=True).start()
    base = 'http://127.0.0.1:%d/' % srv.server_address[1]
    with sync_playwright() as PW:
        b = PW.webkit.launch()
        for dev, lang, who in (('iPhone 12', 'en', 'neuf'), ('iPhone 12', 'fr', 'neuf'), ('iPhone SE', 'en', 'neuf'), ('iPhone SE', 'fr', 'deja'),
                               ('iPhone 12', 'en', 'deja'), ('iPhone 12', 'fr', 'compte'), ('iPhone SE', 'en', 'compte')):
            try: journey(b, PW, base, dev, lang, who, wav)
            except Exception as e: check('déroulé %s %s %s' % (dev, lang, who), False, str(e)[:400])
        for dev, lang in (('iPhone 12', 'en'), ('iPhone SE', 'fr')):
            try: close_again(b, PW, base, dev, lang)
            except Exception as e: check('déroulé fermer/revoir %s %s' % (dev, lang), False, str(e)[:400])
        try: desktop(b, PW, base)
        except Exception as e: check('déroulé ordinateur', False, str(e)[:400])
        b.close()
    srv.shutdown(); shutil.rmtree(tmp, ignore_errors=True)
    print('%d/%d réussis' % (sum(results), len(results)))
    sys.exit(0 if all(results) else 1)


main()
