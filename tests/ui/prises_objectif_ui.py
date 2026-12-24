"""Test: the goal of the takes (3/12, owner's « ok » on docs/audit/maquettes/prises-export-2026-12-02/prises-3.mp4, rule: at
least 2 takes, no maximum, 3 are a tip). Python Playwright with a fake camera.

    python3 /abs/path/tests/ui/prises_objectif_ui.py <built public/ folder> [folder for screenshots]

On a phone (iPhone 12, FR then EN), with one's own song:
- 0 take: « Filmer la prise 1 » is the main button, « Continuer » waits and says why (« Filme 2 prises pour continuer »),
  3 empty rounds, « 3 prises conseillées » (never « obligatoires »);
- 1 filmed take: the camera shows 1 green round; back to the list: the bubble « Encore 1 et je coupe entre elles »,
  « Continuer » still waits (« Encore 1 prise… »), « Continuer avec 1 prise » does not exist;
- a video imported from the phone counts as a take: 2 takes, « Continuer » can be tapped, « Filmer la prise 3 » is
  no longer the main button;
- 2 more filmed takes: 4 rounds, « 4 prises ✓ », « Filmer la prise 5 » still there (no maximum);
- the counters: take_cam_open and take_import once each, with the visit id;
- the readable waiting button (dark text on light blue).
Also: the camera closed with no take counts take_cam_none; the camera refused counts take_cam_denied; with the example
song nothing of this shows and nothing is counted; on a computer, 1 take: « Continuer » waits with the same words. No error."""
import functools, http.server, json, os, shutil, sys, tempfile, threading
os.environ.setdefault('PLAYWRIGHT_BROWSERS_PATH', '/opt/pw-browsers')
from playwright.sync_api import sync_playwright

PUBLIC = os.path.abspath(sys.argv[1])
SHOTS = sys.argv[2] if len(sys.argv) > 2 else None
HERE = os.path.dirname(os.path.abspath(__file__))
SONG = os.path.join(HERE, '..', '..', 'site_src', 'demo', 'example', 'song.mp3')
VIDEO = os.path.join(PUBLIC, 'demo', 'edit.mp4')
results = []
# (7/12, Sprint conversion, lot 2) the rounds and the mascot's bubble gave way to one banner; « Film now » and « My gallery » side by side
TX = {'fr': {'rec': 'Filmer', 'gal': 'Ma galerie', 'opt': 'Facultatif', 'w0': 'Filme 2 prises pour continuer', 'w1': 'Encore 1 prise et je coupe entre elles', 'go': 'Continuer',
             'b1': 'Bien\u00a0! Encore une prise et je fais ma magie.', 'b2': 'T’es prêt\u00a0! On fait ton snippet.', 'b4': 'Parfait\u00a0! Plus d’angles, de meilleures coupes.', 'b0': 'Rappe le même passage dans 2 vidéos différentes.'},
      'en': {'rec': 'Film now', 'gal': 'My gallery', 'opt': 'Optional', 'w0': 'Film 2 takes to continue', 'w1': 'One more take and I cut between them', 'go': 'Continue',
             'b1': 'Nice! One more take and I’ll do my magic.', 'b2': 'You’re ready! Let’s make your snippet.', 'b4': 'Perfect! More angles, better cuts.', 'b0': 'Rap the same part in 2 different videos.'}}


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass


def check(name, ok, info=''):
    results.append(bool(ok))
    print(('PASS ' if ok else 'FAIL ') + name + (('  — ' + str(info)) if info and not ok else ''), flush=True)


def ev(pg, c): return pg.evaluate('s => __ev(s)', c)
def vis(pg, sel): return pg.evaluate("s => { const e = document.querySelector(s); return !!e && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden'; }", sel)
def txt(pg, sel): return pg.locator(sel).first.inner_text().strip()
def own(pg): return ev(pg, "S.takes.filter(t => !t.broll && t.kind !== 'demo' && !t.demoReal).length")


def setup(b, base, PW, dev, lang, cam=True):
    opts = dict(PW.devices[dev]) if dev != 'ordi' else {'viewport': {'width': 1280, 'height': 860}}
    ctx = b.new_context(**opts, locale='fr-FR' if lang == 'fr' else 'en-US', permissions=['camera', 'microphone'] if cam else [])
    ctx.add_init_script('window.__stalakM3on = 1;' + ('' if cam else 'navigator.mediaDevices.getUserMedia = () => Promise.reject(Object.assign(new Error("denied"), { name: "NotAllowedError" }));'))
    events = []
    def on_event(route):
        try: events.append(json.loads(route.request.post_data or '{}'))
        except Exception: pass
        route.fulfill(status=200, content_type='application/json', body='{"ok":true}')
    ctx.route('**/api/event', on_event)
    ctx.route('**/api/**', lambda r: r.fallback() if r.request.url.endswith('/api/event') else r.fulfill(status=204, body=''))
    pg = ctx.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    pg.goto(base + ('fr/' if lang == 'fr' else ''), wait_until='load', timeout=120000)
    pg.wait_for_function('() => typeof window.__ev === "function"', timeout=60000, polling=200); pg.wait_for_timeout(800)
    return ctx, pg, events, errs


