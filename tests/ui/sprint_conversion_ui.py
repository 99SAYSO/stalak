"""Test of the « Sprint conversion » (lots 1 to 4) (7/12/2026, docs/handoff/chef-sprint-conversion.md; src/sprint.js, src/mobile4.js, src/app.js).
Lot 1: screen 8 « Export your snippet » (before every free export: a real free button, or Pro), screen 13 « How your free week
works » (before Paddle, the date and the amount of the offer chosen), screen 12 (the paywall: the small recap under the offers,
« Keep the free version »). Phone (390 px) and computer (1280 px), EN and FR: the words, the figures, nothing cut, no sideways
scroll, the buttons do what they say. Python Playwright.

    python3 /abs/path/tests/ui/sprint_conversion_ui.py <built public/ folder> [folder for the pictures]"""
import functools, http.server, json, os, shutil, sys, tempfile, threading
os.environ.setdefault('PLAYWRIGHT_BROWSERS_PATH', '/opt/pw-browsers')
from playwright.sync_api import sync_playwright

PUBLIC = os.path.abspath(sys.argv[1])
SHOTS = os.path.abspath(sys.argv[2]) if len(sys.argv) > 2 else None
results = []
PLANS = {'pro': {'month': {'amount': '7.99', 'currency': 'USD'}, 'year': {'amount': '49.99', 'currency': 'USD'}}, 'creator': {'month': {'amount': '14.99', 'currency': 'USD'}, 'year': {'amount': '99.99', 'currency': 'USD'}}}
PRICES = {'pro': {'month': 'pri_pm', 'year': 'pri_py'}, 'creator': {'month': 'pri_cm', 'year': 'pri_cy'}, 'month': 'pri_pm', 'year': 'pri_py'}
INIT = ('window.__stalakM2on = 1; window.__stalakM3on = 1; window.__stalakM4on = 1; window.__stalakM5on = 1; window.__stalakSCon = 1; try { '
        'localStorage.setItem("stalak:tuto", "1"); localStorage.setItem("stalak:onbdone", "1"); localStorage.setItem("stalak:hadAcct", "1"); } catch(e){}')
T = {'en': {'expT': 'Export your snippet', 'free': 'Free', 'z': '$0', 'ckF': ['Unlimited exports', 'With Stalak watermark'], 'goFree': 'Export for free',
            'most': 'Most popular', 'pm': '$7.99/mo', 'ckP': ['No watermark', 'Unlimited exports', 'Unlock all filters', 'Make a real music video (Clip mode)'], 'week': 'Start my free week', 'getPro': 'Get Pro',
            'fine': '7 days free then $7.99/month. Auto-renews until canceled.', 'fine1': '7 days free, then $7.99/month from %s. Auto-renews until canceled.', 'legalM': 'Then $7.99/month from %s unless you cancel. Cancel anytime.',
            'legalY': 'Then $49.99/year from %s unless you cancel. Cancel anytime.', 'paidM': '$7.99 a month. Cancel anytime online.', 'all': 'See all plans',
            'rcT': 'How your free week works', 'rowsM': ['Today: $0.00', 'Before %s: a reminder email', '%s: $7.99 for 1 month', 'Card needed, not charged today', 'Cancel in 2 taps'],
            'rowsY': ['Today: $0.00', 'Before %s: a reminder email', '%s: $49.99 for 1 year', 'Card needed, not charged today', 'Cancel in 2 taps'],
            'rcGo': 'Continue to payment', 'rcBack': 'Back to my video', 'pwRc': [['Today', '$0.00'], ['%s, then every year', '$49.99']], 'keep': 'Keep the free version'},
     'fr': {'expT': 'Exporte ton snippet', 'free': 'Gratuit', 'z': '0 $', 'ckF': ['Exports illimités', 'Avec le filigrane Stalak'], 'goFree': 'Exporter gratuitement',
            'most': 'Le plus choisi', 'pm': '7,99 $/mois', 'ckP': ['Sans filigrane', 'Exports illimités', 'Tous les filtres débloqués', 'Fais un vrai clip (mode Clip)'], 'week': 'Commencer ma semaine gratuite', 'getPro': 'Prendre Pro',
            'fine': '7 jours gratuits puis 7,99 $/mois. Renouvelé automatiquement jusqu’à l’annulation.', 'fine1': '7 jours gratuits, puis 7,99 $/mois à partir du %s. Renouvelé automatiquement jusqu’à l’annulation.', 'legalM': 'Puis 7,99 $/mois dès le %s, sauf si tu annules. Annulable à tout moment.',
            'legalY': 'Puis 49,99 $/an dès le %s, sauf si tu annules. Annulable à tout moment.', 'paidM': '7,99 $ par mois. Annulable à tout moment en ligne.', 'all': 'Voir toutes les formules',
            'rcT': 'Comment marche ta semaine gratuite', 'rowsM': ['Aujourd’hui : 0,00 $', 'Avant le %s : un e-mail de rappel', 'Le %s : 7,99 $ pour 1 mois', 'Carte demandée, rien n’est débité aujourd’hui', 'Annulable en 2 gestes'],
            'rowsY': ['Aujourd’hui : 0,00 $', 'Avant le %s : un e-mail de rappel', 'Le %s : 49,99 $ pour 1 an', 'Carte demandée, rien n’est débité aujourd’hui', 'Annulable en 2 gestes'],
            'rcGo': 'Continuer vers le paiement', 'rcBack': 'Retour à ma vidéo', 'pwRc': [['Aujourd’hui', '0,00 $'], ['Le %s, puis chaque année', '49,99 $']], 'keep': 'Garder la version gratuite'}}


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass


def check(name, ok, info=''):
    results.append(bool(ok))
    print(('PASS ' if ok else 'FAIL ') + name + (('  — ' + str(info)) if info and not ok else ''), flush=True)


def ev(pg, c): return pg.evaluate('s => __ev(s)', c)
def norm(s): return (s or '').replace(' ', ' ').replace(' ', ' ').replace('‑', '-').strip()
def txt(pg, s): return norm(pg.locator(s).first.text_content())
def texts(pg, s): return [norm(x) for x in pg.locator(s).all_text_contents()]
def shot(pg, name):
    if SHOTS: os.makedirs(SHOTS, exist_ok=True); pg.screenshot(path=os.path.join(SHOTS, name + '.png'))


def open_page(b, PW, base, lang, dev, eligible=True, guide=False, signed=True):
    kw = dict(PW.devices[dev]) if dev != 'desktop' else {'viewport': {'width': 1280, 'height': 800}}
    ctx = b.new_context(**kw, locale='fr-FR' if lang == 'fr' else 'en-US'); ctx.add_init_script(('window.__stalakGuideOn = 1; ' if guide else '') + INIT)
    cfg = {'paddle': {'environment': 'sandbox', 'clientToken': 'test_x', 'prices': PRICES}, 'plans': PLANS, 'trial': {'days': 7, 'plans': ['pro'], 'offers': ['pro:month', 'pro:year', 'creator:month', 'creator:year']}}
    me = {'user': {'id': 'u_free', 'email': 'a@example.com', 'displayName': 'sayso'}, 'entitlements': {'plan': 'free', 'features': [], 'limits': {}, 'trialEligible': eligible}}
    sent = []

    def api(r):
        path = r.request.url.split('?')[0]
        j = lambda o: r.fulfill(status=200, content_type='application/json', body=json.dumps(o))
        if path.endswith('/api/me'): return j(me) if signed else r.fulfill(status=401, content_type='application/json', body='{"error":"unauthorized"}')
        if path.endswith('/api/config'): return j(cfg)
        if path.endswith('/api/event'):
            try: sent.append(json.loads(r.request.post_data or '{}').get('name'))
            except Exception: pass
        return r.fulfill(status=204, body='')
    ctx.route('**/api/**', api)
    pg = ctx.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    pg.goto(base + ('fr/' if lang == 'fr' else ''), wait_until='load', timeout=120000)
    pg.wait_for_function('() => typeof window.__ev === "function" && window.StalakM && window.StalakSprint && __ev("!!(ACCT && (ACCT.state.user || %s))")' % ('false' if signed else 'ACCT.state.ready !== false'), timeout=60000, polling=200)
    pg.wait_for_function('() => !!window.StalakSprint.exportAsk && !!window.StalakSprint.recap', timeout=30000, polling=200)
    pg.wait_for_timeout(1000)
    ev(pg, "window.__co = null, ACCT.checkout = async (p, i, o) => { window.__co = [p, i, !!(o && o.trial)]; }, apRun = f => f(), 0")
    return ctx, pg, errs, sent


def day(pg, lang):
    return norm(pg.evaluate("l => new Date(Date.now() + 7 * 864e5).toLocaleDateString(l, { month: 'short', day: 'numeric' })", 'fr-FR' if lang == 'fr' else 'en-US'))


# every piece of a screen is whole inside the page's width, its words are not cut, and the pieces do not touch
WHOLE = """(sel) => { const W = document.documentElement.clientWidth, bad = [];
  document.querySelectorAll(sel).forEach(e => { if (!e.getClientRects().length) return; const r = e.getBoundingClientRect();
    const c = e.closest('.sc-card, .m4-pb'), cr = c && c !== e ? c.getBoundingClientRect() : null;
    if (r.left < -0.5 || r.right > W + 0.5 || (!e.classList.contains('m4-go') && e.scrollWidth > e.clientWidth + 1) || (cr && (r.left < cr.left - 0.5 || r.right > cr.right + 0.5))) bad.push([e.className, Math.round(r.left), Math.round(r.right), e.scrollWidth, e.clientWidth]); });
  return bad; }"""
APART = """(sel) => { const k = [...document.querySelectorAll(sel)].filter(e => e.getClientRects().length), bad = [];
  for (let i = 1; i < k.length; i++){ const a = k[i - 1].getBoundingClientRect(), b = k[i].getBoundingClientRect(); if (b.top < a.bottom + 4) bad.push([k[i - 1].className, k[i].className, Math.round(b.top - a.bottom)]); }
  return bad; }"""
NOSIDE = '() => document.documentElement.scrollWidth <= document.documentElement.clientWidth && [...document.querySelectorAll(".sc")].every(s => s.scrollWidth <= s.clientWidth)'
FITS = '() => { const a = [...document.querySelectorAll(".sc")], s = a[a.length - 1], k = [...s.querySelectorAll(".sc-in > *")].pop().getBoundingClientRect(); return k.bottom <= innerHeight - 8 && getComputedStyle(document.querySelector("#tabBar")).display === "none"; }'


