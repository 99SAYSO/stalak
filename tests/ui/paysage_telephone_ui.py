"""Test: a phone held sideways (owner's bug of 3/12, branch app/paysage-telephone). Python Playwright (chromium).

    python3 /abs/path/tests/ui/paysage_telephone_ui.py <built public/ folder>

Before: a big phone turned sideways (about 930 x 400) is wider than 899 px, so the computer version showed, with bits of the
phone version under it. Now:
1. A phone sideways (touch screen, no mouse, 400 px high): « Tourne ton téléphone » over the whole screen, on the home page,
   the editor, the pricing page and the account; under it, the phone version only (no computer stepper, no page that scrolls
   to the footer, StalakM.phone() true).
2. Turned sideways in the middle of an edit that is playing: the edit keeps playing behind; upright again, the screen goes
   away and everything is where it was.
3. Nothing changes on a tablet sideways (iPad mini, 1133 x 744) nor on a computer: no « Tourne ton téléphone », the computer
   version as before. A small computer window (800 x 450, with a mouse) keeps the phone version as before, without the screen.
4. The app installed on the home screen is held upright (manifest « orientation »: « portrait »). No error in the pages."""
import functools, http.server, json, os, shutil, sys, tempfile, threading
os.environ.setdefault('PLAYWRIGHT_BROWSERS_PATH', '/opt/pw-browsers')
from playwright.sync_api import sync_playwright

PUBLIC = os.path.abspath(sys.argv[1])
HERE = os.path.dirname(os.path.abspath(__file__))
results = []


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass


def check(name, ok, info=''):
    results.append(bool(ok))
    print(('PASS ' if ok else 'FAIL ') + name + (('  — ' + str(info)) if info and not ok else ''), flush=True)


def ev(pg, c): return pg.evaluate('s => __ev(s)', c)


ROT = """() => { const e = document.querySelector('.rot-ask'); if (!e) return null; const r = e.getBoundingClientRect(), c = getComputedStyle(e);
  return { on: c.display !== 'none', full: r.left <= 0 && r.top <= 0 && r.right >= innerWidth && r.bottom >= innerHeight, z: +c.zIndex || 0,
    text: (e.querySelector('.rot-h') || {}).textContent || '', top: document.elementFromPoint(innerWidth / 2, innerHeight / 2) && !!document.elementFromPoint(innerWidth / 2, innerHeight / 2).closest('.rot-ask') }; }"""
UNDER = """() => { const s = document.createElement('style'); s.id = 'rotOff'; s.textContent = '.rot-ask{display:none !important}'; document.head.appendChild(s);
  const vis = q => { const e = document.querySelector(q); return !!e && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden'; };
  const o = { stepper: vis('#stepper'), tabbar: vis('#tabBar'), scroll: document.documentElement.scrollHeight - innerHeight, wide: document.documentElement.scrollWidth - innerWidth,
    phone: !!(window.StalakM && StalakM.phone()) }; s.remove(); return o; }"""


def ctx_for(b, PW, kind):
    if kind == 'phone':      # an iPhone Pro Max turned sideways (Safari, bars shown)
        d = dict(PW.devices['iPhone 12 landscape']); d.update(viewport={'width': 932, 'height': 398}, screen={'width': 932, 'height': 430})
    elif kind == 'phone-up':
        d = dict(PW.devices['iPhone 12']); d.update(viewport={'width': 430, 'height': 739}, screen={'width': 430, 'height': 932})
    elif kind == 'tablet':
        d = dict(PW.devices['iPad Mini landscape']); d.update(viewport={'width': 1133, 'height': 744}, screen={'width': 1133, 'height': 744})
    elif kind == 'small':
        d = { 'viewport': { 'width': 800, 'height': 450 } }
    else:
        d = { 'viewport': { 'width': 1280, 'height': 760 } }
    c = b.new_context(**d, locale='fr-FR')
    c.add_init_script('window.__stalakM3on = 1; window.__stalakM2on = 1;')
    c.route('**/api/**', lambda r: r.fulfill(status=204, body=''))
    return c


def open_app(c, base, path='fr/'):
    pg = c.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    pg.goto(base + path, wait_until='load', timeout=120000)
    if not path.endswith('.html'):
        pg.wait_for_function('() => typeof window.__ev === "function" && window.StalakM', timeout=60000, polling=200)
    pg.wait_for_timeout(1500)
    return pg, errs


