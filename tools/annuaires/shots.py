"""Marketing & croissance (5/12/2026): 5 real screenshots of the app, in English, for the directories (AlternativeTo, SaaSHub,
SourceForge, Product Hunt). Each screen twice: computer 1920 x 1080 (1280 x 720 at 1.5x, so the app reads at its real size) and phone 1170 x 2532 (iPhone, 390 x 844 at 3x).
Only real material: the built site (current background, mobile redesign, guided journey) and the example song and takes of
99Sayso already shipped in public/demo/example/ (his consent: docs/marketing/DEMO.md). The API is answered empty (a visitor
who is not signed in), nothing is sent anywhere.

    python3 build_site.py --domain stalak.app --email contact@stalak.app
    python3 tools/annuaires/shots.py public      ->  docs/marketing/annuaires/stalak-<n>-<name>-{desktop,phone}.png
"""
import functools, http.server, os, shutil, sys, tempfile, threading
os.environ.setdefault('PLAYWRIGHT_BROWSERS_PATH', '/opt/pw-browsers')
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
PUBLIC = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, 'public'))
OUT = os.path.join(ROOT, 'docs', 'marketing', 'annuaires')
sys.path.insert(0, os.path.join(ROOT, 'tests', 'ui'))
from _probe import add_probe

# what a visitor gets on stalak.app today (the tests switch these off by default); no tutorial over the screens
INIT = ('window.__stalakM2on = 1; window.__stalakM3on = 1; window.__stalakM4on = 1; window.__stalakM5on = 1; window.__stalakGuideOn = 1;'
        ' window.__stalakNudgeMs = 9e9; try { localStorage.setItem("stalak:onbdone", "1"); localStorage.setItem("stalak:tuto", "1"); } catch(e){}')


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass


def ev(pg, c): return pg.evaluate('s => __ev(s)', c)


def run(b, base, kind):
    ex = os.path.join(PUBLIC, 'demo', 'example')
    if kind == 'phone':
        ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=3, is_mobile=True, has_touch=True, locale='en-US',
                            user_agent='Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1')
    else:
        ctx = b.new_context(viewport={'width': 1280, 'height': 720}, device_scale_factor=1.5, locale='en-US')
    ctx.add_init_script(INIT)
    ctx.route('**/api/**', lambda r: r.fulfill(status=204, body=''))
    pg = ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    pg.goto(base, wait_until='load')
    pg.wait_for_function('() => typeof window.__ev === "function" && window.StalakM', timeout=60000, polling=200); pg.wait_for_timeout(3000)
    shots = []
    def shot(n, name):
        if pg.evaluate('() => typeof window.__ev === "function"'): ev(pg, "status('')")
        pg.wait_for_timeout(500)
        p = os.path.join(OUT, 'stalak-%d-%s-%s.png' % (n, name, kind)); pg.screenshot(path=p); shots.append(p)
    pg.evaluate('() => scrollTo(0, 0)'); shot(1, 'home', )
    pg.set_input_files('#songFile', os.path.join(ex, 'song.mp3'))
    pg.wait_for_function('() => __ev("!!S.song && !!S.song.music && S.song.music.ready")', timeout=120000, polling=200)
    pg.wait_for_timeout(2000); ev(pg, 'stop(true)'); pg.evaluate('() => scrollTo(0, 0)'); shot(2, 'pick-the-part')
    pg.locator('#next1').click(force=True); pg.wait_for_timeout(1500)
    pg.set_input_files('#takeFiles', [os.path.join(ex, 'take%d.mp4' % i) for i in (1, 2, 3)])
    pg.wait_for_function('() => !document.querySelector("#next2").disabled', timeout=120000, polling=200); pg.wait_for_timeout(3000)
    pg.evaluate('() => scrollTo(0, 0)'); shot(3, 'add-your-takes')
    pg.locator('#next2').click(force=True); pg.wait_for_timeout(2500)
    no = pg.get_by_role('button', name='No', exact=True)   # computer version: « Add the lyrics to your video? »
    if no.count() and no.first.is_visible(): no.first.click(); pg.wait_for_timeout(3000)
    # a frame inside the edit where the lyrics show: play a moment, then pause
    try: ev(pg, 'typeof play === "function" && play()')
    except Exception: pass
    pg.wait_for_timeout(4500)
    try: ev(pg, 'stop(false)')
    except Exception: pass
    pg.evaluate('() => scrollTo(0, 0)'); shot(4, 'cut-on-the-beat')
    pg.goto(base + 'pricing.html', wait_until='load'); pg.wait_for_timeout(2500); shot(5, 'pricing')
    ctx.close()
    return shots, errs


def main():
    os.makedirs(OUT, exist_ok=True)
    tmp = tempfile.mkdtemp(); site = tmp + '/site'; shutil.copytree(PUBLIC, site); add_probe(site)
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=site)); threading.Thread(target=srv.serve_forever, daemon=True).start()
    base = 'http://127.0.0.1:%d/' % srv.server_address[1]
    with sync_playwright() as PW:
        b = PW.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
        for kind in ('desktop', 'phone'):
            shots, errs = run(b, base, kind)
            for s in shots: print('wrote', os.path.relpath(s, ROOT), os.path.getsize(s) // 1024, 'KB')
            if errs: print('  page errors:', errs)
        b.close()
    srv.shutdown()


if __name__ == '__main__':
    main()