def run(b, PW, base, lang, dev):
    t = T[lang]; tag = '%s %s' % (dev, lang); phone = dev != 'desktop'
    ctx, pg, errs, sent = open_page(b, PW, base, lang, dev)
    d = day(pg, lang)
    # ---- screen 8
    pg.evaluate("() => { window.__ask = 'open'; StalakSprint.exportAsk().then(v => { window.__ask = v; }); }"); pg.wait_for_timeout(1300)
    shot(pg, 'ecran8-%s-%s' % (dev.replace(' ', ''), lang))
    check(tag + ' · 8 : le titre « %s »' % t['expT'], txt(pg, '.sc-exp .sc-h') == t['expT'])
    check(tag + ' · 8 : carte Gratuit (%s, %s, vrai bouton « %s »)' % (t['z'], ' / '.join(t['ckF']), t['goFree']),
          txt(pg, '.sc-free .sc-ch b') == t['free'] and txt(pg, '.sc-free .sc-ch strong') == t['z'] and texts(pg, '.sc-free .sc-ck li') == t['ckF']
          and txt(pg, '.sc-gofree') == t['goFree'] and pg.evaluate("() => document.querySelector('.sc-gofree').tagName === 'BUTTON' && document.querySelector('.sc-gofree').offsetHeight >= 44"),
          [txt(pg, '.sc-free .sc-ch strong'), texts(pg, '.sc-free .sc-ck li')])
    check(tag + ' · 8 : carte Pro (« %s », %s, %s, « %s »)' % (t['most'], t['pm'], ' / '.join(t['ckP']), t['week']),
          txt(pg, '.sc-pro .sc-tag') == t['most'] and txt(pg, '.sc-pro .sc-ch strong') == t['pm'] and texts(pg, '.sc-pro .sc-ck li') == t['ckP'] and txt(pg, '.sc-gopro') == t['week'],
          [txt(pg, '.sc-pro .sc-tag'), txt(pg, '.sc-pro .sc-ch strong'), texts(pg, '.sc-pro .sc-ck li'), txt(pg, '.sc-gopro')])
    check(tag + ' · 8 : sous le bouton, la phrase de l’essai et la ligne légale (montant, date)', texts(pg, '.sc-pro .sc-fine') == [t['fine1'] % d], texts(pg, '.sc-pro .sc-fine'))   # (7/12 evening) one sentence: the free days, the price, the real date
    check(tag + ' · 8 : pas de « Higher quality » (retiré le 7/12 : pas vrai aujourd’hui)', 'quality' not in pg.locator('.sc-exp').inner_text().lower() and 'qualité' not in pg.locator('.sc-exp').inner_text().lower())
    check(tag + ' · 8 : un seul bouton principal (jaune), le lien « %s »' % t['all'], pg.locator('.sc-exp .sc-btn.sc-y').count() == 1 and txt(pg, '.sc-all') == t['all'])
    check(tag + ' · 8 : la vraie mascotte (fichier du site), pas un dessin', pg.evaluate("() => { const m = document.querySelector('.sc-exp .sc-m'); return m.getAttribute('src') === '/emoji/cool.webp' && m.naturalWidth > 0; }"))
    check(tag + ' · 8 : rien de coupé, pas de défilement sur le côté', pg.evaluate(WHOLE, '.sc-exp .sc-card, .sc-exp .sc-btn, .sc-exp .sc-h, .sc-exp .sc-tag, .sc-exp .sc-ch strong, .sc-exp .sc-fine, .sc-exp .sc-ck li') == [] and pg.evaluate(NOSIDE),
          pg.evaluate(WHOLE, '.sc-exp .sc-card, .sc-exp .sc-btn, .sc-exp .sc-h, .sc-exp .sc-tag, .sc-exp .sc-ch strong, .sc-exp .sc-fine, .sc-exp .sc-ck li'))
    check(tag + ' · 8 : les blocs ne se touchent pas', pg.evaluate(APART, '.sc-exp .sc-in > .sc-card, .sc-exp .sc-in > .sc-lnk') == [], pg.evaluate(APART, '.sc-exp .sc-in > .sc-card, .sc-exp .sc-in > .sc-lnk'))
    if dev == 'iPhone 12': check(tag + ' · 8 : tout tient dans l’écran, sans défiler', pg.evaluate(FITS), pg.evaluate('() => [document.querySelector(".sc").scrollHeight, innerHeight]'))
    # Pro → screen 13, nothing paid yet
    pg.locator('.sc-gopro').click(); pg.wait_for_timeout(1200)
    shot(pg, 'ecran13-%s-%s' % (dev.replace(' ', ''), lang))
    check(tag + ' · 13 : « %s » s’ouvre avant le paiement' % t['rcT'], pg.locator('.sc-rc').count() == 1 and txt(pg, '.sc-rc .sc-h') == t['rcT'] and pg.evaluate('() => window.__co') is None)
    rows = [r % d if '%s' in r else r for r in t['rowsM']]
    check(tag + ' · 13 : les 5 lignes, date et montant de l’offre choisie (Pro au mois)', texts(pg, '.sc-rc .sc-rows li') == rows, texts(pg, '.sc-rc .sc-rows li'))
    check(tag + ' · 13 : « %s », « %s », la ligne légale' % (t['rcGo'], t['rcBack']), txt(pg, '.sc-rcgo') == t['rcGo'] and txt(pg, '.sc-rcback') == t['rcBack'] and txt(pg, '.sc-rc .sc-fine') == t['legalM'] % d)
    check(tag + ' · 13 : rien de coupé, pas de défilement sur le côté', pg.evaluate(WHOLE, '.sc-rc .sc-card, .sc-rc .sc-btn, .sc-rc .sc-h, .sc-rc .sc-rows li, .sc-rc .sc-fine') == [] and pg.evaluate(NOSIDE),
          pg.evaluate(WHOLE, '.sc-rc .sc-card, .sc-rc .sc-btn, .sc-rc .sc-h, .sc-rc .sc-rows li, .sc-rc .sc-fine'))
    check(tag + ' · 13 : les blocs ne se touchent pas', pg.evaluate(APART, '.sc-rc .sc-in > .sc-card, .sc-rc .sc-in > .sc-btn, .sc-rc .sc-in > .sc-fine, .sc-rc .sc-in > .sc-lnk') == [])
    if dev == 'iPhone 12': check(tag + ' · 13 : tout tient dans l’écran, sans défiler', pg.evaluate(FITS))
    pg.locator('.sc-rcback').click(); pg.wait_for_timeout(500)
    check(tag + ' · 13 : « %s » : rien n’est payé, on retrouve l’écran d’export et son bouton gratuit' % t['rcBack'], pg.locator('.sc-rc').count() == 0 and pg.locator('.sc-exp .sc-gofree').count() == 1 and pg.evaluate('() => window.__co') is None)
    pg.locator('.sc-gopro').click(); pg.wait_for_timeout(900); pg.locator('.sc-rcgo').click(); pg.wait_for_timeout(700)
    check(tag + ' · 13 : « %s » ouvre le paiement de l’essai Pro au mois' % t['rcGo'], pg.evaluate('() => window.__co') == ['pro', 'month', True] and pg.locator('.sc-rc').count() == 0, pg.evaluate('() => window.__co'))
    check(tag + ' · 8 : le paiement fermé, l’écran d’export est toujours là (le montage aussi)', pg.locator('.sc-exp .sc-gofree').count() == 1 and pg.evaluate('() => window.__ask') == 'open')
    pg.locator('.sc-gofree').click(); pg.wait_for_timeout(400)
    check(tag + ' · 8 : « %s » lance l’export gratuit et ferme l’écran' % t['goFree'], pg.evaluate('() => window.__ask') == 'free' and pg.locator('.sc').count() == 0)
    pg.evaluate("() => { window.__ask = 'open'; StalakSprint.exportAsk().then(v => { window.__ask = v; }); }"); pg.wait_for_timeout(700)
    pg.locator('.sc-exp .sc-bk').click(); pg.wait_for_timeout(400)
    check(tag + ' · 8 : la flèche retour : rien n’est exporté', pg.evaluate('() => window.__ask') is None and pg.locator('.sc').count() == 0)
    check(tag + ' : compteurs envoyés (export_ask, export_ask_pro, export_ask_free, recap_open, recap_back, recap_continue)',
          all(n in sent for n in ('export_ask', 'export_ask_pro', 'export_ask_free', 'recap_open', 'recap_back', 'recap_continue')), sent)
    # ---- screen 12 (the paywall of a phone)
    if phone:
        ev(pg, "window.__co = null, acctOpen('nowm', { plan: 'pro' })"); pg.wait_for_timeout(3000)
        pg.add_style_tag(content='.m4-go{animation:none !important}')
        shot(pg, 'ecran12-%s-%s' % (dev.replace(' ', ''), lang))
        rc = pg.evaluate("() => [...document.querySelectorAll('.m4-pw .m4-rc div')].map(r => [r.querySelector('span').textContent, r.querySelector('b').textContent])"); rc = [[norm(x) for x in r] for r in rc]
        want = [[x % d if '%s' in x else x for x in r] for r in t['pwRc']]
        check(tag + ' · 12 : sous les offres, le récapitulatif (aujourd’hui 0, puis la date et le prix de l’année)', rc == want, rc)
        check(tag + ' · 12 : la ligne légale reste juste au-dessus du bouton', norm(txt(pg, '.m4-pw .m4-terms')) == t['legalY'] % d and pg.evaluate("() => document.querySelector('.m4-go').previousElementSibling.classList.contains('m4-terms')"))
        check(tag + ' · 12 : le haut ne change pas (salle, mascotte)', pg.evaluate("() => getComputedStyle(document.querySelector('.m4-bg')).backgroundImage.includes('scene-salle.webp') && document.querySelector('.m4-star').getAttribute('src') === '/emoji/star.webp'"))
        check(tag + ' · 12 : rien de coupé', pg.evaluate(WHOLE, '.m4-pw .m4-rc, .m4-pw .m4-rc div, .m4-pw .m4-keep, .m4-pw .m4-opt, .m4-go') == [] and pg.evaluate('() => document.documentElement.scrollWidth <= document.documentElement.clientWidth'),
              pg.evaluate(WHOLE, '.m4-pw .m4-rc, .m4-pw .m4-rc div, .m4-pw .m4-keep, .m4-pw .m4-opt, .m4-go'))
        pg.locator('.m4-go').click(force=True); pg.wait_for_timeout(1000)
        rows = [r % d if '%s' in r else r for r in t['rowsY']]
        check(tag + ' · 12 → 13 : depuis les offres, le récapitulatif de Pro à l’année (49,99 pour 1 an)', texts(pg, '.sc-rc .sc-rows li') == rows and pg.evaluate('() => window.__co') is None, texts(pg, '.sc-rc .sc-rows li'))
        shot(pg, 'ecran13-annee-%s-%s' % (dev.replace(' ', ''), lang))
        pg.locator('.sc-rcgo').click(); pg.wait_for_timeout(600)
        check(tag + ' · 13 : puis le paiement de l’essai Pro à l’année', pg.evaluate('() => window.__co') == ['pro', 'year', True], pg.evaluate('() => window.__co'))
        pg.evaluate("() => document.querySelector('.m4-keep').scrollIntoView({ block: 'center' })")
        check(tag + ' · 12 : le lien « %s »' % t['keep'], txt(pg, '.m4-keep') == t['keep'])
        pg.locator('.m4-keep').click(); pg.wait_for_timeout(900)
        check(tag + ' · 12 : ce lien ferme les offres', 'm4pw' not in pg.evaluate('() => document.documentElement.className'))
    check(tag + ' : aucune erreur', not errs, errs)
    ctx.close()