def run(b, base, PW):
    # 1. a phone sideways, on each page
    c = ctx_for(b, PW, 'phone'); pg, errs = open_app(c, base)
    r = pg.evaluate(ROT); u = pg.evaluate(UNDER)
    check('téléphone à l’horizontale, accueil : « %s » par-dessus tout' % (r or {}).get('text'), r and r['on'] and r['full'] and r['top'] and r['text'] == 'Tourne ton téléphone', r)
    check('accueil, dessous : seulement la version téléphone (pas d’étapes d’ordinateur, pas de page qui défile jusqu’au pied de page)',
          u['phone'] and u['tabbar'] and not u['stepper'] and u['scroll'] <= 2 and u['wide'] <= 2, u)
    pg.evaluate("() => document.querySelector('.tabbar [data-tab=\"account\"]').click()"); pg.wait_for_timeout(1500)
    r = pg.evaluate(ROT); u = pg.evaluate(UNDER)
    check('compte : l’écran « Tourne ton téléphone », dessous la version téléphone', r and r['on'] and r['top'] and u['phone'] and not u['stepper'] and u['wide'] <= 2, (r, u))
    check('aucune erreur (accueil, compte)', not errs, errs)
    pg.close()
    pg, errs = open_app(c, base, 'fr/tarifs.html')
    r = pg.evaluate(ROT)
    check('tarifs : l’écran « Tourne ton téléphone »', r and r['on'] and r['full'] and r['top'], r)
    pg.close(); c.close()
    pg2c = ctx_for(b, PW, 'phone'); pg2, _ = open_app(pg2c, base, 'pricing.html'); r = pg2.evaluate(ROT)
    check('en anglais : « Turn your phone upright »', r and r['on'] and r['text'] == 'Turn your phone upright', r); pg2c.close()
    # 2. turned sideways in the middle of an edit that plays, then upright again
    c = ctx_for(b, PW, 'phone-up'); pg, errs = open_app(c, base)
    r = pg.evaluate(ROT)
    check('téléphone debout : pas d’écran « Tourne ton téléphone »', r is not None and not r['on'], r)
    pg.locator('#heroDemo:visible, #mhEx:visible').first.tap(); pg.wait_for_function('() => __ev("S.step === 4 && S.cuts.length > 0")', timeout=180000); pg.wait_for_timeout(1500)
    pg.evaluate("() => document.querySelector('#playBtn').click()"); pg.wait_for_timeout(800)
    was = ev(pg, 'S.playing'); c0 = ev(pg, 'S.cursor')
    pg.set_viewport_size({'width': 932, 'height': 398}); pg.wait_for_timeout(1500)
    r = pg.evaluate(ROT); u = pg.evaluate(UNDER)
    check('éditeur tourné en pleine lecture : l’écran apparaît, le montage continue derrière, toujours la version téléphone',
          was and r['on'] and r['top'] and ev(pg, 'S.step') == 4 and ev(pg, 'S.cursor') != c0 and u['phone'] and not u['stepper'], (was, r, u, c0, ev(pg, 'S.cursor')))
    pg.set_viewport_size({'width': 430, 'height': 739}); pg.wait_for_timeout(1000)
    r = pg.evaluate(ROT)
    check('remis debout : l’écran disparaît, on est toujours au montage, rien de perdu ; aucune erreur',
          not r['on'] and ev(pg, 'S.step') == 4 and ev(pg, 'S.cuts.length') > 0 and pg.evaluate("() => document.documentElement.classList.contains('m3')") and not errs, (r, errs))
    c.close()
    # 3. tablet, computer, small computer window: as before
    for kind, name, phone in (('tablet', 'tablette à l’horizontale (iPad mini)', False), ('desk', 'ordinateur', False), ('small', 'petite fenêtre d’ordinateur (800 x 450, souris)', True)):
        c = ctx_for(b, PW, kind); pg, errs = open_app(c, base); r = pg.evaluate(ROT); u = pg.evaluate(UNDER)
        check('%s : pas d’écran « Tourne ton téléphone », la version %s comme avant' % (name, 'téléphone' if phone else 'ordinateur'),
              r is not None and not r['on'] and u['phone'] == phone and u['stepper'] != phone and not errs, (r, u, errs))
        c.close()
    # 4. the installed app
    for m in ('manifest.webmanifest', 'fr/manifest.webmanifest'):
        j = json.load(open(os.path.join(PUBLIC, m), encoding='utf-8'))
        check('appli installée (%s) : « orientation » « portrait »' % m, j.get('orientation') == 'portrait', j.get('orientation'))


def main():
    tmp = tempfile.mkdtemp(prefix='stalak-pt-')
    site = os.path.join(tmp, 'site'); shutil.copytree(PUBLIC, site)
    sys.path.insert(0, HERE)
    from _probe import add_probe; add_probe(site)
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=site))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    base = 'http://127.0.0.1:%d/' % srv.server_address[1]
    with sync_playwright() as p:
        b = p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
        try: run(b, base, p)
        except Exception as e: check('déroulé complet', False, str(e)[:500])
        b.close()
    srv.shutdown(); shutil.rmtree(tmp, ignore_errors=True)
    print('%d/%d réussis' % (sum(results), len(results)))
    sys.exit(0 if all(results) else 1)


main()
