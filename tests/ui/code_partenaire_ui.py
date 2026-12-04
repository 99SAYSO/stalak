"""Test: the partner code on the payment screen (Comptes docs/handoff/compte-partenaires-discord.md, 3/12; branch
app/compte-aide). Python Playwright (chromium): the phone's paywall (iPhone 12, English) and the computer's plans page (French).
The server is played by the test (/api/me, /api/config, /api/partner, /api/partner/checkout).

    python3 /abs/path/tests/ui/code_partenaire_ui.py <built public/ folder>

1. « I have a partner code » opens the field; a wrong code: « This code does not exist »; COA: « Code COA · COA Song Wars ».
2. The person picks: −35 % on the 1st month (chosen first, monthly, no trial: « −35 % on your 1st month with COA, then $7.99 a
   month ») or 7 days free (the trial is back, the code is not sent).
3. The yearly billing turns the discount off (the code is monthly only).
4. Buying with the discount: POST /api/partner/checkout { code: COA, plan: pro }; the server's refusal (already used) is said.
5. A visitor who came from ?ref=coa: the code is filled in and its discount chosen.
6. On a computer, the plans page has the same box; Creator Plus with the code sends plan « creator ». No error in the pages."""
import functools, http.server, json, os, shutil, sys, tempfile, threading
os.environ.setdefault('PLAYWRIGHT_BROWSERS_PATH', '/opt/pw-browsers')
from playwright.sync_api import sync_playwright

PUBLIC = os.path.abspath(sys.argv[1])
HERE = os.path.dirname(os.path.abspath(__file__))
results = []
CFG = {'paddle': {'environment': 'sandbox', 'clientToken': 'test_x', 'prices': {'pro': {'month': 'pri_pm', 'year': 'pri_py'}, 'creator': {'month': 'pri_cm', 'year': 'pri_cy'}, 'month': 'pri_pm', 'year': 'pri_py'}},
       'plans': {'pro': {'month': {'amount': '7.99', 'currency': 'USD'}, 'year': {'amount': '49.99', 'currency': 'USD'}}, 'creator': {'month': {'amount': '14.99', 'currency': 'USD'}, 'year': {'amount': '99.99', 'currency': 'USD'}}},
       'trial': {'days': 7, 'plans': ['pro']}}
ME = {'user': {'id': 'u_free', 'email': 'a@example.com', 'displayName': 'sayso'}, 'entitlements': {'plan': 'free', 'features': [], 'limits': {}, 'trialEligible': True}}
COA = {'found': True, 'ref': 'coa', 'code': 'COA', 'name': 'COA Song Wars', 'pct': 35, 'available': True}
INIT = ('window.__stalakM2on = 1; window.__stalakM3on = 1; window.__stalakM4on = 1; window.__stalakM5on = 1; try { '
        'localStorage.setItem("stalak:tuto", "1"); localStorage.setItem("stalak:onbdone", "1"); localStorage.setItem("stalak:hadAcct", "1"); } catch(e){}')


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass


def check(name, ok, info=''):
    results.append(bool(ok))
    print(('PASS ' if ok else 'FAIL ') + name + (('  — ' + str(info)) if info and not ok else ''), flush=True)


def open_page(b, PW, url, phone, refuse=True, init=''):
    d = dict(PW.devices['iPhone 12']) if phone else {'viewport': {'width': 1280, 'height': 900}}
    ctx = b.new_context(**d, locale='en-US' if phone else 'fr-FR'); ctx.add_init_script(INIT + init)
    sent = []

    def api(r):
        u = r.request.url.split('?'); path = u[0]; q = u[1] if len(u) > 1 else ''
        j = lambda o, st=200: r.fulfill(status=st, content_type='application/json', body=json.dumps(o))
        if path.endswith('/api/me'): return j(ME)
        if path.endswith('/api/config'): return j(CFG)
        if path.endswith('/api/partner'): return j(COA if ('code=COA' in q or 'ref=coa' in q) else {'found': False})
        if path.endswith('/api/partner/checkout'):
            sent.append(json.loads(r.request.post_data or '{}'))
            return j({'error': 'code_not_allowed', 'reason': 'already_used'}, 409) if refuse else j({'error': 'boom'}, 500)
        return r.fulfill(status=204, body='')
    ctx.route('**/api/**', api)
    pg = ctx.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    pg.goto(url, wait_until='load', timeout=120000)
    pg.wait_for_function('() => typeof window.__ev === "function" && window.StalakM && __ev("!!(ACCT && ACCT.state.user)")', timeout=60000, polling=200)
    pg.wait_for_timeout(1000)
    pg.evaluate("s => __ev(s)", "apGo('pro'), 0"); pg.wait_for_timeout(2500)
    return ctx, pg, errs, sent