def run_no_trial(b, PW, base):
    ctx, pg, errs, sent = open_page(b, PW, base, 'en', 'iPhone 12', eligible=False)
    pg.evaluate("() => { StalakSprint.exportAsk(); }"); pg.wait_for_timeout(1000)
    check('déjà eu l’essai · 8 : « Get Pro », le prix au mois, rien sur un essai', txt(pg, '.sc-gopro') == T['en']['getPro'] and texts(pg, '.sc-pro .sc-fine') == [T['en']['paidM']], [txt(pg, '.sc-gopro'), texts(pg, '.sc-pro .sc-fine')])
    pg.locator('.sc-gopro').click(); pg.wait_for_timeout(700)
    check('déjà eu l’essai : pas d’écran « semaine gratuite », le paiement direct, sans essai', pg.locator('.sc-rc').count() == 0 and pg.evaluate('() => window.__co') == ['pro', 'month', False], pg.evaluate('() => window.__co'))
    check('déjà eu l’essai : aucune erreur', not errs, errs)
    ctx.close()


def run_real_export(b, PW, base):
    """the real journey: the example's edit, « Export », the screen, « Export for free », the video is made with its watermark"""
    ctx, pg, errs, sent = open_page(b, PW, base, 'en', 'iPhone 12')
    ev(pg, "$('#demoBtn').click()")
    pg.wait_for_function('() => __ev("S.step === 4 && S.cuts.length > 0")', timeout=240000); pg.wait_for_timeout(800)
    pg.evaluate('() => { __ev("exportOne()"); }'); pg.wait_for_timeout(1500)
    check('vrai export : « Exporter » ouvre d’abord « Export your snippet », rien n’est encore exporté', pg.locator('.sc-exp').count() == 1 and ev(pg, '!S.exporting') and 'export_start' not in sent)
    shot(pg, 'ecran8-sur-le-montage')
    pg.locator('.sc-exp .sc-bk').click(); pg.wait_for_timeout(500)
    check('vrai export : retour = le montage est intact, aucun export', ev(pg, 'S.cuts.length > 0 && !S.exporting && S.step === 4') and pg.locator('.sc').count() == 0)
    pg.evaluate('() => { __ev("exportOne()"); }'); pg.wait_for_timeout(1200); pg.locator('.sc-gofree').click()
    pg.wait_for_function('() => __ev("S.done === true && !S.exporting")', timeout=120000)
    check('vrai export : « Export for free » fabrique la vidéo, avec le filigrane', ev(pg, '!!lastBlob && S.lastWm === true') and 'export_ok' in sent)
    check('vrai export : aucune erreur', not errs, errs)
    ctx.close()


# ---------------------------------------------------------------------------------------------------------------------------
# Lot 2 (screens 4 to 7): the takes (« Add your takes », the banner green only once the takes are synced, 3 places, one cross per
# take, « Film now » / « My gallery », « Make my snippet »), « Syncing your takes to the beat » with the real stage of each take
# and the preview that opens and plays by itself, the edit on one screen (5 tools in sight, a yellow « Export my video »).
HERE = os.path.dirname(os.path.abspath(__file__))
SONG = os.path.join(HERE, '..', '..', 'site_src', 'demo', 'example', 'song.mp3')
L2 = {'en': {'k': 'Step 2 of 3', 'h': 'Add your takes', 'film': 'Film now', 'gal': 'My gallery', 'make': 'Make my snippet', 'opt': 'Optional', 'b1': 'Nice! One more take and I’ll do my magic.',
             'bs': 'Syncing your takes to the beat…', 'ok': 'You’re ready! Let’s make your snippet.', 'syT': 'Syncing your takes to the beat', 'syB': 'Nothing to do. Your preview opens by itself in a few seconds.',
             'rows': ['Take 1 · Ready', 'Take 2 · 62%'], 'tools': ['Cuts', 'Filters', 'Lyrics', 'Shuffle', 'Format'], 'exp': 'Export my video'},
      'fr': {'k': 'Étape 2 sur 3', 'h': 'Ajoute tes prises', 'film': 'Filmer', 'gal': 'Ma galerie', 'make': 'Créer mon snippet', 'opt': 'Facultatif', 'b1': 'Bien ! Encore une prise et je fais ma magie.',
             'bs': 'Je cale tes prises sur le rythme…', 'ok': 'T’es prêt ! On fait ton snippet.', 'syT': 'On cale tes prises sur le rythme', 'syB': 'Rien à faire. Ton aperçu s’ouvre tout seul dans quelques secondes.',
             'rows': ['Prise 1 · Prête', 'Prise 2 · 62 %'], 'tools': ['Coupes', 'Filtres', 'Paroles', 'Remixer', 'Format'], 'exp': 'Exporter ma vidéo'}}
VISIBLE = "s => { const e = document.querySelector(s); return !!e && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden'; }"
PLACES = "() => [...document.querySelectorAll('.m3-grid li.take, .m3-grid .m3-ph, .m3-grid .m3-add')].filter(e => e.getClientRects().length).length"
HOLD = "(window.__k = S.takes.filter(t => !t.broll)[1], __k.status = 'pending', __k.sp = 0.62, renderTakes(), 0)"     # a take still being synced, at a known stage
FREE = "(__k.status = 'ok', __k.sp = 1, renderTakes(), 0)"


