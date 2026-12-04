"""Test of the Pro paywall « façon Duolingo » on a phone (owner, 4/12/2026; src/mobile4.js, demo validated the same day):
2 yearly offers (Creator Plus on top, Pro below, pre-selected, « Most popular »), one button « Start my free week », the legal
line of the chosen offer just above it, « View all plans » (a sheet with the yearly and the monthly offers), nothing about a
trial for an account that already had one, « Get Creator Plus » until the server opens the trial on that offer, a pack opens
on Creator Plus, the decorative top unchanged, no edge cut. Python Playwright.

    python3 /abs/path/tests/ui/paywall_duo_ui.py <built public/ folder>"""
import datetime, functools, http.server, json, os, shutil, sys, tempfile, threading
os.environ.setdefault('PLAYWRIGHT_BROWSERS_PATH', '/opt/pw-browsers')
from playwright.sync_api import sync_playwright

PUBLIC = os.path.abspath(sys.argv[1])
HERE = os.path.dirname(os.path.abspath(__file__))
results = []
PLANS = {'pro': {'month': {'amount': '7.99', 'currency': 'USD'}, 'year': {'amount': '49.99', 'currency': 'USD'}}, 'creator': {'month': {'amount': '14.99', 'currency': 'USD'}, 'year': {'amount': '99.99', 'currency': 'USD'}}}
PRICES = {'pro': {'month': 'pri_pm', 'year': 'pri_py'}, 'creator': {'month': 'pri_cm', 'year': 'pri_cy'}, 'month': 'pri_pm', 'year': 'pri_py'}
INIT = ('window.__stalakM2on = 1; window.__stalakM3on = 1; window.__stalakM4on = 1; window.__stalakM5on = 1; try { '
        'localStorage.setItem("stalak:tuto", "1"); localStorage.setItem("stalak:onbdone", "1"); localStorage.setItem("stalak:hadAcct", "1"); } catch(e){}')
T = {'en': {'most': 'Most popular', 'go': 'Start my free week', 'all': 'View all plans', 'allT': 'All plans', 'getPro': 'Get Pro', 'getCr': 'Get Creator Plus',
            'cy': ['$8.33/mo', '12 mo • $99.99'], 'py': ['$4.17/mo', '12 mo • $49.99'], 'cm': '$14.99/mo', 'pm': '$7.99/mo',
            'legalY': 'Card required. Then %s/year plus tax on %s, unless you cancel before. Cancel anytime online. One trial per person.',
            'legalM': 'Card required. Then %s/month plus tax on %s, unless you cancel before. Cancel anytime online. One trial per person.',
            'paidY': '%s a year. Cancel anytime online.', 'P49': '$49.99', 'C99': '$99.99', 'P7': '$7.99', 'title': 'Make your song take off'},
     'fr': {'most': 'Le plus choisi', 'go': 'Commencer ma semaine gratuite', 'all': 'Voir toutes les formules', 'allT': 'Toutes les formules', 'getPro': 'Prendre Pro', 'getCr': 'Prendre Creator Plus',
            'cy': ['8,33 $/mois', '12 mois • 99,99 $'], 'py': ['4,17 $/mois', '12 mois • 49,99 $'], 'cm': '14,99 $/mois', 'pm': '7,99 $/mois',
            'legalY': 'Carte bancaire demandée. Ensuite %s/an TTC le %s, sauf si tu annules avant. Annulable à tout moment en ligne. Un seul essai par personne.',
            'legalM': 'Carte bancaire demandée. Ensuite %s/mois TTC le %s, sauf si tu annules avant. Annulable à tout moment en ligne. Un seul essai par personne.',
            'paidY': '%s par an. Annulable à tout moment en ligne.', 'P49': '49,99 $', 'C99': '99,99 $', 'P7': '7,99 $', 'title': 'Fais décoller ton son'}}


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass


def check(name, ok, info=''):
    results.append(bool(ok))
    print(('PASS ' if ok else 'FAIL ') + name + (('  — ' + str(info)) if info and not ok else ''), flush=True)


def ev(pg, c): return pg.evaluate('s => __ev(s)', c)
def txt(pg, s): return (pg.locator(s).first.text_content() or '').strip()
def norm(s): return s.replace(' ', ' ')