def ev(pg, c): return pg.evaluate('s => __ev(s)', c)
def txt(pg, s): return (pg.locator(s).first.text_content() or '').strip()
def vis(pg, s): return pg.evaluate("s => { const e = document.querySelector(s); return !!e && !e.hidden && e.getClientRects().length > 0; }", s)
def click(pg, s): pg.evaluate("s => document.querySelector(s).click()", s); pg.wait_for_timeout(500)


def run(b, base, PW):
    ctx, pg, errs, sent = open_page(b, PW, base, True)
    check('téléphone : le lien « I have a partner code » est dans le paywall', vis(pg, '.m4-pw #plCodeOpen') and txt(pg, '#plCodeOpen') == 'I have a partner code')
    click(pg, '#plCodeOpen'); pg.fill('#plCodeIn', 'nope'); click(pg, '#plCodeGo'); pg.wait_for_timeout(600)
    check('un faux code : « This code does not exist »', vis(pg, '#plCodeErr') and txt(pg, '#plCodeErr').startswith('This code does not exist'), txt(pg, '#plCodeErr'))
    pg.fill('#plCodeIn', 'coa'); click(pg, '#plCodeGo'); pg.wait_for_timeout(800)
    on = txt(pg, '#plCodeOn')
    check('COA : « %s », −35 %% choisi d’office, en mensuel, sans essai' % on,
          on == 'Code COA · COA Song Wars' and pg.get_attribute('#plCodeOk [data-use="code"]', 'aria-checked') == 'true' and ev(pg, 'plInt') == 'month' and not ev(pg, 'trialOn()'))
    terms = txt(pg, '.m4-terms')
    check('sous le bouton : « %s »' % terms, terms == '−35 % on your 1st month with COA, then $7.99 a month. Cancel anytime.' and txt(pg, '.m4-go') == 'Get Pro')
    click(pg, '#plCodeOk [data-use="trial"]')
    check('« 7 days free » : l’essai revient, le code n’est plus utilisé', ev(pg, 'trialOn()') and txt(pg, '.m4-go') == 'Start my free week' and pg.get_attribute('#plCodeOk [data-use="trial"]', 'aria-checked') == 'true')
    click(pg, '#plCodeOk [data-use="code"]'); click(pg, '.m4-opt[data-int="year"]')
    check('l’annuel retire la réduction (mensuel seulement)', ev(pg, 'plInt') == 'year' and not ev(pg, 'plCodeOn()'))
    click(pg, '#plCodeOk [data-use="code"]')
    check('re-choisir −35 % repasse en mensuel', ev(pg, 'plInt') == 'month' and ev(pg, 'plCodeOn()'))
    click(pg, '.m4-go'); pg.wait_for_timeout(2500)
    check('acheter : le code part au serveur (POST /api/partner/checkout, COA, pro)', len(sent) == 1 and sent[0].get('code') == 'COA' and sent[0].get('plan') == 'pro', sent)
    check('le refus du serveur est dit : « You already used a partner code. »', vis(pg, '#plCodeErr') and txt(pg, '#plCodeErr') == 'You already used a partner code.' and not ev(pg, 'plCodeOn()'), txt(pg, '#plCodeErr'))
    check('aucune erreur (téléphone)', not errs, errs)
    ctx.close()
    ctx, pg, errs, sent = open_page(b, PW, base, True, init='try { localStorage.setItem("stalak:src", "ref:coa"); } catch(e){}')
    check('venu par ?ref=coa : le code est déjà mis et −35 % choisi', vis(pg, '#plCodeOk') and txt(pg, '#plCodeOn') == 'Code COA · COA Song Wars' and ev(pg, 'plCodeOn()'), txt(pg, '#plCodeOn'))
    ctx.close()
    ctx, pg, errs, sent = open_page(b, PW, base + 'fr/', False)
    check('ordinateur : la même case sur la page des formules', vis(pg, '#apBuy #plCodeOpen') and txt(pg, '#plCodeOpen') == 'J’ai un code partenaire')
    click(pg, '#plCodeOpen'); pg.fill('#plCodeIn', 'COA'); click(pg, '#plCodeGo'); pg.wait_for_timeout(800)
    pill = txt(pg, '.pl-creator [data-pl="pill"]')
    check('ordinateur : « −35 %% le 1er mois » sur les cartes (%s)' % pill, pill == '−35 % le 1er mois' and ev(pg, 'plInt') == 'month')
    click(pg, '.pl-creator [data-buy]'); pg.wait_for_timeout(2500)
    check('Creator Plus avec le code : plan « creator » envoyé ; aucune erreur', len(sent) == 1 and sent[0].get('plan') == 'creator' and sent[0].get('code') == 'COA' and not errs, (sent, errs))
    ctx.close()


def main():
    tmp = tempfile.mkdtemp(prefix='stalak-cp-')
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