def run_lot2(b, PW, base, lang, dev):
    t = L2[lang]; tag = 'lot 2 · %s %s' % (dev, lang)
    ctx, pg, errs, sent = open_page(b, PW, base, lang, dev, guide=True)
    takes = [os.path.join(PUBLIC, 'demo', 'example', 'take%d.mp4' % i) for i in (1, 2)]
    pg.set_input_files('#songFile', SONG); pg.wait_for_function('() => __ev("!!S.song")', timeout=60000); pg.wait_for_timeout(1500)
    ev(pg, 'go(2)'); pg.wait_for_timeout(1300)
    n2 = pg.locator('#next2')
    head = pg.evaluate("() => [document.querySelector('.m3-k').textContent, document.querySelector('.m3-h').textContent]")
    check(tag + ' · 4 : « %s », « %s »' % (t['k'], t['h']), [norm(x) for x in head] == [t['k'], t['h']], head)
    # (23/12, audit mobile n° 6) no take yet: the two buttons written in full, one under the other (tests/ui/accueil_confort_ui.py)
    z = ('Film now', 'Pick my videos') if lang == 'en' else ('Filmer maintenant', 'Choisir mes vidéos'); under = pg.evaluate("() => document.querySelector('#recOpen').getBoundingClientRect().bottom <= document.querySelector('.m3-gal').getBoundingClientRect().top")
    check(tag + ' · 4 : sans prise : « %s » et « %s », l’un sous l’autre' % z, txt(pg, '#recOpen .m3-rl').startswith(z[0]) and txt(pg, '.m3-gal').startswith(z[1]) and under, [txt(pg, '#recOpen .m3-rl'), txt(pg, '.m3-gal'), under])
    b0 = 'Rap the same part in 2 different videos.' if lang == 'en' else 'Rappe le même passage dans 2 vidéos différentes.'
    check(tag + ' · 4 : sans prise, la mascotte explique : « %s » (+ une 2e ligne), les places « Take 1 », « Take 2 », « Optional »' % b0, txt(pg, '.m3-bn').startswith(b0) and pg.evaluate(VISIBLE, '.m3-bn small') and pg.evaluate("() => [...document.querySelectorAll('.m3-ph:not([hidden]), .m3-add')].map(e => e.dataset.opt)") == (['Take 1', 'Take 2', 'Optional'] if lang == 'en' else ['Prise 1', 'Prise 2', 'Facultatif']) and pg.evaluate(VISIBLE, '.m3-gm') and pg.evaluate(VISIBLE, '.m3-bn') and not pg.evaluate(VISIBLE, '#p2 .m3-tip'), txt(pg, '.m3-bn'))
    check(tag + ' · 4 : 3 places, « %s » grisé tant qu’il n’y a pas 2 prises' % t['make'], pg.evaluate(PLACES) == 3 and n2.is_disabled() and txt(pg, '#next2') == t['make'], [pg.evaluate(PLACES), txt(pg, '#next2')])
    shot(pg, 'ecran4-%s-%s' % (dev.replace(' ', ''), lang))
    pg.set_input_files('#takeFiles', takes[0]); pg.wait_for_function("() => __ev('readyTakes().length === 1')", timeout=90000); pg.wait_for_timeout(800)
    check(tag + ' · 4 : 1 prise : « %s », le bouton attend toujours' % t['b1'], txt(pg, '.m3-bn') == t['b1'] and n2.is_disabled() and pg.evaluate(PLACES) == 3, txt(pg, '.m3-bn'))
    side = pg.evaluate("() => { const a = document.querySelector('#recOpen').getBoundingClientRect(), b = document.querySelector('.m3-gal').getBoundingClientRect(); return Math.abs(a.top - b.top) < 2 && a.right <= b.left && a.height >= 44 && b.height >= 44; }")
    check(tag + ' · 4 : « %s » et « %s », deux boutons séparés côte à côte' % (t['film'], t['gal']), txt(pg, '#recOpen .m3-rl') == t['film'] and txt(pg, '.m3-gal') == t['gal'] and side, [txt(pg, '#recOpen .m3-rl'), txt(pg, '.m3-gal'), side])
    pg.set_input_files('#takeFiles', takes[1]); pg.wait_for_function("() => __ev('readyTakes().length === 2')", timeout=90000); pg.wait_for_timeout(800)
    ev(pg, HOLD); pg.wait_for_timeout(500)
    check(tag + ' · 5 : 2 prises importées mais pas encore calées : « %s », pas de bandeau vert, le bouton se touche' % t['bs'],
          txt(pg, '.m3-bn') == t['bs'] and pg.evaluate("document.querySelector('.m3-bn').dataset.st") == 'sync' and not n2.is_disabled() and pg.evaluate("document.querySelectorAll('.m3-grid li.take[data-pend=\"1\"]').length") == 1, txt(pg, '.m3-bn'))
    # ---- screen 6
    n2.click(force=True); pg.wait_for_timeout(1300)
    shot(pg, 'ecran6-%s-%s' % (dev.replace(' ', ''), lang))
    check(tag + ' · 6 : « %s » s’ouvre, la bulle « %s »' % (t['syT'], t['syB']), pg.locator('.sc-sy').count() == 1 and txt(pg, '.sc-sy .sc-h') == t['syT'] and txt(pg, '.sc-say p') == t['syB'] and ev(pg, 'S.step') == 2)
    check(tag + ' · 6 : la vraie progression de chaque prise (%s)' % ' / '.join(t['rows']), texts(pg, '.sc-tks li b') == t['rows'] and pg.locator('.sc-tks li.ok').count() == 1, texts(pg, '.sc-tks li b'))
    check(tag + ' · 6 : la vraie mascotte, rien de coupé, pas de défilement sur le côté', pg.evaluate("() => { const m = document.querySelector('.sc-say img'); return m.getAttribute('src') === '/emoji/coffee.webp' && m.naturalWidth > 0; }")
          and pg.evaluate(WHOLE, '.sc-sy .sc-card, .sc-sy .sc-h, .sc-sy .sc-say p, .sc-sy .sc-tks li b') == [] and pg.evaluate(NOSIDE), pg.evaluate(WHOLE, '.sc-sy .sc-card, .sc-sy .sc-h, .sc-sy .sc-say p, .sc-sy .sc-tks li b'))
    check(tag + ' · 6 : les blocs ne se touchent pas, tout tient dans l’écran', pg.evaluate(APART, '.sc-sy .sc-in > *') == [] and pg.evaluate("() => document.querySelector('.sc-sy .sc-card').getBoundingClientRect().bottom <= innerHeight - 8"))
    ev(pg, FREE)
    pg.wait_for_function("() => !document.querySelector('.sc-sy') && __ev('S.step === 4 && S.cuts.length > 0')", timeout=30000); pg.wait_for_timeout(900)
    check(tag + ' · 6 : les prises prêtes, l’aperçu s’ouvre tout seul et se lance', ev(pg, 'S.step === 4 && !!S.playing'))
    check(tag + ' · 6 : compteurs sync_done et preview_auto envoyés une fois', sent.count('sync_done') == 1 and sent.count('preview_auto') == 1, [x for x in sent if x in ('sync_done', 'preview_auto')])
    # ---- screen 7
    ev(pg, 'stop(true)'); pg.wait_for_timeout(500)
    shot(pg, 'ecran7-%s-%s' % (dev.replace(' ', ''), lang))
    gone = [s for s in ('#verLbl', '#tlMeta', '#tlZoom', '#lyState', '#wSteps') if pg.evaluate(VISIBLE, s)]
    check(tag + ' · 7 : plus de « Version 1 », de nombre de plans ni de « Zoom + » dans la vue principale', gone == [], gone)
    lay = pg.evaluate("() => { const r = s => document.querySelector(s).getBoundingClientRect(), v = r('#view'), tl = r('#tl'), f = r('#expFab .expbar-go'); const tb = [...document.querySelectorAll('.m3-tools button')].filter(b => b.getClientRects().length).map(b => b.getBoundingClientRect()); return { v: [v.width, v.height], tl: tl.bottom, n: tb.length, tb: Math.max(...tb.map(x => x.bottom)), tl0: Math.min(...tb.map(x => x.left)), tr: Math.max(...tb.map(x => x.right)), f: f.top, sy: scrollY, w: innerWidth }; }")
    labels = [norm(x) for x in pg.evaluate("() => [...document.querySelectorAll('.m3-tools button')].filter(b => b.getClientRects().length).map(b => b.querySelector('span').textContent)")]
    check(tag + ' · 7 : la vidéo, la frise et les 5 outils (%s) visibles sans défiler, au-dessus du bouton' % ', '.join(t['tools']),
          labels == t['tools'] and lay['n'] == 5 and lay['tb'] <= lay['f'] - 4 and lay['tl0'] >= 0 and lay['tr'] <= lay['w'] and lay['sy'] == 0 and lay['v'][1] >= (260 if dev == 'iPhone 12' else 170), [labels, lay])
    rd = 'Your snippet is ready!' if lang == 'en' else 'Ton snippet est prêt !'
    check(tag + ' · 7 : « %s » au-dessus de la vidéo ; plus de gros bloc « Export » sous le montage' % rd, norm(pg.locator('.m3-rdy').text_content()) == rd and (dev == 'iPhone SE' or pg.evaluate("() => { const a = document.querySelector('.m3-rdy').getBoundingClientRect(), v = document.querySelector('#view').getBoundingClientRect(); return a.height > 0 && a.bottom <= v.top + 2 && a.top >= 50; }")) and not pg.evaluate("() => !!document.querySelector('#expRow').getClientRects().length") and not pg.evaluate("() => !!document.querySelector('#packBox').getClientRects().length"), [pg.locator('.m3-rdy').text_content()])
    check(tag + ' · 7 : des icônes dessinées (pas d’emoji) sur les outils', pg.evaluate("() => [...document.querySelectorAll('.m3-tools button i')].every(i => !!i.querySelector('svg') && !i.textContent.trim())"))
    bb = pg.evaluate("() => { const b = document.querySelector('#expFab .expbar-go'), s = getComputedStyle(b); return [s.backgroundColor, s.color, b.offsetHeight]; }")
    check(tag + ' · 7 : un seul bouton principal, « %s », jaune' % t['exp'], txt(pg, '#expFab .m3-el') == t['exp'] and bb[0] == 'rgb(255, 210, 63)' and bb[1] == 'rgb(10, 13, 20)' and bb[2] >= 56, bb)
    check(tag + ' · 7 : pas de défilement sur le côté', pg.evaluate('() => document.documentElement.scrollWidth <= document.documentElement.clientWidth'))
    # ---- back to the takes: green banner, « Optional », one cross per take
    ev(pg, 'go(2)'); pg.wait_for_timeout(1200)
    shot(pg, 'ecran5-%s-%s' % (dev.replace(' ', ''), lang))
    check(tag + ' · 5 : 2 prises calées : le bandeau vert « %s », la 3e place « %s »' % (t['ok'], t['opt']), txt(pg, '.m3-bn') == t['ok'] and pg.evaluate("document.querySelector('.m3-bn').dataset.st") == 'ok'
          and pg.evaluate("document.querySelector('.m3-add').dataset.opt") == t['opt'] and pg.evaluate(PLACES) == 3, txt(pg, '.m3-bn'))
    one = pg.evaluate("() => [...document.querySelectorAll('.m3-grid li.take')].every(li => [...li.querySelectorAll('.ctl .btn')].filter(b => b.getClientRects().length).length === 1 && li.querySelector('.ctl .btn:last-child').getBoundingClientRect().width >= 44 && !!li.querySelector('.m3-du').textContent)")
    check(tag + ' · 5 : chaque prise : son numéro, sa durée, une seule petite croix (plus de + ni de −)', one)
    fit = pg.evaluate("() => { const g = [...document.querySelectorAll('.m3-grid li.take')].map(e => e.getBoundingClientRect().bottom), c = document.querySelector('#takeChoices').getBoundingClientRect(), n = document.querySelector('#next2').getBoundingClientRect(); return Math.max(...g) <= c.top - 4 && c.bottom <= n.top - 4 && n.bottom <= innerHeight; }")
    check(tag + ' · 5 : les prises, les deux boutons et « %s » tiennent dans l’écran sans se toucher' % t['make'], fit and pg.evaluate('() => document.documentElement.scrollWidth <= document.documentElement.clientWidth'))
    # the back arrow of the sync screen: nothing opens by itself any more
    ev(pg, HOLD); pg.wait_for_timeout(400); n2.click(force=True); pg.wait_for_timeout(900)
    pg.locator('.sc-sy .sc-bk').click(); pg.wait_for_timeout(400); ev(pg, FREE); pg.wait_for_timeout(1500)
    check(tag + ' · 6 : la flèche retour : on reste aux prises, rien ne s’ouvre tout seul', pg.locator('.sc-sy').count() == 0 and ev(pg, 'S.step') == 2 and sent.count('preview_auto') == 1)
    n2.click(force=True); pg.wait_for_timeout(1000)
    check(tag + ' · 5 → 7 : prises déjà calées : « %s » ouvre le montage tout de suite et le lance, sans écran d’attente' % t['make'], ev(pg, 'S.step') == 4 and pg.locator('.sc-sy').count() == 0 and sent.count('preview_auto') == 2)   # 23/12: the preview starts by itself here too
    check(tag + ' : aucune erreur', not errs, errs)
    ctx.close()


def run_lot2_computer(b, PW, base):
    ctx, pg, errs, sent = open_page(b, PW, base, 'en', 'desktop')
    pg.set_input_files('#songFile', SONG); pg.wait_for_function('() => __ev("!!S.song")', timeout=60000); pg.wait_for_timeout(1200)
    ev(pg, 'go(2)'); pg.wait_for_timeout(800)
    check('lot 2 · ordinateur (1280 px) : l’étape des prises ne change pas (« Film 2 takes to continue », pas d’écran d’attente), pas de défilement sur le côté',
          txt(pg, '#next2') == 'Film 2 takes to continue' and pg.locator('#next2').is_disabled() and pg.locator('.m3-bn').count() == 0 and pg.evaluate('() => document.documentElement.scrollWidth <= document.documentElement.clientWidth') and not errs, [txt(pg, '#next2'), errs])
    pg.set_input_files('#takeFiles', os.path.join(PUBLIC, 'demo', 'example', 'take1.mp4')); pg.wait_for_function("() => __ev('readyTakes().length === 1')", timeout=90000); pg.wait_for_timeout(600)
    btns = pg.evaluate("() => [...document.querySelectorAll('#takeList li.take .ctl .btn')].filter(b => b.getClientRects().length).map(b => b.textContent.trim())")
    check('lot 2 · ordinateur : plus de − ni de + sur une prise (décision du 7/12), la croix reste', '−' not in btns and '+' not in btns and '×' in btns, btns)
    ctx.close()


# ---------------------------------------------------------------------------------------------------------------------------
# Lot 3 (screens 9 and 10): the export screen of a phone (one line under the bar « About 12 s left · Keep Stalak open », 4 short
# steps), and « Your iPhone ran out of memory » after the memory stopped an export (in the page, twice; or the tab closed by the
# browser, found at the next visit): the takes are still there, « Export in 720p » makes a real 720×1280 MP4 of the same edit with
# its watermark, « Try again in full quality » a 1080×1920 one.
L3 = {'en': {'keep': 'Keep Stalak open', 'xs': ['Getting your takes ready', 'Making the cuts and effects', 'Putting everything together', 'Finalizing your video (MP4)'],
             'liT': 'Your iPhone ran out of memory', 'rows': ['Your takes are safe', 'Same cuts, same lip sync', 'Lighter file: 720p instead of 1080p'], 'go': 'Export in 720p', 'full': 'Try again in full quality'},
      'fr': {'keep': 'Garde Stalak ouvert', 'xs': ['Je prépare tes prises', 'Je fais les coupes et les effets', 'J’assemble le tout', 'Je finalise ta vidéo (MP4)'],
             'liT': 'Ton iPhone a manqué de mémoire', 'rows': ['Tes prises sont à l’abri', 'Mêmes coupes, même synchro des lèvres', 'Fichier plus léger : 720p au lieu de 1080p'], 'go': 'Exporter en 720p', 'full': 'Réessayer en pleine qualité'}}
MP4 = "async () => { const b = __ev('lastBlob'); if (!b) return null; const v = document.createElement('video'); v.muted = true; v.src = URL.createObjectURL(b); await new Promise((r, j) => { v.onloadedmetadata = r; v.onerror = j; }); return [v.videoWidth, v.videoHeight, Math.round(v.duration * 10) / 10, b.size, b.type]; }"


