"""Test of the end of the free trial (10/12/2026, the owner's decision, docs/handoff/chef-fin-essai.md, App's part). The server
(Comptes) says there is no trial any more: /api/config → trial: null, /api/me → entitlements.trialEligible: false. Every screen that
sells Pro must then say nothing of a trial: the plans page (Pro and Creator Plus, phone and computer), the partner code (the
discount alone, no « trial or −35 % » choice), screen 8 « Export your snippet » (« Get Pro »), the Pro window after a video,
and screen 13 « How your free week works » never shown (the payment opens at once). A trial already running keeps its line.

    python3 tests/ui/fin_essai_ui.py public/   (PLAYWRIGHT_BROWSERS_PATH=/opt/pw-browsers; FE_SHOTS=dir for pictures)"""
import datetime, functools, http.server, json, os, re, shutil, subprocess, sys, tempfile, threading
os.environ.setdefault('PLAYWRIGHT_BROWSERS_PATH', '/opt/pw-browsers')
from playwright.sync_api import sync_playwright
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _probe import add_probe

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
PUBLIC = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, 'public'))
SHOTS = os.environ.get('FE_SHOTS')
results = []
def check(name, ok, info=''):
    results.append(bool(ok)); print(('PASS ' if ok else 'FAIL ') + name + (('  — ' + str(info)[:400]) if info and not ok else ''), flush=True)

ENT = json.loads(subprocess.run(['node', '--input-type=module', '-e',
    "import('" + os.path.join(ROOT, 'functions/_lib/entitlements.js') + "').then(m => console.log(JSON.stringify({ free: m.entitlementsOf('free'), pro: m.entitlementsOf('pro') })))"],
    capture_output=True, text=True, check=True).stdout)
CFG = {'paddle': {'environment': 'sandbox', 'clientToken': 'test_x', 'prices': {'pro': {'month': 'pri_pm', 'year': 'pri_py'}, 'creator': {'month': 'pri_cm', 'year': 'pri_cy'}, 'month': 'pri_pm', 'year': 'pri_py'}},
       'plans': {'pro': {'month': {'amount': '7.99', 'currency': 'USD'}, 'year': {'amount': '49.99', 'currency': 'USD'}},
                 'creator': {'month': {'amount': '14.99', 'currency': 'USD'}, 'year': {'amount': '99.99', 'currency': 'USD'}}},
       'features': {'socialConnect': False, 'social': [], 'cloudSave': False}, 'auth': {'providers': [], 'passwordMin': 8, 'turnstile': None},
       'trial': None, 'trialEligible': False}
USER = {'id': 'u1', 'email': 'a@example.com', 'createdAt': '2026-01-01T00:00:00Z'}
def iso(days): return (datetime.datetime.now(datetime.timezone.utc) + datetime.timedelta(days=days)).strftime('%Y-%m-%dT%H:%M:%SZ')
def ME(kind):
    if kind == 'out': return {'user': None, 'session': None, 'entitlements': ENT['free'], 'subscription': None}
    if kind == 'in': return {'user': USER, 'session': {}, 'entitlements': dict(ENT['free'], trialEligible=False), 'subscription': None}
    # a trial started before the 10/12 and still running: its line stays
    return {'user': USER, 'session': {}, 'entitlements': dict(ENT['pro'], trialEligible=False),
            'subscription': {'status': 'trialing', 'plan': 'pro', 'interval': 'year', 'trialEndsAt': iso(2.6), 'currentPeriodEnd': iso(2.6), 'cancelAt': None}}
# the words of a trial, in the visible text (« essaie » / « réessaie » are not « essai »)
BAD = {'en': re.compile(r'\btrial\b|days? free|free (week|days?)|7-day|7 days', re.I), 'fr': re.compile(r'\bessai\b|\bessais\b|jours? gratuits?|semaine gratuite|7 jours', re.I)}
GET = {'en': 'Get Pro', 'fr': 'Prendre Pro'}
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
def serve():
    site = os.path.join(tempfile.mkdtemp(prefix='fe-'), 'site'); shutil.copytree(PUBLIC, site); add_probe(site)
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=site)); threading.Thread(target=srv.serve_forever, daemon=True).start()
    return 'http://127.0.0.1:%d/' % srv.server_address[1]