def open_page(b, PW, base, lang, dev='iPhone 12', trial=None, eligible=True):
    ctx = b.new_context(**PW.devices[dev], locale='fr-FR' if lang == 'fr' else 'en-US'); ctx.add_init_script(INIT)
    cfg = {'paddle': {'environment': 'sandbox', 'clientToken': 'test_x', 'prices': PRICES}, 'plans': PLANS, 'trial': trial if trial is not None else {'days': 7, 'plans': ['pro']}}
    me = {'user': {'id': 'u_free', 'email': 'a@example.com', 'displayName': 'sayso'}, 'entitlements': {'plan': 'free', 'features': [], 'limits': {}, 'trialEligible': eligible}}

    def api(r):
        path = r.request.url.split('?')[0]
        j = lambda o: r.fulfill(status=200, content_type='application/json', body=json.dumps(o))
        if path.endswith('/api/me'): return j(me)
        if path.endswith('/api/config'): return j(cfg)
        return r.fulfill(status=204, body='')
    ctx.route('**/api/**', api)
    pg = ctx.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    pg.goto(base + ('fr/' if lang == 'fr' else ''), wait_until='load', timeout=120000)
    pg.wait_for_function('() => typeof window.__ev === "function" && window.StalakM && __ev("!!(ACCT && ACCT.state.user)")', timeout=60000, polling=200)
    pg.wait_for_timeout(1000)
    ev(pg, "window.__co = null, ACCT.checkout = async (p, i, o) => { window.__co = [p, i, !!(o && o.trial)]; }, apRun = f => f(), 0")
    return ctx, pg, errs


def day(pg, lang):
    return norm(pg.evaluate("l => new Date(Date.now() + 7 * 864e5).toLocaleDateString(l, { month: 'short', day: 'numeric' })", 'fr-FR' if lang == 'fr' else 'en-US'))


# nothing cut: every piece is whole inside the screen's width, and inside the sheet for the sheet's pieces
WHOLE = """(sel) => { const W = document.documentElement.clientWidth, bad = [];
  document.querySelectorAll(sel).forEach(e => { if (!e.getClientRects().length) return; const r = e.getBoundingClientRect(); if (r.left < -0.5 || r.right > W + 0.5 || (!e.classList.contains('m4-go') && e.scrollWidth > e.clientWidth + 1)) bad.push([e.className, Math.round(r.left), Math.round(r.right), e.scrollWidth, e.clientWidth]); });
  return bad; }"""
APART = """() => { const r = s => document.querySelector(s).getBoundingClientRect(); const tag = r('.m4-pw .m4-tag'), cr = r('.m4-pw .m4-opt[data-plan=creator]'), nm = r('.m4-pw .m4-opt[data-plan=pro] b'), lg = r('.m4-pw .m4-terms'), pro = r('.m4-pw .m4-opt[data-plan=pro]'), go = r('.m4-go'), all = r('.m4-all');
  return [tag.top >= cr.bottom + 4 + 2, nm.top >= tag.bottom + 1, lg.top >= pro.bottom + 4 + 2, go.top >= lg.bottom + 4, all.top >= go.bottom + 6]; }"""


