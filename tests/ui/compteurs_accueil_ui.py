"""Test: the home screen's counters (2/12, owner's « ok »: « ça fait plus de data, c'est important »). Python Playwright.

    python3 /abs/path/tests/ui/compteurs_accueil_ui.py <built public/ folder>

Nothing changes on screen. On a phone (iPhone 12): « Choisir mon son » sends home_song once (a second tap sends nothing more),
each choice of « Où est ton son ? » its own name, « Voir un exemple » home_demo; every event carries the visit id and nothing
else. On a computer: « Choisir mon son » sends home_song. No error in the page."""
import functools, http.server, json, os, shutil, sys, tempfile, threading
os.environ.setdefault('PLAYWRIGHT_BROWSERS_PATH', '/opt/pw-browsers')
from playwright.sync_api import sync_playwright

PUBLIC = os.path.abspath(sys.argv[1])
results = []


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass


def check(name, ok, info=''):
    results.append(bool(ok))
    print(('PASS ' if ok else 'FAIL ') + name + (('  — ' + str(info)) if info and not ok else ''), flush=True)


def setup(b, PW, phone):
    opts = dict(PW.devices['iPhone 12']) if phone else {'viewport': {'width': 1280, 'height': 860}}
    ctx = b.new_context(**opts, locale='fr-FR')
    ctx.add_init_script('window.__stalakM2on = window.__stalakM3on = 1;')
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


def home(events): return [e.get('name') for e in events if str(e.get('name', '')).startswith('home_')]


def run(b, base, PW):
    ctx, pg, events, errs = setup(b, PW, True)
    pg.goto(base + 'fr/', wait_until='load', timeout=120000); pg.wait_for_function('window.__ev && window.StalakM3', timeout=60000); pg.wait_for_timeout(800)
    pg.locator('#heroSong:visible, #mhNew:visible').first.tap(); pg.wait_for_selector('.m3-son.on', timeout=8000); pg.wait_for_timeout(300)
    check('iPhone : « Choisir mon son » compte home_song, avec le numéro de visite et rien d’autre', home(events) == ['home_song'] and set(events[-1].keys()) <= {'name', 'vid', 'ios', 'src', 'av'} and events[-1].get('vid'), events[-1:])
    # (7/12, Sprint conversion, screen 2) AirDrop / WhatsApp and Voice Memos are under « Can't find your song? »
    pg.locator('.m3-son .op[data-k="help"]').tap(); pg.wait_for_timeout(300); pg.locator('.m3-son .tb button[data-t="vo"]').tap(); pg.wait_for_timeout(300); pg.locator('.m3-son .st-bk').tap(); pg.wait_for_timeout(300)
    with pg.expect_file_chooser() as fc: pg.locator('.m3-son .op[data-k="vi"]').tap()
    pg.wait_for_timeout(300)
    pg.locator('.m3-son .st-bk').tap(); pg.wait_for_timeout(400)
    pg.locator('#heroSong:visible, #mhNew:visible').first.tap(); pg.wait_for_selector('.m3-son.on', timeout=8000)
    with pg.expect_file_chooser() as fc: pg.locator('.m3-son .op[data-k="fi"]').tap()
    pg.wait_for_timeout(400)
    check('iPhone : chaque choix de « Où est ton son ? » a son compteur, une seule fois chacun', home(events) == ['home_song', 'home_src_msg', 'home_src_voice', 'home_src_gallery', 'home_src_files'], home(events))
    check('iPhone : aucune erreur dans la page', not errs, errs); ctx.close()
    ctx, pg, events, errs = setup(b, PW, True)
    pg.goto(base + 'fr/', wait_until='load', timeout=120000); pg.wait_for_function('window.__ev && window.StalakM3', timeout=60000); pg.wait_for_timeout(800)
    pg.locator('#heroDemo:visible, #mhEx:visible').first.tap(); pg.wait_for_timeout(1500)
    check('iPhone : « Voir un exemple » compte home_demo', home(events) == ['home_demo'], home(events)); ctx.close()
    ctx, pg, events, errs = setup(b, PW, False)
    pg.goto(base + 'fr/', wait_until='load', timeout=120000); pg.wait_for_selector('#heroSong', state='attached', timeout=60000); pg.wait_for_timeout(2500)
    with pg.expect_file_chooser() as fc: pg.locator('#heroSong:visible, #songDrop:visible').first.click()
    pg.wait_for_timeout(400)
    check('ordinateur : « Choisir mon son » compte home_song, aucune erreur', 'home_song' in home(events) and not errs, (home(events), errs)); ctx.close()


def main():
    tmp = tempfile.mkdtemp(prefix='stalak-ca-')
    site = os.path.join(tmp, 'site'); shutil.copytree(PUBLIC, site)
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    from _probe import add_probe; add_probe(site)
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=site))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    base = 'http://127.0.0.1:%d/' % srv.server_address[1]
    with sync_playwright() as p:
        b = p.chromium.launch()
        try: run(b, base, p)
        except Exception as e: check('déroulé complet', False, str(e)[:500])
        b.close()
    srv.shutdown(); shutil.rmtree(tmp, ignore_errors=True)
    print('%d/%d réussis' % (sum(results), len(results)))
    sys.exit(0 if all(results) else 1)


main()