FLAGS = ('window.__stalakM2on = 1; window.__stalakM3on = 1; window.__stalakM4on = 1; window.__stalakM5on = 1; window.__stalakSCon = 1; window.__stalakGuideOn = 1;'
         'try { localStorage.setItem("stalak:tuto", "1"); localStorage.setItem("stalak:onbdone", "1"); } catch(e){}')
def ev(pg, code): return pg.evaluate('s => __ev(s)', code)
def page(b, PW, base, lang, dev, me):
    opts = dict(PW.devices[dev]) if dev != 'ordinateur' else {'viewport': {'width': 1280, 'height': 860}}
    ctx = b.new_context(**opts, locale='en-US' if lang == 'en' else 'fr-FR'); ctx.add_init_script(FLAGS)
    def api(r):
        u = r.request.url.split('?')[0]
        if u.endswith('/api/config'): return r.fulfill(status=200, content_type='application/json', body=json.dumps(CFG))
        if u.endswith('/api/me'): return r.fulfill(status=200, content_type='application/json', body=json.dumps(ME(me)))
        return r.fulfill(status=204, body='')
    ctx.route('**/api/**', api)
    pg = ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    pg.goto(base + ('' if lang == 'en' else 'fr/'), wait_until='load'); pg.wait_for_function('window.__ev && window.MP4Box', timeout=60000)
    pg.wait_for_function('() => __ev("!!plCfg && (ACCT.state.user !== null || %s)")' % ('true' if me == 'out' else 'false'), timeout=20000)
    pg.wait_for_timeout(800)
    ev(pg, "ACCT.checkout = (p, i, o) => { window.__co = [p, i, o || null]; return new Promise(() => {}); }")
    return ctx, pg, errs
def seen(pg):   # the text a person can see right now (open screens and windows), spaces made plain
    return pg.evaluate('''() => { const out = []; const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      while (w.nextNode()){ const n = w.currentNode, e = n.parentElement; if (!e || !n.textContent.trim()) continue;
        const r = e.getBoundingClientRect(), s = getComputedStyle(e); if (!r.width || !r.height || s.visibility === 'hidden' || +s.opacity === 0 || !e.offsetParent && s.position !== 'fixed') continue;
        if (r.bottom < 0 || r.top > innerHeight * 3) continue; out.push(n.textContent); }
      return out.join(' | ').replace(/[\\u00a0\\u202f]/g, ' '); }''')
def bad(lang, s): return sorted(set(m.group(0) for m in BAD[lang].finditer(s)))
def shot(pg, n):
    if SHOTS: os.makedirs(SHOTS, exist_ok=True); pg.screenshot(path=os.path.join(SHOTS, n + '.png'))

