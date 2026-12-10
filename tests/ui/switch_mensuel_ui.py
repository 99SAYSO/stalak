"""Test of the Monthly / Yearly switch of the phone's paywall (screen 12, src/mobile4.js .m4-pw), the owner's option C of 10/12/2026
(docs/handoff/chef-switch-mensuel.md, mock-ups chef-switch-mensuel-annuel.png / -mois.png). Only the switch is added: centred
between the reviews' dots and the Creator Plus card, it opens on Yearly; on Monthly the cards, the line under them, the recap and
the purchase are by the month; counters pw_int_month / pw_int_year; a partner code (monthly only) hides it.

    python3 tests/ui/switch_mensuel_ui.py public/   (SW_SHOTS=dir for pictures)"""
import datetime, functools, http.server, json, os, re, shutil, subprocess, sys, tempfile, threading
os.environ.setdefault('PLAYWRIGHT_BROWSERS_PATH', '/opt/pw-browsers')
from playwright.sync_api import sync_playwright
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _probe import add_probe

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
PUBLIC = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, 'public'))
SHOTS = os.environ.get('SW_SHOTS')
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
    site = os.path.join(tempfile.mkdtemp(prefix='sw-'), 'site'); shutil.copytree(PUBLIC, site); add_probe(site)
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
    sent = []
    def api2(r):
        u = r.request.url.split('?')[0]
        if u.endswith('/api/event'):
            try: sent.append(json.loads(r.request.post_data or '{}').get('name'))
            except Exception: pass
        return api(r)
    ctx.unroute('**/api/**'); ctx.route('**/api/**', api2)
    pg = ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    pg.goto(base + ('' if lang == 'en' else 'fr/'), wait_until='load'); pg.wait_for_function('window.__ev && window.MP4Box', timeout=60000)
    pg.wait_for_function('() => __ev("!!plCfg && (ACCT.state.user !== null || %s)")' % ('true' if me == 'out' else 'false'), timeout=20000)
    pg.wait_for_timeout(800)
    ev(pg, "ACCT.checkout = (p, i, o) => { window.__co = [p, i, o || null]; return new Promise(() => {}); }")
    pg.__sent = sent
    return ctx, pg, errs
def seen(pg):   # the text a person can see right now (open screens and windows), spaces made plain
    return pg.evaluate('''() => { const out = []; const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      while (w.nextNode()){ const n = w.currentNode, e = n.parentElement; if (!e || !n.textContent.trim()) continue;
        const r = e.getBoundingClientRect(), s = getComputedStyle(e); if (!r.width || !r.height || s.visibility === 'hidden' || +s.opacity === 0 || !e.offsetParent && s.position !== 'fixed') continue;
        if (r.bottom < 0 || r.top > innerHeight * 3) continue; out.push(n.textContent); }
      return out.join(' | ').replace(/[\\u00a0\\u202f]/g, ' '); }''')
def shot(pg, n):
    if SHOTS: os.makedirs(SHOTS, exist_ok=True); pg.screenshot(path=os.path.join(SHOTS, n + '.png'))

def T(pg, sel):
    return pg.evaluate("s => { const e = document.querySelector(s); return e ? e.textContent.replace(/[\\u00a0\\u202f]/g, ' ').replace(/\\s+/g, ' ').trim() : null; }", sel)
def state(pg):
    return pg.evaluate("""() => { const q = s => document.querySelector('.m4-pw ' + s), tx = e => e ? e.textContent.replace(/[\\u00a0\\u202f]/g, ' ').replace(/\\s+/g, ' ').trim() : null;
      return { y: q('.m4-sw [data-int="year"]').getAttribute('aria-checked'), m: q('.m4-sw [data-int="month"]').getAttribute('aria-checked'),
        cr: tx(q('.m4-opt[data-plan="creator"] strong')), pro: tx(q('.m4-opt[data-plan="pro"] strong')), terms: tx(q('.m4-terms')), rc: q('.m4-rc').hidden || !q('.m4-rc').offsetParent ? 'hidden' : tx(q('.m4-rc')), go: tx(q('.m4-go')) }; }""")