def song(pg):
    pg.set_input_files('#songFile', SONG); pg.wait_for_function('() => __ev("!!S.song")', timeout=60000); pg.wait_for_timeout(2000)
    ev(pg, '(S.segA = S.segStart, S.segB = S.segStart + 4, updateSegment(), true)'); ev(pg, 'go(2)'); pg.wait_for_timeout(1200)


def film(pg, n):
    pg.locator('#recOpen').click(); pg.wait_for_function("() => __ev('!!recStream')", timeout=15000)
    pg.wait_for_function("() => document.querySelector('#recVideo').videoWidth > 0", timeout=15000)
    if ev(pg, 'recDelay'): ev(pg, 'recTimerSet(0)')
    pg.locator('#recGo').click()
    pg.wait_for_function("n => __ev(\"(!recRec || recRec.state === 'inactive') && S.takes.filter(t => !t.broll && t.kind !== 'demo').length === \" + n)", arg=n, timeout=40000)
    pg.wait_for_timeout(500)


def close_cam(pg):
    pg.locator('#recClose').click(); pg.wait_for_function("() => __ev('readyTakes().length === S.takes.filter(t => !t.broll).length')", timeout=30000); pg.wait_for_timeout(900)


def places(pg): return pg.evaluate("() => [...document.querySelectorAll('.m3-grid li.take, .m3-grid .m3-ph, .m3-grid .m3-add')].filter(e => e.getClientRects().length).length")


def phone(b, base, PW, lang):
    tag = 'iPhone 12 ' + lang; T = TX[lang]
    ctx, pg, events, errs = setup(b, base, PW, 'iPhone 12', lang); song(pg)
    n2 = pg.locator('#next2')
    # (23/12, audit mobile n° 6) no take yet: the two buttons written in full, one under the other, « Keep my song for later » in the place of « Continue »
    under = pg.evaluate("() => { const a = document.querySelector('#recOpen').getBoundingClientRect(), b = document.querySelector('.m3-gal').getBoundingClientRect(); return a.bottom <= b.top && a.height >= 44 && b.height >= 44; }")
    check(tag + ' : 0 prise : filmer et choisir ses vidéos, l’un sous l’autre, 3 places vides, la mascotte explique quoi filmer (7/12 au soir), « garder pour plus tard » à la place de « Continuer »',
          under and places(pg) == 3 and txt(pg, '.m3-bn').startswith(T['b0']) and n2.is_disabled() and not vis(pg, '#next2') and vis(pg, '.m3-later'), (txt(pg, '#recOpen .m3-rl'), txt(pg, '.m3-gal'), under, places(pg)))
    film(pg, 1)
    check(tag + ' : dans la caméra, 1 rond vert sur 3', pg.locator('.m3-cdots i.on').count() == 1 and pg.locator('.m3-cdots i').count() == 3 and vis(pg, '.m3-cdots'))
    if SHOTS: pg.screenshot(path=os.path.join(SHOTS, 'prises-%s-cam1.png' % lang))
    close_cam(pg)
    page = pg.evaluate('document.body.innerText')
    check(tag + ' : 1 prise : le bandeau « %s » (pas vert), « Continuer » attend (« %s »), pas de « continuer avec 1 prise »' % (T['b1'], T['w1']),
          txt(pg, '.m3-bn') == T['b1'] and pg.evaluate("document.querySelector('.m3-bn').dataset.st") == 'one' and n2.is_disabled() and txt(pg, '#next2') == T['w1'] and places(pg) == 3 and 'with 1 take' not in page and 'avec 1 prise' not in page, (txt(pg, '.m3-bn'), txt(pg, '#next2')))
    if SHOTS: pg.screenshot(path=os.path.join(SHOTS, 'prises-%s-1.png' % lang))
    pg.set_input_files('#takeFiles', VIDEO); pg.wait_for_function("() => __ev(\"S.takes.filter(t => !t.broll && t.kind !== 'demo').length === 2 && readyTakes().length === 2\")", timeout=90000); pg.wait_for_timeout(900)
    check(tag + ' : une vidéo importée compte comme une prise : 2 prises calées, bandeau vert « %s », « %s » se touche, la 3e place dit « %s »' % (T['b2'], T['go'], T['opt']),
          own(pg) == 2 and not n2.is_disabled() and txt(pg, '#next2') == T['go'] and txt(pg, '.m3-bn') == T['b2'] and pg.evaluate("document.querySelector('.m3-bn').dataset.st") == 'ok'
          and pg.evaluate("document.querySelector('.m3-add').dataset.opt") == T['opt'] and places(pg) == 3, (own(pg), txt(pg, '#next2'), txt(pg, '.m3-bn')))
    one = pg.evaluate("() => [...document.querySelectorAll('.m3-grid li.take')].every(li => [...li.querySelectorAll('.ctl .btn')].filter(b => b.getClientRects().length).length === 1 && li.querySelector('.ctl .btn:last-child').getBoundingClientRect().width >= 44)")
    check(tag + ' : sur chaque prise, une seule croix (plus de + ni de −), assez grande pour le pouce', one)
    film(pg, 3); close_cam(pg); film(pg, 4); close_cam(pg)
    check(tag + ' : 4 prises : « %s », une place « %s » de plus, « %s » toujours là (pas de maximum)' % (T['b4'], T['opt'], T['rec']),
          txt(pg, '.m3-bn') == T['b4'] and places(pg) == 5 and txt(pg, '#recOpen .m3-rl') == T['rec'] and not n2.is_disabled(), (txt(pg, '.m3-bn'), places(pg)))
    if SHOTS: pg.screenshot(path=os.path.join(SHOTS, 'prises-%s-4.png' % lang))
    pg.locator('.m3-grid li.take .ctl .btn:last-child').last.tap(); pg.wait_for_timeout(700)
    check(tag + ' : la croix retire la prise', own(pg) == 3 and pg.locator('.m3-grid li.take').count() == 3, own(pg))
    names = [e.get('name') for e in events if str(e.get('name', '')).startswith('take_')]
    check(tag + ' : comptés : take_cam_open et take_import une fois chacun, avec le numéro de visite', names == ['take_cam_open', 'take_import'] and all(e.get('vid') for e in events if str(e.get('name', '')).startswith('take_')), names)
    n2.click(); pg.wait_for_function('() => __ev("S.step === 3")', timeout=10000)
    check(tag + ' : « Continuer » mène à l’étape 3, aucune erreur', ev(pg, 'S.step') == 3 and not errs, errs)
    ctx.close()