def run_lot3(b, PW, base, lang):
    t = L3[lang]; tag = 'lot 3 · iPhone 12 ' + lang
    ctx, pg, errs, sent = open_page(b, PW, base, lang, 'iPhone 12', guide=True)
    takes = [os.path.join(PUBLIC, 'demo', 'example', 'take%d.mp4' % i) for i in (1, 2)]
    pg.set_input_files('#songFile', SONG); pg.wait_for_function('() => __ev("!!S.song")', timeout=60000); pg.wait_for_timeout(1500)
    ev(pg, 'go(2)'); pg.wait_for_timeout(1000)
    pg.set_input_files('#takeFiles', takes); pg.wait_for_function("() => __ev('readyTakes().length === 2')", timeout=90000); pg.wait_for_timeout(600)
    pg.locator('#next2').click(force=True); pg.wait_for_function("() => __ev('S.step === 4 && S.cuts.length > 0')", timeout=60000); pg.wait_for_timeout(700); ev(pg, 'stop(true)')
    seg = ev(pg, 'Math.round((S.segEnd - S.segStart) * 10) / 10')
    # ---- screen 10, in the page: the engine runs out of memory, twice (its own second go too)
    ev(pg, "(window.__rv = renderVideos, renderVideos = async () => { throw new Error('out of memory'); }, 0)")
    pg.evaluate('() => { __ev("exportOne()"); }'); pg.wait_for_timeout(1300); pg.locator('.sc-gofree').click()
    pg.wait_for_selector('.sc-li', timeout=30000); pg.wait_for_timeout(1200)
    shot(pg, 'ecran10-iPhone12-' + lang)
    check(tag + ' · 10 : après 2 échecs de mémoire, « %s » (pas de message rouge)' % t['liT'], txt(pg, '.sc-li .sc-h') == t['liT'] and ev(pg, '!S.exporting') and pg.evaluate("() => !document.querySelector('#expNear .nearmsg, #expNear [role=alert]')"), txt(pg, '.sc-li .sc-h'))
    check(tag + ' · 10 : les 3 lignes cochées (%s)' % ' / '.join(t['rows']), texts(pg, '.sc-li .sc-rows li') == t['rows'], texts(pg, '.sc-li .sc-rows li'))
    check(tag + ' · 10 : « %s » (jaune, le seul bouton principal) et « %s »' % (t['go'], t['full']), txt(pg, '.sc-ligo') == t['go'] and txt(pg, '.sc-lifull') == t['full'] and pg.locator('.sc-li .sc-btn.sc-y').count() == 1)
    check(tag + ' · 10 : les prises restent chargées, le montage aussi', ev(pg, 'S.takes.filter(t => !t.broll).length === 2 && S.cuts.length > 0 && S.step === 4'))
    check(tag + ' · 10 : la vraie mascotte, rien de coupé, pas de défilement sur le côté', pg.evaluate("() => { const m = document.querySelector('.sc-li .sc-m'); return m.getAttribute('src') === '/img/mascot-pouce.webp' && m.naturalWidth > 0; }")
          and pg.evaluate(WHOLE, '.sc-li .sc-card, .sc-li .sc-btn, .sc-li .sc-h, .sc-li .sc-rows li') == [] and pg.evaluate(NOSIDE), pg.evaluate(WHOLE, '.sc-li .sc-card, .sc-li .sc-btn, .sc-li .sc-h, .sc-li .sc-rows li'))
    check(tag + ' · 10 : les blocs ne se touchent pas, tout tient dans l’écran', pg.evaluate(APART, '.sc-li .sc-in > .sc-card, .sc-li .sc-in > .sc-btn') == [] and pg.evaluate(FITS))
    check(tag + ' · 10 : compteurs export_retry, export_fail puis export_light_offer', all(n in sent for n in ('export_retry', 'export_fail', 'export_light_offer')) and sent.count('export_light_offer') == 1, [x for x in sent if x.startswith('export')])
    pg.locator('.sc-li .sc-bk').click(); pg.wait_for_timeout(500)
    check(tag + ' · 10 : la flèche retour : rien n’est exporté, le montage est là', pg.locator('.sc').count() == 0 and ev(pg, '!S.exporting && !lastBlob && S.cuts.length > 0'))
    ev(pg, "(S.skipAsk = true, exportOne(), 0)"); pg.wait_for_selector('.sc-li', timeout=30000); pg.wait_for_timeout(900)
    ev(pg, "(renderVideos = __rv, 0)")
    pg.locator('.sc-ligo').click(); pg.wait_for_timeout(1800)
    # ---- screen 9, during the 720p export
    shot(pg, 'ecran9-iPhone12-' + lang)
    eta = norm(pg.locator('#expEta').text_content())
    check(tag + ' · 9 : sous la barre, une seule ligne qui finit par « %s »' % t['keep'], pg.evaluate(VISIBLE, '#expEta') and eta.endswith(t['keep']) and not pg.evaluate(VISIBLE, '#expScreen .expstay'), eta)
    check(tag + ' · 9 : les 4 étapes (%s)' % ' / '.join(t['xs']), texts(pg, '#xSteps li span') == t['xs'] and pg.locator('#xSteps li[data-st="done"], #xSteps li[data-st="now"]').count() >= 1, texts(pg, '#xSteps li span'))
    check(tag + ' · 9 : l’igloo, pas de défilement sur le côté, pas d’écran « Export your snippet » redemandé', pg.evaluate(VISIBLE, '#expSvg') and pg.locator('.sc-exp').count() == 0 and pg.evaluate('() => document.documentElement.scrollWidth <= document.documentElement.clientWidth'))
    pg.wait_for_function('() => __ev("!!lastBlob && !S.exporting")', timeout=180000); pg.wait_for_timeout(1500)
    m = pg.evaluate(MP4)
    check(tag + ' · 10 : « %s » fabrique un vrai MP4 en 720 × 1280, de la même durée (%s s), avec le filigrane' % (t['go'], seg),
          m and m[0] == 720 and m[1] == 1280 and abs(m[2] - seg) < 0.4 and m[4] == 'video/mp4' and ev(pg, 'S.lastWm === true'), m)
    check(tag + ' · 10 : compteur export_light_ok ; l’aperçu revient à sa taille (1080 × 1920)', sent.count('export_light_ok') == 1 and ev(pg, 'W === 1080 && H === 1920 && view.width === Math.round(1080 * PREV)'), [sent.count('export_light_ok'), ev(pg, '[W, H, view.width]')])
    # ---- the tab closed by the browser in the middle of an export: found at the next visit
    pg.wait_for_function('() => __ev("LP.saved != null && !LP.running && LP.pending == null")', timeout=30000); pg.wait_for_timeout(400)
    pg.evaluate("() => localStorage.setItem('stalak:expRun', JSON.stringify({ st: 'frames', fmt: '916', kind: 'one', path: 'wc', dur: 'd15', took: 't10', mem: 'unk', res: 'r1080', takes: 'k2', left: false, lite: false }))")
    n0 = sent.count('export_light_offer')
    pg.reload(wait_until='load')
    pg.wait_for_function('() => typeof window.__ev === "function" && window.StalakSprint && !!window.StalakSprint.light', timeout=60000, polling=200)
    pg.wait_for_selector('.sc-li', timeout=20000); pg.wait_for_timeout(1000)
    shot(pg, 'ecran10-retour-iPhone12-' + lang)
    check(tag + ' · 10 : onglet fermé pendant l’export : à la visite suivante, « %s »' % t['liT'], txt(pg, '.sc-li .sc-h') == t['liT'] and sent.count('export_light_offer') == n0 + 1 and 'export_fail' in sent)
    pg.locator('.sc-lifull').click()
    pg.wait_for_function('() => __ev("!!lastBlob && !S.exporting && S.takes.length >= 2") && !document.querySelector(".sc-li")', timeout=240000); pg.wait_for_timeout(1200)
    m = pg.evaluate(MP4)
    check(tag + ' · 10 : « %s » : les prises reviennent toutes seules, la vidéo est faite en 1080 × 1920' % t['full'], m and m[0] == 1080 and m[1] == 1920 and abs(m[2] - seg) < 0.4 and sent.count('export_light_ok') == 1 and ev(pg, 'S.takes.filter(t => !t.broll).length === 2'), m)
    check(tag + ' : aucune erreur', not errs, errs)
    ctx.close()


# ---------------------------------------------------------------------------------------------------------------------------
# Lot 4 (screens 1 to 3 and 11): one home screen for everyone on a phone (the lobby, its headline, « Free forever · No signup
# needed » signed out, a bar without « Stats », no A/B draw any more), « Add your song » (3 ways in, no example song), « Pick your
# best part » (15 / 30 / 60 s, 15 s from the start, no tempo line, « Listen to this part », « Use this part »), and the end
# of an export (a yellow « Save video », « Same song, new version »).
L4 = {'en': {'h': 'Your song. Your takes. Your music video.', 'go': 'Make my snippet', 'free': 'Free forever · No signup needed', 'bub': 'Let’s make your first snippet!', 'sub': 'Auto lip-sync. Cuts on beat. Ready to post.', 'tabs': ['Home', 'Edits', 'Account'], 'hi': 'Hey sayso',
             'k': 'Step 1 of 3', 'son': 'Add your song', 'ops': ['Upload my song', 'Use audio from a video', 'Can’t find your song?'], 'help': ['WhatsApp', 'AirDrop', 'Voice Memos'], 'open': 'Open Files',
             'pass': 'Pick your best part', 'q': ['15 s', '30 s', '60 s'], 'lis': 'Listen to this part', 'stop': 'Stop', 'use': 'Use this part', 'chg': 'Change song',
             'ready': 'Your video is ready', 'save': 'Save video', 'again': 'Same song, new version'},
      'fr': {'h': 'Ton son. Tes prises. Ton clip.', 'go': 'Créer mon snippet', 'free': 'Gratuit pour toujours · Sans inscription', 'bub': 'On fait ton premier snippet !', 'sub': 'Lèvres synchro. Coupes sur le rythme. Prêt à poster.', 'tabs': ['Accueil', 'Montages', 'Compte'], 'hi': 'Salut sayso',
             'k': 'Étape 1 sur 3', 'son': 'Ajoute ton son', 'ops': ['Importer mon son', 'Prendre le son d’une vidéo', 'Tu ne trouves pas ton son ?'], 'help': ['WhatsApp', 'AirDrop', 'Dictaphone'], 'open': 'Ouvrir Fichiers',
             'pass': 'Choisis ton meilleur passage', 'q': ['15 s', '30 s', '60 s'], 'lis': 'Écouter ce passage', 'stop': 'Arrêter', 'use': 'Utiliser ce passage', 'chg': 'Changer de son',
             'ready': 'Ta vidéo est prête', 'save': 'Enregistrer la vidéo', 'again': 'Même son, nouvelle version'}}
SHOWN = "s => [...document.querySelectorAll(s)].filter(e => e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden')"