def ns(x): return (x or '').replace(' ', '')
W = {'en': {'y': 'Yearly', 'm': 'Monthly', 'off': '-48%', 'crY': '$8.33/mo', 'proY': '$4.17/mo', 'y12': '12 mo • $49.99', 'crM': '$14.99/mo', 'proM': '$7.99/mo', 'bill': 'billed monthly',
           'paidY': '$49.99 a year. Cancel anytime online.', 'paidM': '$7.99 a month. Cancel anytime online.', 'rcY': 'Today, then every year $49.99', 'rcM': 'Today, then every month $7.99', 'crPaidM': '$14.99 a month.'},
     'fr': {'y': 'Annuel', 'm': 'Mensuel', 'off': '−48 %', 'crY': '8,33 $/mois', 'proY': '4,17 $/mois', 'y12': '12 mois • 49,99 $', 'crM': '14,99 $/mois', 'proM': '7,99 $/mois', 'bill': 'facturé au mois',
           'paidY': '49,99 $ par an. Annulable à tout moment en ligne.', 'paidM': '7,99 $ par mois. Annulable à tout moment en ligne.', 'rcY': 'Aujourd’hui, puis chaque année 49,99 $', 'rcM': 'Aujourd’hui, puis chaque mois 7,99 $', 'crPaidM': '14,99 $ par mois.'}}
