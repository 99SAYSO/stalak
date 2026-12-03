"""Test: the help's back arrow and the name at the top of the account (owner's bugs on iPhone, 3/12; branch app/compte-aide).
Python Playwright (chromium, iPhone 12, English).

    python3 /abs/path/tests/ui/compte_aide_ui.py <built public/ folder>

1. Account → Help → the arrow at the top left: the help closes and the account is back (before: the arrow could not be
   tapped, the tap went to the account's own back button under it, the address went back and the help stayed).
2. Account → Help → the iPhone's back gesture (history back): the same, the account stays.
3. The name at the top of the account is shown whole (no « … », nothing cut, its outline too), beside the plan's badge when it
   fits, on two lines and smaller when it is long, the badge under it then. No error in the page."""
import functools, http.server, json, os, shutil, sys, tempfile, threading
os.environ.setdefault('PLAYWRIGHT_BROWSERS_PATH', '/opt/pw-browsers')
from playwright.sync_api import sync_playwright

PUBLIC = os.path.abspath(sys.argv[1])
HERE = os.path.dirname(os.path.abspath(__file__))
results = []
INIT = ('window.__stalakM2on = 1; window.__stalakM3on = 1; window.__stalakM4on = 1; window.__stalakM5on = 1; try { '
        'localStorage.setItem("stalak:tuto", "1"); localStorage.setItem("stalak:onbdone", "1"); localStorage.setItem("stalak:hadAcct", "1"); '
        'localStorage.setItem("stalak:proThanks:u_test", "1"); } catch(e){}')


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass


def check(name, ok, info=''):
    results.append(bool(ok))
    print(('PASS ' if ok else 'FAIL ') + name + (('  — ' + str(info)) if info and not ok else ''), flush=True)


def page(b, PW, base, name):
    me = {'user': {'id': 'u_test', 'email': 'sayso@example.com', 'displayName': name}, 'entitlements': {'plan': 'creator', 'features': [], 'limits': {}}}
    ctx = b.new_context(**PW.devices['iPhone 12'], locale='en-US'); ctx.add_init_script(INIT)
    ctx.route('**/api/**', lambda r: r.fulfill(status=200, content_type='application/json', body=json.dumps(me)) if r.request.url.split('?')[0].endswith('/api/me') else r.fulfill(status=204, body=''))
    pg = ctx.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    pg.goto(base, wait_until='load', timeout=120000)
    pg.wait_for_function('() => typeof window.__ev === "function" && window.StalakM && __ev("!!(ACCT && ACCT.state.user)")', timeout=60000, polling=200); pg.wait_for_timeout(1200)
    pg.evaluate("s => __ev(s)", "apGo('account'), 0"); pg.wait_for_timeout(1500)
    return ctx, pg, errs


def tap(pg, sel, dx=None):
    pg.evaluate("s => document.querySelector(s).scrollIntoView({ block: 'center' })", sel); pg.wait_for_timeout(200)
    x, y = pg.evaluate("([s, dx]) => { const r = document.querySelector(s).getBoundingClientRect(); return [r.left + (dx == null ? r.width / 2 : dx), r.top + r.height / 2]; }", [sel, dx])
    pg.mouse.click(x, y)


def shown(pg, sel): return pg.evaluate("s => { const e = document.querySelector(s); return !!e && !e.hidden && e.getClientRects().length > 0; }", sel)


def run(b, base, PW):
    ctx, pg, errs = page(b, PW, base, 'sayso ski')
    h0 = pg.evaluate('location.hash')
    tap(pg, '#m2Help', 60); pg.wait_for_timeout(900)
    check('Account → Help : l’Aide s’ouvre', shown(pg, '#helpPanel'))
    tap(pg, '.m4-hb'); pg.wait_for_timeout(900)
    check('la flèche ferme l’Aide et ramène au compte (%s)' % h0, not shown(pg, '#helpPanel') and shown(pg, '#acctPage') and pg.evaluate('s => __ev(s)', 'apView') == 'account' and pg.evaluate('location.hash') == h0)
    tap(pg, '#m2Help', 60); pg.wait_for_timeout(900)
    opened = shown(pg, '#helpPanel')
    pg.evaluate('history.back()'); pg.wait_for_timeout(1000)
    check('le geste retour de l’iPhone fait pareil : l’Aide se ferme, le compte reste', opened and not shown(pg, '#helpPanel') and shown(pg, '#acctPage') and pg.evaluate('s => __ev(s)', 'apView') == 'account', opened)
    tap(pg, '#m2Help', 60); pg.wait_for_timeout(900); pg.keyboard.press('Escape'); pg.wait_for_timeout(900)
    check('Échap aussi ; le compte reste', not shown(pg, '#helpPanel') and shown(pg, '#acctPage'))
    pg.evaluate('history.back()'); pg.wait_for_timeout(1000)
    check('ensuite, retour : on quitte le compte comme avant', not shown(pg, '#acctPage'))
    check('aucune erreur', not errs, errs)
    ctx.close()
    for name in ('sayso ski', 'lil sayso the ice prince of albi'):
        ctx, pg, errs = page(b, PW, base, name)
        r = pg.evaluate("""() => { const n = document.querySelector('#m2Name'), b = document.querySelector('#m2Badge'), w = document.querySelector('.m2-name');
          const a = n.getBoundingClientRect(), c = b.getBoundingClientRect(), p = document.querySelector('#acctPage').getBoundingClientRect(), s = getComputedStyle(n);
          return { text: n.textContent, full: n.scrollWidth <= n.clientWidth + 1 && s.textOverflow !== 'ellipsis' && s.overflow === 'visible', inside: a.left >= p.left + 8 && a.right <= p.right - 8,
                   lines: Math.round(a.height / parseFloat(getComputedStyle(w).fontSize) / 1.12), size: parseFloat(getComputedStyle(w).fontSize),
                   badge: !b.hidden, under: c.top >= a.bottom - 2, beside: Math.abs((c.top + c.bottom) / 2 - (a.top + a.bottom) / 2) < 12, overlap: !(c.right <= a.left || c.left >= a.right || c.bottom <= a.top || c.top >= a.bottom) }; }""")
        if len(name) < 12:
            check('pseudo « %s » : en entier, à côté du badge, rien de coupé' % name, r['text'] == name and r['full'] and r['inside'] and r['badge'] and r['beside'] and not r['overlap'], r)
        else:
            check('pseudo long « %s » : en entier, plus petit (ou sur deux lignes), le badge dessous' % name,
                  r['text'] == name and r['full'] and r['inside'] and r['size'] < 30 and r['badge'] and r['under'] and not r['overlap'], r)
        ctx.close()


def main():
    tmp = tempfile.mkdtemp(prefix='stalak-ca-')
    site = os.path.join(tmp, 'site'); shutil.copytree(PUBLIC, site)
    sys.path.insert(0, HERE)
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