def long_song():
    """a 75 s song with a clear beat and a louder part every other 8 bars (the example song of the site lasts 12 s: too short to pick 15 s in)"""
    import math, random, struct, wave
    path = os.path.join(tempfile.mkdtemp(prefix='stalak-song-'), 'long.wav'); sr = 22050; rnd = random.Random(7); fr = bytearray()
    for i in range(sr * 75):
        t = i / sr; beat = t * 2; ph = beat - int(beat); bar = int(beat / 4); loud = 1.0 if (bar // 8) % 2 == 1 else 0.45
        v = (math.sin(2 * math.pi * 60 * t) * math.exp(-ph * 18) * 0.7 + (rnd.random() * 2 - 1) * math.exp(-((beat * 2) % 1) * 30) * 0.25 + math.sin(2 * math.pi * (220 + 55 * (bar % 4)) * t) * 0.2 * loud) * loud
        fr += struct.pack('<h', int(max(-1, min(1, v)) * 30000))
    w = wave.open(path, 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes(bytes(fr)); w.close(); return path


def run_lot4(b, PW, base, lang, dev, song):
    t = L4[lang]; tag = 'lot 4 · %s %s' % (dev, lang)
    ctx, pg, errs, sent = open_page(b, PW, base, lang, dev, guide=True, signed=False)
    bodies = []
    pg.on('request', lambda r: bodies.append(r.post_data or '') if r.url.split('?')[0].endswith('/api/event') else None)
    pg.wait_for_function("() => document.documentElement.classList.contains('lob') && document.querySelectorAll('#lob video').length === 3", timeout=30000); pg.wait_for_timeout(1500)
    shot(pg, 'ecran1-%s-%s' % (dev.replace(' ', ''), lang))
    # ---- screen 1, signed out
    vids = pg.evaluate("() => [...document.querySelectorAll('#lob video')].map(v => new URL(v.src).pathname)")
    check(tag + ' · 1 : pas connecté : le même accueil (« %s », l’exemple du propriétaire : son snippet et 2 prises)' % t['h'], txt(pg, '#lobH') == t['h'] and '/demo/lob/edit.mp4' in vids and all(v.startswith('/demo/') for v in vids) and not pg.evaluate(VISIBLE, '#heroPitch'), vids)
    check(tag + ' · 1 : un seul bouton principal « %s », « %s », la bulle « %s »' % (t['go'], t['free'], t['bub']), txt(pg, '#mhNew .mh-go span') == t['go'] and txt(pg, '#lobFree') == t['free'] and pg.evaluate(VISIBLE, '#lobFree') and norm(pg.locator('#lobSay').inner_text()) == t['bub'] and pg.evaluate(VISIBLE, '#lobSay') and not pg.evaluate(VISIBLE, '#gdBubS'), [txt(pg, '#lobFree'), norm(pg.locator('#lobSay').inner_text())])
    tabs = [norm(x) for x in pg.evaluate("() => [...document.querySelectorAll('#tabBar button')].filter(e => e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden').map(b => b.querySelector('span') ? b.querySelector('span').textContent : '+')")]
    check(tag + ' · 1 : la barre du bas sans Stats (%s, +, %s)' % (', '.join(t['tabs'][:2]), t['tabs'][2]), tabs == [t['tabs'][0], t['tabs'][1], '+', t['tabs'][2]], tabs)
    fit = pg.evaluate("() => { const top = document.querySelector('#tabBar').getBoundingClientRect().top, W = innerWidth; return ['#lobH', '#lob', '#mhNew .mh-go', '#lobSub', '#lobSay', '#lobRate', '#lobFree'].map(s => document.querySelector(s).getBoundingClientRect()).every(r => r.bottom <= top + 1 && r.left >= -1 && r.right <= W + 1) && document.documentElement.scrollWidth <= document.documentElement.clientWidth; }")
    check(tag + ' · 1 : tout tient au-dessus de la barre, rien de coupé, pas de défilement sur le côté', fit)
    # (7/12 evening, the owner) under the title: the edit is automatic; the mascot points, its bubble only until the first snippet; TikTok's counters climb on the example
    ms = pg.evaluate("() => { const i = document.querySelector('#mhNew i'), cs = getComputedStyle(i), b = document.querySelector('#mhNew').getBoundingClientRect(), r = i.getBoundingClientRect(), say = document.querySelector('#lobSay').getBoundingClientRect(); return { img: /mascot-pointe/.test(cs.backgroundImage), anim: cs.animationName, w: r.width / innerWidth, right: r.left > innerWidth / 2, above: r.bottom <= b.top + 16 && say.bottom <= b.top + 6, bg: getComputedStyle(document.querySelector('#lobSay')).backgroundColor }; }")
    check(tag + ' · 1 : sous le titre « %s » ; la mascotte plus grande, à droite au-dessus du bouton, qui pointe et bouge ; sa bulle bleu glace' % t['sub'], txt(pg, '#lobSub') == t['sub'] and pg.evaluate(VISIBLE, '#lobSub') and ms['img'] and ms['anim'] == 'lobPoint' and ms['w'] >= 0.16 and ms['right'] and ms['above'] and ms['bg'] == 'rgb(214, 236, 255)', [txt(pg, '#lobSub'), ms])
    c0 = pg.evaluate("() => [...document.querySelectorAll('#lob .lob-c .lob-tt b, #lob .lob-c .lob-vw b')].map(b => b.textContent)"); pg.wait_for_timeout(3600)
    c1 = pg.evaluate("() => [...document.querySelectorAll('#lob .lob-c .lob-tt b, #lob .lob-c .lob-vw b')].map(b => b.textContent)")
    check(tag + ' · 1 : sur « Made with Stalak », j’aime, commentaires, partages à droite et vues en bas, qui grimpent', len(c0) == 4 and all(c0) and c1 != c0 and pg.evaluate(VISIBLE, '#lob .lob-c .lob-tt') and pg.evaluate(VISIBLE, '#lob .lob-c .lob-vw'), [c0, c1])
    # (7/12 14 h, the owner's remarks on the mock-up)
    lay = pg.evaluate("() => { const r = s => document.querySelector(s).getBoundingClientRect(), a = r('#lob .lob-l'), b = r('#lob .lob-r'), w = r('#lob .lob-arw'), c = r('#lob .lob-c'), p = r('#tabBar .tab-plus'); return { order: a.left < b.left && b.right <= w.left + 2 && w.right <= c.left + 2, big: c.height > a.height * 1.25, plus: Math.abs((p.left + p.right) / 2 - innerWidth / 2), glow: getComputedStyle(document.querySelector('#lob .lob-c .lob-v'), '::before').animationName, m: getComputedStyle(document.querySelector('#gdBubS .gd-m')).display }; }")
    check(tag + ' · 1 : les 2 prises à gauche, une flèche, le résultat plus grand à droite avec sa lueur animée', lay['order'] and lay['big'] and lay['glow'] == 'lobGlow', lay)
    check(tag + ' · 1 : le « + » au milieu de la barre, pas de mascotte guide à côté de la bulle', lay['plus'] <= 2 and lay['m'] == 'none', lay)
    bar = pg.evaluate("() => [...document.querySelectorAll('#tabBar button')].filter(e => e.getClientRects().length).map(e => { const r = e.getBoundingClientRect(); return (r.left + r.right) / 2 / innerWidth; })")
    check(tag + ' · 1 : la barre sans trou : Accueil et Montages à gauche à égale distance, le « + » au milieu, Compte au milieu de la moitié droite', len(bar) == 4 and abs((bar[1] - bar[0]) - (bar[2] - bar[1])) <= 0.03 and abs(bar[3] - 0.5 - (1 - bar[3])) <= 0.09, bar)
    rate = norm(pg.locator('#lobRate').inner_text()).replace('\n', ' ')
    check(tag + ' · 1 : sous le bouton, la vraie note des avis avec ses étoiles jaunes (« %s »)' % rate, pg.evaluate(VISIBLE, '#lobRate') and '★★★★★' in rate and ('4.7/5' in rate or '4,7/5' in rate) and pg.evaluate("() => getComputedStyle(document.querySelector('#lobRate i')).color") == 'rgb(255, 210, 63)'
          and pg.evaluate("() => { const a = document.querySelector('#mhNew .mh-go').getBoundingClientRect(), b = document.querySelector('#lobRate').getBoundingClientRect(), c = document.querySelector('#lobFree').getBoundingClientRect(); return b.top >= a.bottom && c.top >= b.bottom - 1; }"), rate)
    check(tag + ' · 1 : plus de tirage A/B (rien de gardé dans le téléphone, aucune version envoyée), le compteur home_view reste', pg.evaluate("() => localStorage.getItem('stalak:homeAB2')") is None and 'home_view' in sent and not any('"ab"' in x for x in bodies), [x for x in bodies if '"ab"' in x][:2])
    check(tag + ' · 1 : pas de « Try a demo » ni de « See an example »', not pg.evaluate(VISIBLE, '#mhEx') and not pg.evaluate(VISIBLE, '#heroDemo'))
    # ---- screen 2
    pg.locator('#mhNew').click(force=True); pg.wait_for_selector('.m3-son.on', timeout=10000); pg.wait_for_timeout(700)
    shot(pg, 'ecran2-%s-%s' % (dev.replace(' ', ''), lang))
    check(tag + ' · 2 : « %s », « %s »' % (t['k'], t['son']), norm(txt(pg, '.m3-son .st-k')) == t['k'] and txt(pg, '.m3-son h2') == t['son'] and pg.locator('.m3-son .st-bars i.on').count() == 1, [txt(pg, '.m3-son .st-k'), txt(pg, '.m3-son h2')])
    check(tag + ' · 2 : 3 entrées (%s), des icônes dessinées' % ' / '.join(t['ops']), texts(pg, '.m3-son .op b') == t['ops'] and pg.locator('.m3-son .op .ic svg').count() == 3, texts(pg, '.m3-son .op b'))
    low = pg.locator('.m3-son').inner_text().lower()
    check(tag + ' · 2 : plus de son d’exemple (« Try a demo »)', pg.locator('.m3-son .dm').count() == 0 and 'example' not in low and 'exemple' not in low)
    check(tag + ' · 2 : la neige tombe, une couleur légère par entrée', pg.evaluate("() => { const sh = document.querySelector('.m3-son .sh'); return getComputedStyle(sh, '::after').animationName === 'al-snow-near' && new Set([...sh.querySelectorAll('.op')].map(o => getComputedStyle(o).backgroundColor)).size === 3; }"))
    check(tag + ' · 2 : rien de coupé, tout tient dans l’écran', pg.evaluate("() => { const W = innerWidth; return [...document.querySelectorAll('.m3-son .op, .m3-son h2, .m3-son .st-top')].every(e => { const r = e.getBoundingClientRect(); return r.left >= 0 && r.right <= W && r.bottom <= innerHeight; }) && document.querySelector('.m3-son .sh').scrollWidth <= document.querySelector('.m3-son .sh').clientWidth; }"))
    pg.locator('.m3-son .op[data-k="help"]').click(); pg.wait_for_timeout(500)
    check(tag + ' · 2 : « %s » : %s, « %s »' % (t['ops'][2], ', '.join(t['help']), t['open']), txt(pg, '.m3-son h2') == t['ops'][2] and texts(pg, '.m3-son .tb button') == t['help'] and txt(pg, '.m3-son .go') == t['open'] and pg.locator('.m3-son ol li').count() == 3, texts(pg, '.m3-son .tb button'))
    gaps = "() => { const li = [...document.querySelectorAll('.m3-son ol li')].map(e => e.getBoundingClientRect()); return li.every((r, i) => r.height >= 54 && (!i || r.top >= li[i - 1].bottom - 0.5)); }"
    ok_wa = pg.evaluate(gaps)
    pg.locator('.m3-son .tb button[data-t="vo"]').click(); pg.wait_for_timeout(300)
    check(tag + ' · 2 : les étapes de l’aide ont leur place (les ronds ne se marchent plus dessus)', ok_wa and pg.evaluate(gaps))
    pg.locator('.m3-son .st-bk').click(); pg.wait_for_timeout(400)
    check(tag + ' · 2 : la flèche retour ramène aux 3 entrées', texts(pg, '.m3-son .op b') == t['ops'])
    with pg.expect_file_chooser() as fc: pg.locator('.m3-son .op[data-k="fi"]').click()
    fc.value.set_files(song); pg.wait_for_function('() => __ev("!!S.song") && !document.querySelector(".m3-son.on")', timeout=60000); pg.wait_for_timeout(2200)
    # ---- screen 3
    shot(pg, 'ecran3-%s-%s' % (dev.replace(' ', ''), lang))
    head = pg.evaluate("() => [document.querySelector('.m3-k').textContent, document.querySelector('.m3-h').textContent]")
    check(tag + ' · 3 : « %s », « %s »' % (t['k'], t['pass']), [norm(x) for x in head] == [t['k'], t['pass']], head)
    q = [norm(x.text_content()) for x in pg.locator('#segQuick button').all() if x.is_visible()]
    seg = ev(pg, 'Math.round((S.segEnd - S.segStart) * 10) / 10')
    check(tag + ' · 3 : 15 s / 30 s / 60 s, 15 s choisi d’office (passage de %s s)' % seg, q == t['q'] and seg == 15 and pg.evaluate("() => document.querySelector('#segQuick [data-q=\"15\"]').getAttribute('aria-pressed')") == 'true', [q, seg])
    check(tag + ' · 3 : plus de ligne « Tempo detected »', not pg.evaluate(VISIBLE, '#status') and 'BPM' not in pg.locator('#p1').inner_text())
    check(tag + ' · 3 : « %s », l’endroit du passage à côté, « %s »' % (t['lis'], t['chg']), txt(pg, '.m3-lis button') == t['lis'] and '15 s' in norm(txt(pg, '.m3-lis #wPart')) and norm(txt(pg, '#songDrop strong')) == t['chg'], [txt(pg, '.m3-lis button'), txt(pg, '.m3-lis #wPart')])
    pg.locator('.m3-lis button').click()
    try: pg.wait_for_function('() => __ev("!!S.playing")', timeout=8000)
    except Exception: pass
    pg.wait_for_timeout(500)
    check(tag + ' · 3 : le bouton lance le passage (« %s »), puis l’arrête' % t['stop'], ev(pg, '!!S.playing') and txt(pg, '.m3-lis button') == t['stop'])
    pg.locator('.m3-lis button').click()
    try: pg.wait_for_function('() => __ev("!S.playing")', timeout=8000)
    except Exception: pass
    pg.wait_for_timeout(300)
    bb = pg.evaluate("() => { const b = document.querySelector('#next1'), s = getComputedStyle(b); return [s.backgroundColor, b.disabled, b.getBoundingClientRect().bottom <= innerHeight]; }")
    check(tag + ' · 3 : un seul bouton principal « %s », jaune ; pas de défilement sur le côté' % t['use'], ev(pg, '!S.playing') and txt(pg, '#next1') == t['use'] and bb == ['rgb(255, 210, 63)', False, True] and pg.evaluate('() => document.documentElement.scrollWidth <= document.documentElement.clientWidth'), [txt(pg, '#next1'), bb])
    pg.locator('#next1').click(force=True); pg.wait_for_function('() => __ev("S.step === 2")', timeout=10000); pg.wait_for_timeout(700)
    # ---- on to the end of an export
    takes = [os.path.join(PUBLIC, 'demo', 'example', 'take%d.mp4' % i) for i in (1, 2)]
    pg.set_input_files('#takeFiles', takes); pg.wait_for_function("() => __ev('readyTakes().length === 2')", timeout=90000)
    # (23/12, mobile audit n° 1) these videos are not this song: said once with another video offered, « Make my snippet » still goes on
    pg.wait_for_function("() => { const b = document.querySelector('.m3-sw'); return !!b && !b.hidden && b.getClientRects().length > 0; }", timeout=30000); pg.wait_for_timeout(1300)
    check(tag + ' · 5 : des vidéos d’un autre son : c’est dit, « Choisir une autre vidéo » proposé, rien n’est annoncé prêt', not pg.evaluate("document.querySelector('.m3-goal').classList.contains('ok')"))
    pg.locator('#next2').click(force=True); pg.wait_for_function("() => __ev('S.step === 4 && S.cuts.length > 0')", timeout=60000); pg.wait_for_timeout(700); ev(pg, 'stop(true)')
    # ---- (7/12 15 h, the owner: « l'ajout de lyrics ouvre une fenêtre différente ») the lyrics in the edit's own panel
    q = LQ[lang]
    pg.locator('.m3-tools button[data-tool="ly"]').click(); pg.wait_for_timeout(700)
    check(tag + ' · paroles : l’outil ouvre un panneau sur le montage (« %s », un champ, « %s »), sans changer d’écran' % (q['h'], q['ok']), ev(pg, 'S.step === 4') and txt(pg, '.m3-lq-h') == q['h'] and txt(pg, '.m3-lq-ok') == q['ok'] and all(pg.evaluate(VISIBLE, x) for x in ('.m3-lq-t', '.m3-lq-ok', '#view')) and not pg.evaluate(VISIBLE, '#lyStyle'), [txt(pg, '.m3-lq-h'), txt(pg, '.m3-lq-ok')])
    pg.locator('.m3-lq-ok').click(); pg.wait_for_timeout(300)
    check(tag + ' · paroles : sans texte, « %s »' % q['empty'], txt(pg, '.m3-lq-st') == q['empty'] and pg.evaluate(VISIBLE, '.m3-lq-st'), txt(pg, '.m3-lq-st'))
    # (7/12 night, owner: « le placement automatique ne marche pas bien, laisse le calage au tap en principal ») the main button starts the tap
    pg.locator('.m3-lq-t').fill('First line of my song\nSecond line right here\nThird one for the hook'); pg.locator('.m3-lq-ok').click(); pg.wait_for_timeout(500)
    check(tag + ' · paroles : « %s » lance le son et le gros bouton TAP, la 1re phrase affichée' % q['ok'], 'v-c' in pg.locator('.m3-lq').get_attribute('class') and pg.evaluate(VISIBLE, '.m3-lq-tap') and ev(pg, '!!S.playing') and txt(pg, '.m3-lq-now') == 'First line of my song' and not pg.evaluate(VISIBLE, '.m3-lq-tp'))
    for _ in range(3):
        pg.wait_for_timeout(1300); pg.locator('.m3-lq-tap').dispatch_event('mousedown')
    pg.wait_for_function("() => !__ev('tapping')", timeout=30000); pg.wait_for_timeout(900)
    shot(pg, 'paroles-%s-%s' % (dev.replace(' ', ''), lang))
    ly = ev(pg, '[S.lyrics.mode, S.lyrics.lines.length, S.lyrics.lines.every(l => l.t != null), S.step]')
    check(tag + ' · paroles : une touche par phrase les cale, toujours sur le montage (%s) ; « %s », changer, retirer, le style dessous' % (q['ok'], q['on']), ly == ['paste', 3, True, 4] and norm(txt(pg, '.m3-lq-on span')) == q['on'] and texts(pg, '.m3-lq-r button') == [q['ch'], q['rt'], q['rm']] and pg.locator('.m3-lq-l li').count() == 3 and pg.evaluate("() => !!document.querySelector('#lyStyle').getClientRects().length") and not pg.evaluate(VISIBLE, '.m3-lq-t'), [ly, txt(pg, '.m3-lq-on span')])
    ev(pg, 'stop(true)')
    inpart = ev(pg, 'S.lyrics.lines.every(l => l.t >= S.segStart - 0.5 && l.t < S.segEnd)')
    check(tag + ' · paroles : toutes les phrases sont dans le passage choisi (elles se voient sur la vidéo), et la vidéo reste visible au-dessus du panneau', inpart and pg.evaluate("() => document.querySelector('#m3Sh_ly').getBoundingClientRect().top >= innerHeight * 0.45"), [inpart, pg.evaluate("() => document.querySelector('#m3Sh_ly').getBoundingClientRect().top / innerHeight")])
    pg.locator('.m3-lq-l li').nth(1).locator('input').click(); pg.wait_for_timeout(300)
    t0 = ev(pg, 'S.lyrics.lines[1].t'); pg.locator('.m3-lq-l li.sel button[data-a="l"]').click(); pg.wait_for_timeout(400); t1 = ev(pg, 'S.lyrics.lines[1].t'); ev(pg, 'stop(true)')
    pg.locator('.m3-lq-l li.sel input').fill('Second line fixed'); pg.wait_for_timeout(200)
    check(tag + ' · paroles : toucher une phrase la corrige dans le panneau (plus tôt / plus tard, son texte), sans l’ancien écran', abs(t1 - t0 - 0.1) < 0.011 and ev(pg, 'S.lyrics.lines[1].text') == 'Second line fixed' and ev(pg, 'S.step') == 4 and pg.locator('.m3-lyedit').count() == 0 and texts(pg, '.m3-lq-l li.sel .m3-lq-x button') == LQX[lang], [t0, t1, ev(pg, 'S.step'), texts(pg, '.m3-lq-l li.sel .m3-lq-x button')])
    pg.locator('.m3-lq-rt').click(); pg.wait_for_timeout(1300)
    tp = [pg.evaluate(VISIBLE, '.m3-lq-tap'), ev(pg, '!!S.playing'), txt(pg, '.m3-lq-now')]
    for _ in range(3):
        pg.wait_for_timeout(1300); pg.locator('.m3-lq-tap').dispatch_event('mousedown')
    pg.wait_for_function("() => !__ev('tapping')", timeout=30000); pg.wait_for_timeout(900); ev(pg, 'stop(true)')
    tl = ev(pg, 'S.lyrics.lines.map(l => l.t)')
    check(tag + ' · paroles : « %s » : le son part, un gros bouton TAP, une touche par phrase, et retour à la liste' % q['rt'], tp == [True, True, 'First line of my song'] and all(x is not None for x in tl) and tl == sorted(tl) and ev(pg, 'S.step') == 4 and 'v-b' in pg.locator('.m3-lq').get_attribute('class'), [tp, tl])
    pg.locator('.m3-lq-rm').click(); pg.wait_for_timeout(400)
    check(tag + ' · paroles : « %s » les enlève de la vidéo et garde le texte dans le champ' % q['rm'], ev(pg, 'S.lyrics.mode') == 'none' and pg.evaluate(VISIBLE, '.m3-lq-t') and pg.locator('.m3-lq-t').input_value().startswith('First line'))
    pg.locator('#m3Sh_ly .m3-rd').click(); pg.wait_for_timeout(500)
    pg.evaluate('() => { __ev("exportOne()"); }'); pg.wait_for_selector('.sc-gofree', timeout=10000); pg.wait_for_timeout(800); pg.locator('.sc-gofree').click()
    pg.wait_for_function('() => __ev("S.done === true && !S.exporting")', timeout=240000); pg.wait_for_selector('.m4-same', timeout=20000); pg.wait_for_timeout(2500)
    shot(pg, 'ecran11-%s-%s' % (dev.replace(' ', ''), lang))
    sb = pg.evaluate("() => { const b = document.querySelector('#saveBtn'), s = getComputedStyle(b); return [s.backgroundColor, s.color]; }")
    check(tag + ' · 11 : « %s », « %s » en jaune' % (t['ready'], t['save']), norm(txt(pg, '.m4-of1h span')) == t['ready'] and t['save'] in norm(pg.locator('#saveBtn').inner_text()) and sb == ['rgb(255, 210, 63)', 'rgb(10, 13, 20)'], [txt(pg, '.m4-of1h span'), sb])
    check(tag + ' · 11 : « %s » sous le bouton, rien de coupé' % t['again'], txt(pg, '.m4-same') == t['again'] and pg.evaluate(VISIBLE, '.m4-same') and pg.evaluate("() => { const a = document.querySelector('#saveBtn').getBoundingClientRect(), b = document.querySelector('.m4-same').getBoundingClientRect(); return b.top >= a.bottom + 4 && b.left >= 0 && b.right <= innerWidth; }") and pg.evaluate('() => document.documentElement.scrollWidth <= document.documentElement.clientWidth'))
    check(tag + ' · 11 : « Post on TikTok » reste caché tant que TikTok n’a pas validé l’appli', not pg.evaluate(VISIBLE, '#ttkPub'))
    # ---- (7/12 15 h, the owner: « make a pack, trop timide » → idea A) the pack as a card on the end screen
    pk = pg.evaluate("() => { const e = document.querySelector('.m4-pk'), a = document.querySelector('.m4-same').getBoundingClientRect(), r = e.getBoundingClientRect(), g = e.querySelector('.m4-pk-go'); return { under: r.bottom <= a.top && e.querySelector('.m4-pk-f em').textContent === '×30', in: r.left >= 0 && r.right <= innerWidth, n: e.querySelectorAll('.m4-pk-f canvas').length, drawn: [...e.querySelectorAll('.m4-pk-f canvas')].every(c => { const d = c.getContext('2d').getImageData(40, 80, 1, 1).data; return d[3] === 255; }), bg: getComputedStyle(g).backgroundColor, tag: !g.querySelector('i').hidden }; }")
    check(tag + ' · 11 : la carte « %s » au-dessus de ce bouton, « ×30 » : 5 images de ses prises en éventail, « %s » en jaune, réservé à Creator Plus' % (q['pkT'], q['pkGo']), txt(pg, '.m4-pk b') == q['pkT'] and txt(pg, '.m4-pk small') == q['pkS'] and txt(pg, '.m4-pk-go span') == q['pkGo'] and pk == {'under': True, 'in': True, 'n': 5, 'drawn': True, 'bg': 'rgb(255, 210, 63)', 'tag': True}, [txt(pg, '.m4-pk b'), pk])
    pg.locator('.m4-pk-go').scroll_into_view_if_needed(); pg.wait_for_timeout(300); shot(pg, 'pack-%s-%s' % (dev.replace(' ', ''), lang))
    pg.locator('.m4-pk-go').click(); pg.wait_for_selector('.m4-pw', state='visible', timeout=10000); pg.wait_for_timeout(1200)
    ph = pg.evaluate("() => { const r = document.querySelector('.m4-ph').getBoundingClientRect(); return r.height / innerHeight; }")
    check(tag + ' · 11 : sans Creator Plus, ce bouton ouvre les offres (la vidéo finie reste derrière) ; le décor du haut des offres réduit d’un quart (%d %% de l’écran)' % round(ph * 100), ev(pg, 'S.done === true && !S.exporting') and 'plans_open' in sent and ph <= 0.32, [ev(pg, 'S.done'), ph])
    shot(pg, 'offres-%s-%s' % (dev.replace(' ', ''), lang))
    pg.locator('.m4-x').click(); pg.wait_for_timeout(900)
    a0 = ev(pg, '[S.song.name, S.segStart, S.segEnd]')
    # (23/12, owner) this button opens « Make a second one? »: new cuts of the same takes, or another part of the song
    pg.locator('.m4-same').click(force=True); pg.wait_for_timeout(900); two = pg.evaluate(VISIBLE, '#nxPop') and pg.evaluate(VISIBLE, '#nxCut'); pg.locator('#nxCut').click(); pg.wait_for_timeout(1200)
    check(tag + ' · 11 : ce bouton propose un deuxième snippet ; « autres coupes » garde le son et le passage, au montage', two and ev(pg, 'S.step === 4 && !S.done') and ev(pg, '[S.song.name, S.segStart, S.segEnd]') == a0, ev(pg, '[S.step, S.done]')); ev(pg, 'stop(true)')
    check(tag + ' : compteurs de l’accueil et du parcours toujours envoyés', all(n in sent for n in ('home_view', 'home_song', 'home_src_msg', 'home_src_voice', 'home_src_files', 'step_song', 'step_passage', 'step_preview', 'export_ok')), sent)
    check(tag + ' : aucune erreur', not errs, errs)
    ctx.close()


LQX = {'en': ['Earlier', 'Later', 'Delete'], 'fr': ['Plus tôt', 'Plus tard', 'Supprimer']}
LQ = {'en': {'h': 'Paste the lyrics of your part, then tap at the start of each line to put them on your voice.', 'ok': 'Place them by tapping', 'empty': 'Paste your lyrics first.', 'on': 'Your lyrics are on the video', 'ch': 'Change', 'rt': 'Place by tapping', 'rm': 'Remove',
             'pkT': 'Film once. Post all month.', 'pkS': '30 different snippets. 30 days of content. All from the takes you just filmed.', 'pkGo': 'Make my 30 videos'},
      'fr': {'h': 'Colle les paroles de ton passage, puis tape au début de chaque phrase pour les caler sur ta voix.', 'ok': 'Caler en tapant', 'empty': 'Colle d’abord tes paroles.', 'on': 'Tes paroles sont sur la vidéo', 'ch': 'Changer', 'rt': 'Caler en tapant', 'rm': 'Retirer',
             'pkT': 'Filme une fois. Poste tout le mois.', 'pkS': '30 snippets différents. 30 jours de contenu. Tout ça avec les prises que tu viens de filmer.', 'pkGo': 'Faire mes 30 vidéos'}}


# (7/12 15 h, the owner: « dès que j'enregistre 3 prises, une des prises est beaucoup plus foncée ») a take is shown from its
# original, then from its light copy: both must have the same light. A copy made darker on purpose (the tests' hook) is corrected.
MEAN = "(() => { const L = S.takes[0].live, c = L.cv, d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let s = 0, n = 0; for (let i = 0; i < d.length; i += 16){ s += 0.299 * d[i] + 0.587 * d[i+1] + 0.114 * d[i+2]; n++; } return [L.kind, s / n]; })()"
def run_copy_light(b, PW, base):
    for tint in (None, 0.72):
        ctx, pg, errs, sent = open_page(b, PW, base, 'en', 'iPhone 12', guide=True)
        if tint: pg.evaluate('window.__stalakCopyTint = %s' % tint)
        pg.set_input_files('#songFile', SONG); pg.wait_for_function('() => __ev("!!S.song")', timeout=60000); pg.wait_for_timeout(1200)
        ev(pg, 'go(2)'); pg.wait_for_timeout(500); ev(pg, 'proxyQueue.length = 0'); hold = pg.evaluate('() => { __ev("S.exporting = true"); }')
        pg.set_input_files('#takeFiles', os.path.join(PUBLIC, 'demo', 'example', 'take1.mp4')); pg.wait_for_function("() => __ev('S.takes.length === 1 && !!S.takes[0].live')", timeout=90000)
        ev(pg, 'showFrame(S.segStart + 1)'); pg.wait_for_timeout(900); o = ev(pg, MEAN)
        pg.evaluate('() => { __ev("S.exporting = false"); }')
        try: pg.wait_for_function("() => __ev('S.takes[0].live.kind === \"copy\"')", timeout=60000)
        except Exception: pass
        c = o
        for _ in range(8):
            ev(pg, 'showFrame(S.segStart + 1)'); pg.wait_for_timeout(600); c = ev(pg, MEAN)
            if c[0] == 'copy' and abs(c[1] - o[1]) <= 3: break
        said = [l for l in ev(pg, 'DIAG') if 'copie légère :' in l and 'prise 1' in l]
        want = 'corrigée à l’affichage' if tint else 'mêmes couleurs que l’original'
        check('prise sombre · copie légère %s : la prise a la même lumière depuis l’original (%.0f) et depuis sa copie (%.0f)%s' % ('assombrie exprès' if tint else 'normale', o[1], c[1], ', copie corrigée à l’affichage' if tint else ', rien à corriger'),
              o[0] == 'orig' and c[0] == 'copy' and abs(c[1] - o[1]) <= 3 and any(want in l for l in said) and not errs, [o, c, said, errs])
        ctx.close()


def run_lot4_signed(b, PW, base, lang):
    t = L4[lang]; tag = 'lot 4 · iPhone 12 %s, connecté' % lang
    ctx, pg, errs, sent = open_page(b, PW, base, lang, 'iPhone 12', guide=True)
    pg.wait_for_function("() => document.documentElement.classList.contains('lob') && document.querySelectorAll('#lob video').length === 3", timeout=30000); pg.wait_for_timeout(1200)
    shot(pg, 'ecran1-connecte-' + lang)
    check(tag + ' · 1 : le même accueil avec « %s », sans la ligne « sans inscription »' % t['hi'], norm(txt(pg, '#mhHiT')) == t['hi'] and txt(pg, '#lobH') == t['h'] and txt(pg, '#mhNew .mh-go span') == t['go'] and not pg.evaluate(VISIBLE, '#lobFree'), [txt(pg, '#mhHiT'), txt(pg, '#lobH')])
    check(tag + ' · 1 : tout tient au-dessus de la barre, sans Stats', pg.evaluate("() => { const top = document.querySelector('#tabBar').getBoundingClientRect().top; return ['#lobH', '#lob', '#mhNew .mh-go'].every(s => document.querySelector(s).getBoundingClientRect().bottom <= top + 1); }") and not pg.evaluate(VISIBLE, '#tabBar [data-tab="stats"]') and not errs, errs)
    ctx.close()


def main():
    site = os.path.join(tempfile.mkdtemp(prefix='stalak-sc-'), 'site'); shutil.copytree(PUBLIC, site)
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    from _probe import add_probe; add_probe(site)
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=site)); threading.Thread(target=srv.serve_forever, daemon=True).start()
    base = 'http://127.0.0.1:%d/' % srv.server_address[1]
    with sync_playwright() as PW:
        b = PW.chromium.launch()
        only = os.environ.get('SC_ONLY')   # SC_ONLY=4: the last lot alone (the whole test lasts about 15 minutes)
        if only != '4':
            for dev in ('iPhone 12', 'iPhone SE', 'desktop'):
                for lang in ('en', 'fr'): run(b, PW, base, lang, dev)
            run_no_trial(b, PW, base)
            run_real_export(b, PW, base)
            for dev in ('iPhone 12', 'iPhone SE'):
                for lang in ('en', 'fr'):
                    try: run_lot2(b, PW, base, lang, dev)
                    except Exception as e: check('lot 2 · %s %s : déroulé complet' % (dev, lang), False, str(e)[:300])
            run_lot2_computer(b, PW, base)
            for lang in ('en', 'fr'):
                try: run_lot3(b, PW, base, lang)
                except Exception as e: check('lot 3 · iPhone 12 %s : déroulé complet' % lang, False, str(e)[:300])
        song = long_song()
        for dev, lang in (('iPhone 12', 'en'), ('iPhone 12', 'fr'), ('iPhone SE', 'en')):
            try: run_lot4(b, PW, base, lang, dev, song)
            except Exception as e: check('lot 4 · %s %s : déroulé complet' % (dev, lang), False, str(e)[:300])
        for lang in ('en', 'fr'):
            try: run_lot4_signed(b, PW, base, lang)
            except Exception as e: check('lot 4 · connecté %s : déroulé complet' % lang, False, str(e)[:300])
        try: run_copy_light(b, PW, base)
        except Exception as e: check('prise sombre : déroulé complet', False, str(e)[:300])
        b.close()
    srv.shutdown()
    print('%d/%d' % (sum(results), len(results)))
    sys.exit(0 if all(results) else 1)


if __name__ == '__main__': main()