def run_lang(b, PW, base, lang, dev):
    t = T[lang]; tag = '%s %s' % (dev, lang)
    ctx, pg, errs = open_page(b, PW, base, lang, dev)
    ev(pg, "acctOpen('nowm', { plan: 'pro' })"); pg.wait_for_timeout(3000)
    top = pg.evaluate("() => [getComputedStyle(document.querySelector('.m4-bg')).backgroundImage.includes('scene-salle.webp'), document.querySelector('.m4-star').getAttribute('src'), document.querySelector('.m4-pt').textContent, document.querySelectorAll('.m4-beam').length, document.querySelectorAll('.m4-rv li').length]")
    check(tag + ' : le haut décoratif ne change pas (salle, mascotte, faisceaux, titre, avis)', top[0] and top[1] == '/emoji/star.webp' and top[2] == t['title'] and top[3] == 2 and top[4] >= 1, top)
    pg.add_style_tag(content='.m4-go{animation:none !important}')   # the button's gentle pulse, stopped to measure
    opts = pg.evaluate("() => [...document.querySelectorAll('.m4-pw .m4-opt')].map(b => [b.dataset.plan, b.dataset.int, b.getAttribute('aria-checked'), b.querySelector('b').textContent, b.querySelector('strong').childNodes[0].textContent, b.querySelector('strong small').textContent])")
    opts = [[norm(x) for x in o] for o in opts]
    check(tag + ' : Creator Plus en haut « %s », « %s »' % tuple(t['cy']), opts[0] == ['creator', 'year', 'false', 'Creator Plus'] + t['cy'], opts[0])
    check(tag + ' : Pro en dessous, déjà choisi « %s », « %s »' % tuple(t['py']), opts[1] == ['pro', 'year', 'true', 'Pro'] + t['py'], opts[1])
    check(tag + ' : l’étiquette « %s » sur Pro' % t['most'], txt(pg, '.m4-pw .m4-opt[data-plan="pro"] .m4-tag') == t['most'] and pg.locator('.m4-pw .m4-opt[data-plan="creator"] .m4-tag').count() == 0)
    d = day(pg, lang); legal = t['legalY'] % (t['P49'], d)
    check(tag + ' : un seul gros bouton « %s »' % t['go'], txt(pg, '.m4-go') == t['go'] and pg.locator('#apPro .m4-cta:visible').count() == 1)
    check(tag + ' : la ligne légale de Pro juste au-dessus du bouton, montant et date exacts', norm(txt(pg, '.m4-pw .m4-terms')) == legal
          and pg.evaluate("() => document.querySelector('.m4-go').previousElementSibling.classList.contains('m4-terms')"), norm(txt(pg, '.m4-pw .m4-terms')))
    check(tag + ' : rien de coupé sur les côtés (cartes, étiquette, prix, ligne légale, bouton, lien)', pg.evaluate(WHOLE, '.m4-pw .m4-opt, .m4-pw .m4-opt b, .m4-pw .m4-opt span small, .m4-pw .m4-opt strong, .m4-pw .m4-tag, .m4-pw .m4-terms, .m4-go, .m4-all, .m4-pt') == []
          and pg.evaluate('() => document.documentElement.scrollWidth <= document.documentElement.clientWidth'), pg.evaluate(WHOLE, '.m4-pw .m4-opt, .m4-pw .m4-opt b, .m4-pw .m4-opt span small, .m4-pw .m4-opt strong, .m4-pw .m4-tag, .m4-pw .m4-terms, .m4-go, .m4-all, .m4-pt'))
    ap = pg.evaluate(APART)
    check(tag + ' : les éléments ne se touchent pas (étiquette, cartes, ligne légale, bouton, lien)', all(ap), ap)
    low = pg.locator('.m4-pw').inner_text().lower()
    check(tag + ' : ni faux compte à rebours ni prix barré', pg.locator('.m4-pw s, .m4-pw del, .m4-sh s').count() == 0 and not any(w in low for w in ('expire', 'plus que', 'left:', 'timer', 'only today')))
    pg.locator('.m4-go').click(force=True); pg.wait_for_timeout(400)
    check(tag + ' : le bouton lance l’essai de Pro à l’année', pg.evaluate('() => window.__co') == ['pro', 'year', True], pg.evaluate('() => window.__co'))
    # Creator Plus chosen: until the server opens its yearly trial, the button names the plan and nothing speaks of a trial
    pg.locator('.m4-pw .m4-opt[data-plan="creator"]').click(); pg.wait_for_timeout(400)
    check(tag + ' : Creator Plus choisi, essai pas encore ouvert : « %s », le prix à l’année, rien sur un essai' % t['getCr'],
          txt(pg, '.m4-go') == t['getCr'] and norm(txt(pg, '.m4-pw .m4-terms')) == t['paidY'] % t['C99'] and pg.get_attribute('.m4-pw .m4-opt[data-plan="creator"]', 'aria-checked') == 'true')
    ev(pg, 'window.__co = null'); pg.locator('.m4-go').click(force=True); pg.wait_for_timeout(400)
    check(tag + ' : ce bouton achète Creator Plus à l’année, sans essai', pg.evaluate('() => window.__co') == ['creator', 'year', False], pg.evaluate('() => window.__co'))
    pg.locator('.m4-pw .m4-opt[data-plan="pro"]').click(); pg.wait_for_timeout(300)
    # « View all plans »: the sheet
    pg.evaluate("() => document.querySelector('.m4-all').scrollIntoView({ block: 'center' })")
    check(tag + ' : le lien « %s »' % t['all'], txt(pg, '.m4-all') == t['all'])
    pg.locator('.m4-all').click(); pg.wait_for_timeout(700)
    rows = pg.evaluate("() => [...document.querySelectorAll('.m4-sh .m4-opt')].map(b => [b.dataset.plan, b.dataset.int, b.getAttribute('aria-checked'), b.querySelector('strong').childNodes[0].textContent])")
    rows = [[norm(x) for x in r] for r in rows]
    check(tag + ' : la feuille « %s » : 2 offres à l’année, 2 au mois (%s, %s), Pro à l’année choisi' % (t['allT'], t['cm'], t['pm']), txt(pg, '.m4-sh h3') == t['allT']
          and rows == [['creator', 'year', 'false', t['cy'][0]], ['pro', 'year', 'true', t['py'][0]], ['creator', 'month', 'false', t['cm']], ['pro', 'month', 'false', t['pm']]], rows)
    inside = pg.evaluate("() => { const s = document.querySelector('.m4-sh').getBoundingClientRect(); return s.bottom <= innerHeight + 1 && s.top >= 0 && [...document.querySelectorAll('.m4-sh > *')].every(e => { const r = e.getBoundingClientRect(); return r.left >= s.left && r.right <= s.right + 0.5; }); }")
    check(tag + ' : la feuille tient dans l’écran, rien de coupé', inside and pg.evaluate(WHOLE, '.m4-sh .m4-opt, .m4-sh .m4-opt strong, .m4-sh .m4-terms, .m4-sgo, .m4-sh h3') == [])
    pg.locator('.m4-sh .m4-opt[data-plan="pro"][data-int="month"]').click(); pg.wait_for_timeout(300)
    check(tag + ' : Pro au mois : sa ligne légale (%s/mois, la date) et « %s »' % (t['P7'], t['go']), norm(txt(pg, '.m4-sh .m4-terms')) == t['legalM'] % (t['P7'], d) and txt(pg, '.m4-sgo') == t['go'], norm(txt(pg, '.m4-sh .m4-terms')))
    ev(pg, 'window.__co = null'); pg.locator('.m4-sgo').click(); pg.wait_for_timeout(600)
    check(tag + ' : le bouton de la feuille lance l’essai de Pro au mois, la feuille se ferme', pg.evaluate('() => window.__co') == ['pro', 'month', True] and 'm4sh' not in pg.evaluate('() => document.documentElement.className'), pg.evaluate('() => window.__co'))
    pg.locator('.m4-all').click(); pg.wait_for_timeout(600); pg.locator('.m4-dim').click(position={'x': 20, 'y': 20}); pg.wait_for_timeout(500)
    check(tag + ' : toucher à côté ferme la feuille', 'm4sh' not in pg.evaluate('() => document.documentElement.className'))
    # a pack opens on Creator Plus; the logo / a filter / the menu on Pro
    ev(pg, 'apHide()'); pg.wait_for_timeout(500); ev(pg, "acctOpen('pack10', { plan: 'creator' })"); pg.wait_for_timeout(1800)
    check(tag + ' : ouvert pour un pack : Creator Plus est choisi', pg.get_attribute('.m4-pw .m4-opt[data-plan="creator"]', 'aria-checked') == 'true' and txt(pg, '.m4-go') == t['getCr'])
    ev(pg, 'apHide()'); pg.wait_for_timeout(500); ev(pg, "acctOpen('fx', { plan: 'pro' })"); pg.wait_for_timeout(1800)
    check(tag + ' : rouvert pour un filtre : Pro est choisi', pg.get_attribute('.m4-pw .m4-opt[data-plan="pro"]', 'aria-checked') == 'true' and txt(pg, '.m4-go') == t['go'])
    check(tag + ' : aucune erreur', not errs, errs)
    ctx.close()