def run():
    with sync_playwright() as PW:
        b = PW.chromium.launch(); base = serve()
        for lang in ('en', 'fr'):
            for dev in ('iPhone 12', 'iPhone SE'):
                w = W[lang]; tag = '%s %s' % (dev, lang)
                ctx, pg, errs = page(b, PW, base, lang, dev, 'in')
                ev(pg, "ACCT.checkout = (p, i, o) => { window.__co = [p, i, o || null]; return Promise.resolve(); }")
                ev(pg, "acctOpen('nowm', { plan: 'pro' })"); pg.wait_for_timeout(1200)
                ok = pg.evaluate("() => !!document.querySelector('.m4-pw .m4-sw') && document.documentElement.classList.contains('m4pw')")
                check(tag + ' : le paywall du téléphone a le bouton Mensuel / Annuel', ok)
                if not ok: ctx.close(); continue
                geo = pg.evaluate("""() => { const r = e => document.querySelector('.m4-pw ' + e).getBoundingClientRect(), s = r('.m4-sw'), d = r('.m4-dots'), c = r('.m4-opt[data-plan="creator"]');
                  return { cx: (s.left + s.right) / 2, vw: innerWidth, top: s.top, bottom: s.bottom, dots: d.bottom, card: c.top, w: s.width, h: s.height }; }""")
                check(tag + ' : centré, entre les points des avis et la carte Creator Plus, sans rien toucher', abs(geo['cx'] - geo['vw'] / 2) <= 2 and geo['top'] >= geo['dots'] + 2 and geo['bottom'] <= geo['card'] - 2 and geo['w'] <= geo['vw'] - 32, geo)
                st = state(pg); shot(pg, 'pw-annuel-%s-%s' % (dev.replace(' ', ''), lang))
                check(tag + ' : s’ouvre sur « %s » (%s), « %s » à côté' % (w['y'], w['off'], w['m']), st['y'] == 'true' and st['m'] == 'false' and T(pg, '.m4-sw [data-int="year"]') == w['y'] + ' ' + w['off'] and T(pg, '.m4-sw [data-int="month"]') == w['m'], (st, T(pg, '.m4-sw')))
                check(tag + ' : en Annuel, tout comme avant (prix au mois de l’année, ligne), pas de récap sous le bouton (10/12, propriétaire)', ns(st['cr']).startswith(ns(w['crY'])) and ns(st['pro']) == ns(w['proY'] + w['y12']) and st['terms'] == w['paidY'] and st['rc'] == 'hidden', st)
                pg.click('.m4-pw .m4-sw [data-int="month"]'); pg.wait_for_timeout(500); st = state(pg); shot(pg, 'pw-mensuel-%s-%s' % (dev.replace(' ', ''), lang))
                check(tag + ' : en Mensuel, les deux cartes au mois et « %s »' % w['bill'], st['m'] == 'true' and st['y'] == 'false' and ns(st['cr']) == ns(w['crM'] + w['bill']) and ns(st['pro']) == ns(w['proM'] + w['bill']), st)
                check(tag + ' : en Mensuel, la ligne au mois, pas de récap sous le bouton', st['terms'] == w['paidM'] and st['rc'] == 'hidden', st)
                pg.click('.m4-pw .m4-go', force=True); pg.wait_for_timeout(600)
                check(tag + ' : « Get Pro » achète Pro au mois', (ev(pg, 'window.__co') or [None, None])[:2] == ['pro', 'month'], ev(pg, 'window.__co'))
                ev(pg, 'window.__co = null'); pg.click('.m4-pw .m4-opt[data-plan="creator"]'); pg.wait_for_timeout(400); st = state(pg)
                check(tag + ' : Creator Plus en Mensuel : ligne au mois, pas de récap', st['m'] == 'true' and w['crPaidM'] in st['terms'] and st['rc'] == 'hidden', st)
                pg.click('.m4-pw .m4-go', force=True); pg.wait_for_timeout(600)
                check(tag + ' : Creator Plus acheté au mois', (ev(pg, 'window.__co') or [None, None])[:2] == ['creator', 'month'], ev(pg, 'window.__co'))
                # the keyboard: arrows move the choice; back on Yearly, everything as before
                pg.focus('.m4-pw .m4-sw [data-int="month"]'); pg.keyboard.press('ArrowRight'); pg.wait_for_timeout(400); st = state(pg)
                foc = pg.evaluate("() => document.activeElement && document.activeElement.dataset.int")
                check(tag + ' : au clavier (flèche), retour sur Annuel, focus suivi', st['y'] == 'true' and foc == 'year' and ns(st['cr']).startswith(ns(w['crY'])), (st, foc))
                ev(pg, 'window.__co = null'); pg.click('.m4-pw .m4-opt[data-plan="pro"]'); pg.click('.m4-pw .m4-go', force=True); pg.wait_for_timeout(600)
                check(tag + ' : en Annuel, « Get Pro » achète à l’année', (ev(pg, 'window.__co') or [None, None])[:2] == ['pro', 'year'], ev(pg, 'window.__co'))
                pg.wait_for_timeout(800); sent = pg.__sent
                check(tag + ' : compteurs pw_int_month et pw_int_year envoyés', 'pw_int_month' in sent and 'pw_int_year' in sent, sent)
                roles = pg.evaluate("() => [document.querySelector('.m4-sw').getAttribute('role'), [...document.querySelectorAll('.m4-sw [data-int]')].map(b => b.getAttribute('role') + ':' + b.tabIndex)]")
                check(tag + ' : radiogroup, deux radios, un seul dans l’ordre du Tab', roles[0] == 'radiogroup' and sorted(roles[1]) == ['radio:-1', 'radio:0'], roles)
                # closed on Monthly, opened again: Yearly
                pg.click('.m4-pw .m4-sw [data-int="month"]'); pg.wait_for_timeout(300)
                pg.click('.m4-pw .m4-x'); pg.wait_for_timeout(700); ev(pg, "acctOpen('nowm', { plan: 'pro' })"); pg.wait_for_timeout(1000)
                check(tag + ' : rouvert, il revient sur Annuel', state(pg)['y'] == 'true', state(pg))
                # a partner code (monthly only): its own line as before, the switch hidden
                ev(pg, "(() => { plPart = { code: 'COA', name: 'Coa', pct: 35 }; plCodeUse(true); plCodeUi(); document.dispatchEvent(new Event('stalak:plans')); })()"); pg.wait_for_timeout(600)
                hid = pg.evaluate("() => document.querySelector('.m4-pw .m4-sw').hidden"); st = state(pg)
                check(tag + ' : code partenaire : bouton caché, la ligne du code comme avant', hid and 'COA' in st['terms'], (hid, st))
                if errs: check(tag + ' : aucune erreur dans la page', False, errs)
                ctx.close()
    n = sum(results); print('%d/%d réussis' % (n, len(results))); sys.exit(0 if n == len(results) else 1)
run()
