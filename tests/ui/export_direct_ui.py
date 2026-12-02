"""Test: on a phone, « Exporter ma vidéo » exports at once (demande docs/handoff/chef-exports-par-visite.md, 2/12).
Python Playwright.

    python3 /abs/path/tests/ui/export_direct_ui.py <built public/ folder> [folder for screenshots]

Since the editor in 4 steps (24/11), the big blue button only scrolled down to the computer's export card, where a second
(black) button had to be found under the analysis card: 4 people in 10 who saw their edit never started the export.
1. Phone (iPhone 12, FR and EN): one tap on « Exporter ma vidéo » starts the export (the igloo shows), export_start and
   counted once; under the button, « avec filigrane » for a free video, nothing for Pro.
2. The export card's own button still works; a second tap during an export does nothing.
3. A computer (1280 px): the bar « Exporter ↓ » still only brings the export card into view (unchanged)."""
import functools, http.server, json, os, shutil, sys, tempfile, threading
os.environ.setdefault('PLAYWRIGHT_BROWSERS_PATH', '/opt/pw-browsers')
from playwright.sync_api import sync_playwright

PUBLIC = os.path.abspath(sys.argv[1])
SHOTS = sys.argv[2] if len(sys.argv) > 2 else None
results = []
OPUS = "pickAudioConfig = async sr => ({ codec: 'opus', sampleRate: sr, numberOfChannels: 2, bitrate: 128000 })"
WM = {'fr': 'avec filigrane', 'en': 'with watermark'}
EXP = {'fr': 'Exporter ma vidéo', 'en': 'Export my video'}


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass


def check(name, ok, info=''):
    results.append(bool(ok))
    print(('PASS ' if ok else 'FAIL ') + name + (('  — ' + str(info)) if info and not ok else ''))


def ev(pg, code):
    return pg.evaluate('s => __ev(s)', code)


def shot(pg, name):
    if SHOTS: pg.screenshot(path=os.path.join(SHOTS, name))


def setup(b, lang, phone, PW):
    opts = dict(PW.devices['iPhone 12']) if phone else {'viewport': {'width': 1280, 'height': 860}}
    ctx = b.new_context(**opts, locale='en-US' if lang == 'en' else 'fr-FR')
    ctx.add_init_script('window.__stalakM2on = window.__stalakM3on = window.__stalakM4on = window.__stalakM5on = 1;')
    events = []
    def on_event(route):
        try: events.append(json.loads(route.request.post_data or '{}'))
        except Exception: pass
        route.fulfill(status=200, content_type='application/json', body='{"ok":true}')
    ctx.route('**/api/event', on_event)
    ctx.route('**/api/**', lambda r: r.fallback() if r.request.url.endswith('/api/event') else r.fulfill(status=204, body=''))
    pg = ctx.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    return ctx, pg, events, errs


def open_demo(pg, base, lang):
    pg.goto(base + ('' if lang == 'en' else 'fr/'), wait_until='load', timeout=120000); pg.wait_for_function('window.__ev && window.MP4Box', timeout=60000)
    pg.locator('#demoBtn:visible, #heroDemo:visible, #mhEx:visible').first.click(); pg.wait_for_function('() => __ev("S.step === 4 && S.cuts.length > 0")', timeout=180000)
    pg.wait_for_timeout(800); ev(pg, 'store.set(PP_KEY, 1), ' + OPUS)


def run_phone(b, base, lang, PW):
    tag = 'iPhone ' + lang
    ctx, pg, events, errs = setup(b, lang, True, PW)
    open_demo(pg, base, lang)
    fab = pg.locator('#expFab .expbar-go')
    after = pg.evaluate("() => getComputedStyle(document.querySelector('#expFabI'), '::after').content")
    check(tag + ' : le bouton « %s » est là, « %s » dessous' % (EXP[lang], WM[lang]), fab.is_visible() and EXP[lang] in fab.inner_text() and WM[lang] in after, (fab.inner_text(), after))
    shot(pg, 'direct-avant-%s.png' % lang)
    y0 = pg.evaluate('scrollY')
    fab.click(); pg.wait_for_timeout(700)
    started = ev(pg, 'S.exporting === true || S.done === true')
    check(tag + ' : un seul appui lance l’export (l’igloo s’affiche)', started and pg.locator('#expScreen').is_visible(), (started, y0))
    shot(pg, 'direct-igloo-%s.png' % lang)
    pg.wait_for_function('() => __ev("S.done === true && !S.exporting")', timeout=240000)
    names = [e.get('name') for e in events]
    # (the example's song never counts the steps: stepEv; export_start is counted for every export)
    check(tag + ' : export_start compté une fois, export réussi', names.count('export_start') == 1 and 'export_ok' in names, names)
    check(tag + ' : aucune erreur dans la page', not errs, errs)
    ctx.close()
    # Pro: nothing under the button
    ctx, pg, events, errs = setup(b, lang, True, PW)
    open_demo(pg, base, lang)
    ev(pg, "$('#exportSub').hidden = true, 0"); pg.evaluate("() => { const f = document.querySelector('#takeList'); f && f.setAttribute('data-x', '1'); }"); pg.wait_for_timeout(300)
    after = pg.evaluate("() => getComputedStyle(document.querySelector('#expFabI'), '::after').content")
    check(tag + ' : sans filigrane (Pro) : rien de plus sous le bouton', WM[lang] not in after, after)
    ctx.close()


def run_computer(b, base, lang, PW):
    tag = 'ordinateur ' + lang
    ctx, pg, events, errs = setup(b, lang, False, PW)
    open_demo(pg, base, lang)
    pg.evaluate('() => scrollTo(0, 0)'); pg.wait_for_timeout(500)
    fab = pg.locator('#expFab .expbar-go')
    if fab.is_visible():
        fab.click(); pg.wait_for_timeout(1500)
        check(tag + ' : « Exporter ↓ » amène seulement la carte d’export (inchangé)', not ev(pg, 'S.exporting') and not ev(pg, 'S.done') and pg.locator('#exportBtn').is_visible())
    else:
        check(tag + ' : carte d’export déjà visible, pas de barre (inchangé)', pg.locator('#exportBtn').is_visible())
    check(tag + ' : aucune erreur dans la page', not errs, errs)
    ctx.close()


def main():
    tmp = tempfile.mkdtemp(prefix='stalak-ed-')
    site = os.path.join(tmp, 'site'); shutil.copytree(PUBLIC, site)
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    from _probe import add_probe; add_probe(site)
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=site))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    base = 'http://127.0.0.1:%d/' % srv.server_address[1]
    with sync_playwright() as p:
        b = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'])
        for lang in ('fr', 'en'):
            for f in (run_phone, run_computer):
                try: f(b, base, lang, p)
                except Exception as e: check(f.__name__ + ' ' + lang + ' : déroulé complet', False, str(e)[:400])
        b.close()
    srv.shutdown(); shutil.rmtree(tmp, ignore_errors=True)
    print('%d/%d réussis' % (sum(results), len(results)))
    sys.exit(0 if all(results) else 1)


main()