def run_more(b, PW, base):
    # the server opens the trial on yearly Creator Plus (config.trial.offers): the same button, its own legal line
    ctx, pg, errs = open_page(b, PW, base, 'en', trial={'days': 7, 'plans': ['pro', 'creator'], 'offers': ['pro:year', 'pro:month', 'creator:year']})
    ev(pg, "acctOpen('nowm', { plan: 'pro' })"); pg.wait_for_timeout(2500)
    pg.locator('.m4-pw .m4-opt[data-plan="creator"]').click(); pg.wait_for_timeout(400)
    d = day(pg, 'en')
    check('essai ouvert sur Creator Plus à l’année : « Start my free week » vaut pour les 2 offres, la ligne légale suit ($99.99, la date)',
          txt(pg, '.m4-go') == 'Start my free week' and txt(pg, '.m4-pw .m4-terms') == T['en']['legalY'] % ('$99.99', d), txt(pg, '.m4-pw .m4-terms'))
    pg.locator('.m4-go').click(force=True); pg.wait_for_timeout(400)
    check('… et le bouton lance l’essai de Creator Plus à l’année', pg.evaluate('() => window.__co') == ['creator', 'year', True], pg.evaluate('() => window.__co'))
    pg.evaluate("() => document.querySelector('.m4-all').scrollIntoView({ block: 'center' })"); pg.locator('.m4-all').click(); pg.wait_for_timeout(600)
    pg.locator('.m4-sh .m4-opt[data-plan="creator"][data-int="month"]').click(); pg.wait_for_timeout(300)
    check('une offre sans essai dans la feuille (Creator Plus au mois ici) : « Get Creator Plus », son prix, rien sur un essai', txt(pg, '.m4-sgo') == 'Get Creator Plus' and txt(pg, '.m4-sh .m4-terms') == '$14.99 a month. Cancel anytime online.', txt(pg, '.m4-sh .m4-terms'))
    check('aucune erreur (essai Creator Plus)', not errs, errs); ctx.close()
    # an account that already had a trial: nothing about a trial anywhere
    ctx, pg, errs = open_page(b, PW, base, 'en', eligible=False)
    ev(pg, "acctOpen('nowm', { plan: 'pro' })"); pg.wait_for_timeout(2500)
    low = pg.locator('.m4-pw').inner_text().lower()
    check('compte qui a déjà eu un essai : « Get Pro », « $49.99 a year. Cancel anytime online. », aucun mot sur un essai',
          txt(pg, '.m4-go') == 'Get Pro' and txt(pg, '.m4-pw .m4-terms') == '$49.99 a year. Cancel anytime online.' and 'trial' not in low and 'card required' not in low and 'free week' not in low, low[-200:])
    pg.locator('.m4-go').click(force=True); pg.wait_for_timeout(400)
    check('… et le bouton achète Pro à l’année sans essai', pg.evaluate('() => window.__co') == ['pro', 'year', False], pg.evaluate('() => window.__co'))
    pg.evaluate("() => document.querySelector('.m4-all').scrollIntoView({ block: 'center' })"); pg.locator('.m4-all').click(); pg.wait_for_timeout(600)
    check('… ni dans la feuille', 'trial' not in pg.locator('.m4-sh').inner_text().lower() and txt(pg, '.m4-sgo') == 'Get Pro')
    check('aucune erreur (déjà eu un essai)', not errs, errs); ctx.close()
    # a computer: nothing of this
    ctx = b.new_context(viewport={'width': 1280, 'height': 900}, locale='en-US'); ctx.add_init_script(INIT)
    ctx.route('**/api/**', lambda r: r.fulfill(status=204, body='')); pg = ctx.new_page(); pg.goto(base, wait_until='load', timeout=120000); pg.wait_for_timeout(2500)
    check('ordinateur : pas de paywall téléphone ni de feuille', pg.locator('.m4-pw, .m4-sh').count() == 0); ctx.close()


def main():
    tmp = tempfile.mkdtemp(prefix='stalak-pd-')
    site = os.path.join(tmp, 'site'); shutil.copytree(PUBLIC, site)
    sys.path.insert(0, HERE)
    from _probe import add_probe; add_probe(site)
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=site))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    base = 'http://127.0.0.1:%d/' % srv.server_address[1]
    with sync_playwright() as p:
        b = p.chromium.launch()
        for lang, dev in (('en', 'iPhone 12'), ('fr', 'iPhone 12'), ('en', 'iPhone SE'), ('fr', 'iPhone SE')):
            try: run_lang(b, p, base, lang, dev)
            except Exception as e: check('déroulé %s %s' % (dev, lang), False, str(e)[:500])
        try: run_more(b, p, base)
        except Exception as e: check('déroulé (autres cas)', False, str(e)[:500])
        b.close()
    srv.shutdown(); shutil.rmtree(tmp, ignore_errors=True)
    print('%d/%d réussis' % (sum(results), len(results)))
    sys.exit(0 if all(results) else 1)


main()