def others(b, base, PW):
    ctx, pg, events, errs = setup(b, base, PW, 'iPhone 12', 'fr'); song(pg)
    pg.locator('#recOpen').click(); pg.wait_for_function("() => __ev('!!recStream')", timeout=15000); pg.wait_for_timeout(500)
    pg.locator('#recClose').click(); pg.wait_for_timeout(800)
    names = [e.get('name') for e in events if str(e.get('name', '')).startswith('take_')]
    check('caméra ouverte puis fermée sans prise : take_cam_open puis take_cam_none', names == ['take_cam_open', 'take_cam_none'], names); ctx.close()
    ctx, pg, events, errs = setup(b, base, PW, 'iPhone 12', 'fr', cam=False); song(pg)
    pg.evaluate("() => { try { localStorage.setItem('stalak:camOk', 'true'); } catch(e){} }")
    ev(pg, 'openCamera(true)'); pg.wait_for_timeout(800)
    names = [e.get('name') for e in events if str(e.get('name', '')).startswith('take_')]
    check('caméra refusée : take_cam_denied', 'take_cam_denied' in names and 'take_cam_open' not in names, names); ctx.close()
    ctx, pg, events, errs = setup(b, base, PW, 'iPhone 12', 'fr')
    pg.locator('#heroDemo:visible, #mhEx:visible').first.tap(); pg.wait_for_function('() => __ev("S.step === 4 && S.cuts.length > 0")', timeout=180000)
    ev(pg, 'go(2)'); pg.wait_for_timeout(1200)
    info = (vis(pg, '.m3-goal'), pg.locator('#next2').is_disabled(), [e.get('name') for e in events if str(e.get('name', '')).startswith('take_')], errs, ev(pg, 'S.step'), ev(pg, 'readyTakes().length'))
    check('son d’exemple : pas d’objectif ni de bulle, « Continuer » se touche, rien de compté', not vis(pg, '.m3-goal') and not pg.locator('#next2').is_disabled() and not [e for e in events if str(e.get('name', '')).startswith('take_')] and not errs, info); ctx.close()
    ctx, pg, events, errs = setup(b, base, PW, 'ordi', 'fr'); song(pg)
    pg.set_input_files('#takeFiles', VIDEO); pg.wait_for_function("() => __ev('readyTakes().length === 1')", timeout=90000); pg.wait_for_timeout(500)
    check('ordinateur, 1 prise : « Continuer » attend et dit « Encore 1 prise et je coupe entre elles », aucune erreur', pg.locator('#next2').is_disabled() and txt(pg, '#next2') == TX['fr']['w1'] and not errs, (txt(pg, '#next2'), errs)); ctx.close()


def main():
    tmp = tempfile.mkdtemp(prefix='stalak-po-')
    site = os.path.join(tmp, 'site'); shutil.copytree(PUBLIC, site)
    sys.path.insert(0, HERE)
    from _probe import add_probe; add_probe(site)
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=site))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    base = 'http://127.0.0.1:%d/' % srv.server_address[1]
    with sync_playwright() as p:
        b = p.chromium.launch(args=['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', '--autoplay-policy=no-user-gesture-required'])
        for f, a in ((phone, ('fr',)), (phone, ('en',)), (others, ())):
            try: f(b, base, p, *a)
            except Exception as e: check(f.__name__ + ' ' + ' '.join(a) + ' : déroulé complet', False, str(e)[:400])
        b.close()
    srv.shutdown(); shutil.rmtree(tmp, ignore_errors=True)
    print('%d/%d réussis' % (sum(results), len(results)))
    sys.exit(0 if all(results) else 1)


main()
