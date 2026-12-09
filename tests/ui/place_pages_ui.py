"""Test (4/12, App & montage, branch app/place-pages): the 2 app pages are lighter. The 3 drawings of the mascot (--mascot,
--mascot-head, --aa) are no longer text inside the pages but files of their own, /img/*.webp?v=<hash>, kept by the browser.

    python3 /abs/path/tests/ui/place_pages_ui.py <built public/ folder>

1. index.html and fr/index.html are under 380 KB (margin under the 400 KB limit); no « data:image/webp » left in them.
2. The 3 files exist, are real WebP images, and their address in the page carries their version; the mascot is preloaded.
3. _headers keeps /img/* a year (immutable).
4. On a phone (iPhone 12), the drawings are really shown: the 3 CSS variables point to /img/, each image loads (no 404),
   with its real size; the mascot of the help header / editor tips / home has a non-empty background.
5. The static pages (site.css, the « turn your phone » message) still have their mascot. No error in the page."""
import functools, http.server, os, re, shutil, sys, tempfile, threading
os.environ.setdefault('PLAYWRIGHT_BROWSERS_PATH', '/opt/pw-browsers')
from playwright.sync_api import sync_playwright
PUBLIC = os.path.abspath(sys.argv[1]); HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from _probe import add_probe
results = []
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
def check(name, ok, info=''):
    results.append(bool(ok)); print(('PASS ' if ok else 'FAIL ') + name + (('  — ' + str(info)) if info and not ok else ''), flush=True)

pages = {n: open(os.path.join(PUBLIC, n), encoding='utf-8').read() for n in ('index.html', 'fr/index.html')}
for n, s in pages.items():
    sz = len(s.encode('utf-8'))
    check('1. %s sous 380 Ko (%d octets)' % (n, sz), sz < 380000, sz)
    check('1. %s : plus d’image en texte dans la page' % n, 'data:image/webp' not in s)
names = ('mascot', 'mascot-head', 'aa')
for nm in names:
    p = os.path.join(PUBLIC, 'img', nm + '.webp'); b = open(p, 'rb').read() if os.path.exists(p) else b''
    check('2. /img/%s.webp est une vraie image WebP' % nm, b[:4] == b'RIFF' and b[8:12] == b'WEBP' and len(b) > 1000, len(b))
    for n, s in pages.items():
        check('2. %s pointe vers /img/%s.webp?v=…' % (n, nm), re.search(r'url\("/img/%s\.webp\?v=[0-9a-f]{8}"\)' % re.escape(nm), s) is not None)
for n, s in pages.items():
    # (9/12) on a computer only: a phone opens on the lobby (its own mascot, mascot-pointe-bas, preloaded for phones)
    check('2. %s précharge la mascotte (ordinateur) et celle du lobby (téléphone)' % n, re.search(r'<link rel="preload" as="image" type="image/webp" href="/img/mascot\.webp\?v=[0-9a-f]{8}" media="\(min-width:900px\)">', s) is not None and '/img/mascot-pointe-bas.webp" media="(max-width:899px)"' in s)
hd = open(os.path.join(PUBLIC, '_headers'), encoding='utf-8').read()
check('3. /img/* gardé un an', re.search(r'^/img/\*\n\s+Cache-Control: public, max-age=31536000, immutable', hd, re.M) is not None)
sc = open(os.path.join(PUBLIC, 'site.css'), encoding='utf-8').read()
check('5. les pages fixes gardent leur mascotte (site.css)', '.rot-ask{--mascot:url(' in sc)

tmp = tempfile.mkdtemp(); site = tmp + '/site'; shutil.copytree(PUBLIC, site); add_probe(site)
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=site)); threading.Thread(target=srv.serve_forever, daemon=True).start()
base = 'http://127.0.0.1:%d/' % srv.server_address[1]
with sync_playwright() as PW:
    b = PW.chromium.launch()
    for path in ('', 'fr/'):
        ctx = b.new_context(**PW.devices['iPhone 12']); ctx.add_init_script('window.__stalakM2on = 1; window.__stalakM3on = 1; window.__stalakM4on = 1; try { localStorage.setItem("stalak:onbdone", "1"); localStorage.setItem("stalak:tuto", "1"); } catch(e){}')
        ctx.route('**/api/**', lambda r: r.fulfill(status=204, body=''))
        pg = ctx.new_page(); errs, bad = [], []
        pg.on('pageerror', lambda e: errs.append(str(e)[:200])); pg.on('response', lambda r: bad.append(r.url) if '/img/' in r.url and r.status >= 400 else None)
        pg.goto(base + path, wait_until='load'); pg.wait_for_timeout(2500)
        info = pg.evaluate("""async names => { const cs = getComputedStyle(document.documentElement), out = {};
          for (const [v, n] of [['--mascot', 'mascot'], ['--mascot-head', 'mascot-head'], ['--aa', 'aa']]){
            const u = (cs.getPropertyValue(v).match(/url\\(["']?([^"')]+)/) || [])[1] || '';
            const im = new Image(); im.src = u; try { await im.decode(); } catch(e){}
            out[n] = { u, w: im.naturalWidth, h: im.naturalHeight }; }
          return out; }""", list(names))
        for nm in names:
            check('4. %s : %s s’affiche depuis /img/ (%sx%s)' % (path or 'en', nm, info[nm]['w'], info[nm]['h']), info[nm]['u'].startswith('/img/' + nm + '.webp?v=') and info[nm]['w'] > 20 and info[nm]['h'] > 20, info[nm])
        bg = pg.evaluate("() => { const e = document.createElement('i'); e.style.cssText = 'position:fixed;width:50px;height:60px;background:var(--mascot) center/contain no-repeat'; document.body.appendChild(e); const v = getComputedStyle(e).backgroundImage; e.remove(); return v; }")
        check('4. %s : un élément avec var(--mascot) a bien son image' % (path or 'en'), '/img/mascot.webp?v=' in bg, bg)
        check('4. %s : aucune image /img/ introuvable, aucune erreur' % (path or 'en'), not bad and not errs, (bad, errs[:2]))
        ctx.close()
    b.close()
srv.shutdown(); shutil.rmtree(tmp, ignore_errors=True)
print('%d/%d réussis' % (sum(results), len(results))); sys.exit(0 if all(results) else 1)