def run():
    with sync_playwright() as PW:
        b = PW.chromium.launch(); base = serve()
        for lang in ('en', 'fr'):
            for dev in ('iPhone 12', 'ordinateur'):
                for me in ('out', 'in'):
                    tag = '%s %s %s' % (dev, lang, 'déconnecté' if me == 'out' else 'connecté')
                    ctx, pg, errs = page(b, PW, base, lang, dev, me)
                    check(tag + ' : l’app ne voit aucun essai (trialDays 0, trialFor 0)', ev(pg, "[trialDays(), trialFor('pro','month'), trialFor('pro','year'), trialFor('creator','month'), trialOn()]") == [0, 0, 0, 0, False])
                    # the plans page, opened for Pro, then for Creator Plus
                    for why, plan in (('nowm', 'pro'), ('pack10', 'creator')):
                        ev(pg, "acctOpen('%s', { plan: '%s' })" % (why, plan)); pg.wait_for_timeout(900)
                        s = seen(pg); shot(pg, 'formules-%s-%s-%s-%s' % (plan, dev.replace(' ', ''), lang, me))
                        check(tag + ' : formules (%s) : aucun mot d’essai à l’écran' % plan, not bad(lang, s), bad(lang, s))
                        if plan == 'pro' and dev == 'ordinateur':
                            btn = pg.evaluate("() => { const e = document.querySelector('#apBuy [data-buy=\"pro\"]'); return e ? e.textContent.trim() : null; }")
                            check(tag + ' : formules : le bouton Pro sans essai', btn and not bad(lang, btn), btn)
                        ev(pg, "(typeof apPwClose === 'function' && apPwClose(), apHide())"); pg.keyboard.press('Escape'); pg.wait_for_timeout(400)
                    # the partner code: the discount alone, no « trial or −35 % » choice
                    ev(pg, "acctOpen('nowm', { plan: 'pro' })"); pg.wait_for_timeout(700)
                    ev(pg, "(() => { plPart = { code: 'COA', name: 'Coa', pct: 35 }; plCodeUse(true); plCodeUi(); })()"); pg.wait_for_timeout(500)
                    pick = pg.evaluate("() => { const p = document.querySelector('#plCodeOk .pl-code-pick'); const t = document.querySelector('#plCodeOk [data-use=\"trial\"]'); return [!!p && !p.hidden, !!t && !t.hidden, (document.querySelector('#plCodeOn') || {}).textContent || ''] }")
                    s = seen(pg); shot(pg, 'code-%s-%s-%s' % (dev.replace(' ', ''), lang, me))
                    check(tag + ' : code partenaire : −35 % seul, pas de choix « essai ou −35 % »', pick[0] is False and pick[1] is False and not bad(lang, s), (pick, bad(lang, s)))
                    ev(pg, "(() => { plCodeClear(); })()"); pg.keyboard.press('Escape'); ev(pg, "(typeof apPwClose === 'function' && apPwClose(), apHide())"); pg.wait_for_timeout(400)
                    # screen 8, « Export your snippet »: « Get Pro », the price by the month, no trial
                    ev(pg, "window.__ask = StalakSprint.exportAsk ? (StalakSprint.exportAsk(), 1) : 0"); pg.wait_for_timeout(900)
                    if ev(pg, 'window.__ask'):
                        s = seen(pg); go = pg.evaluate("() => { const e = document.querySelector('.sc-exp .sc-gopro'); return e ? e.textContent.trim() : null; }"); shot(pg, 'ecran8-%s-%s-%s' % (dev.replace(' ', ''), lang, me))
                        check(tag + ' : écran 8 : bouton « %s », aucun mot d’essai' % GET[lang], go == GET[lang] and not bad(lang, s), (go, bad(lang, s)))
                        # « Get Pro »: the payment opens at once, without screen 13 (« How your free week works »)
                        pg.click('.sc-exp .sc-gopro'); pg.wait_for_timeout(1500)
                        rc = pg.evaluate("() => !!document.querySelector('.sc-rc') && !!document.querySelector('.sc-rc').offsetParent")
                        co = ev(pg, 'window.__co')
                        if me == 'out': check(tag + ' : écran 8 → connexion d’abord (pas d’écran 13)', not rc, rc)
                        else: check(tag + ' : écran 8 → paiement Pro direct, sans essai ni écran 13', not rc and co and co[0] == 'pro' and not (co[2] or {}).get('trial') and (co[2] or {}).get('kind') != 'trial', (rc, co))
                    else: check(tag + ' : écran 8 présent', False, 'StalakSprint.exportAsk absent')
                    if errs: check(tag + ' : aucune erreur dans la page', False, errs)
                    ctx.close()
        # a trial started before the 10/12, still running: its line stays (« Essai Pro : encore … »)
        ctx, pg, errs = page(b, PW, base, 'fr', 'ordinateur', 'trial')
        ev(pg, "acctOpen('account')"); pg.wait_for_timeout(900); s = seen(pg)
        check('essai en cours (commencé avant le 10/12) : sa ligne reste dans le compte', 'Essai Pro' in s, s[:300])
        ctx.close()
    n = sum(results); print('%d/%d réussis' % (n, len(results))); sys.exit(0 if n == len(results) else 1)
run()
