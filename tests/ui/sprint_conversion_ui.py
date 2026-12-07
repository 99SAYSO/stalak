"""Test of the « Sprint conversion » (lots 1 to 3) (7/12/2026, docs/handoff/chef-sprint-conversion.md; src/sprint.js, src/mobile4.js, src/app.js).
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
            'most': 'Most popular', 'pm': '$7.99/mo', 'ckP': ['Unlimited exports', 'No watermark'], 'week': 'Start my free week', 'getPro': 'Get Pro',
            'fine': '7 days free then $7.99/month. Auto-renews until canceled.', 'legalM': 'Then $7.99/month from %s unless you cancel. Cancel anytime.',
            'legalY': 'Then $49.99/year from %s unless you cancel. Cancel anytime.', 'paidM': '$7.99 a month. Cancel anytime online.', 'all': 'See all plans',
            'rcT': 'How your free week works', 'rowsM': ['Today: $0.00', 'Before %s: a reminder email', '%s: $7.99 for 1 month', 'Card needed, not charged today', 'Cancel in 2 taps'],
            'rowsY': ['Today: $0.00', 'Before %s: a reminder email', '%s: $49.99 for 1 year', 'Card needed, not charged today', 'Cancel in 2 taps'],
            'rcGo': 'Continue to payment', 'rcBack': 'Back to my video', 'pwRc': [['Today', '$0.00'], ['%s, then every year', '$49.99']], 'keep': 'Keep the free version'},
     'fr': {'expT': 'Exporte ton snippet', 'free': 'Gratuit', 'z': '0 $', 'ckF': ['Exports illimités', 'Avec le filigrane Stalak'], 'goFree': 'Exporter gratuitement',
            'most': 'Le plus choisi', 'pm': '7,99 $/mois', 'ckP': ['Exports illimités', 'Sans filigrane'], 'week': 'Commencer ma semaine gratuite', 'getPro': 'Prendre Pro',
            'fine': '7 jours gratuits puis 7,99 $/mois. Renouvelé automatiquement jusqu’à l’annulation.', 'legalM': 'Puis 7,99 $/mois dès le %s, sauf si tu annules. Annulable à tout moment.',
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


def open_page(b, PW, base, lang, dev, eligible=True, guide=False):
    kw = dict(PW.devices[dev]) if dev != 'desktop' else {'viewport': {'width': 1280, 'height': 800}}
    ctx = b.new_context(**kw, locale='fr-FR' if lang == 'fr' else 'en-US'); ctx.add_init_script(('window.__stalakGuideOn = 1; ' if guide else '') + INIT)
    cfg = {'paddle': {'environment': 'sandbox', 'clientToken': 'test_x', 'prices': PRICES}, 'plans': PLANS, 'trial': {'days': 7, 'plans': ['pro'], 'offers': ['pro:month', 'pro:year', 'creator:month', 'creator:year']}}
    me = {'user': {'id': 'u_free', 'email': 'a@example.com', 'displayName': 'sayso'}, 'entitlements': {'plan': 'free', 'features': [], 'limits': {}, 'trialEligible': eligible}}
    sent = []

    def api(r):
        path = r.request.url.split('?')[0]
        j = lambda o: r.fulfill(status=200, content_type='application/json', body=json.dumps(o))
        if path.endswith('/api/me'): return j(me)
        if path.endswith('/api/config'): return j(cfg)
        if path.endswith('/api/event'):
            try: sent.append(json.loads(r.request.post_data or '{}').get('name'))
            except Exception: pass
        return r.fulfill(status=204, body='')
    ctx.route('**/api/**', api)
    pg = ctx.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    pg.goto(base + ('fr/' if lang == 'fr' else ''), wait_until='load', timeout=120000)
    pg.wait_for_function('() => typeof window.__ev === "function" && window.StalakM && window.StalakSprint && __ev("!!(ACCT && ACCT.state.user)")', timeout=60000, polling=200)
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
    check(tag + ' · 8 : sous le bouton, la phrase de l’essai et la ligne légale (montant, date)', texts(pg, '.sc-pro .sc-fine') == [t['fine'], t['legalM'] % d], texts(pg, '.sc-pro .sc-fine'))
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
L2 = {'en': {'k': 'Step 2 of 3', 'h': 'Add your takes', 'film': 'Film now', 'gal': 'My gallery', 'make': 'Make my snippet', 'opt': 'Optional', 'b1': '1 take added. Add 1 more!',
             'bs': 'Syncing your takes to the beat…', 'ok': '2 takes ready. You’re good to go!', 'syT': 'Syncing your takes to the beat', 'syB': 'Nothing to do. Your preview opens by itself in a few seconds.',
             'rows': ['Take 1 · Ready', 'Take 2 · 62%'], 'tools': ['Cuts', 'Filters', 'Lyrics', 'Remix', 'Format'], 'exp': 'Export my video'},
      'fr': {'k': 'Étape 2 sur 3', 'h': 'Ajoute tes prises', 'film': 'Filmer', 'gal': 'Ma galerie', 'make': 'Créer mon snippet', 'opt': 'Facultatif', 'b1': '1 prise ajoutée. Encore 1 !',
             'bs': 'On cale tes prises sur le rythme…', 'ok': '2 prises prêtes. C’est parti !', 'syT': 'On cale tes prises sur le rythme', 'syB': 'Rien à faire. Ton aperçu s’ouvre tout seul dans quelques secondes.',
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
    side = pg.evaluate("() => { const a = document.querySelector('#recOpen').getBoundingClientRect(), b = document.querySelector('.m3-gal').getBoundingClientRect(); return Math.abs(a.top - b.top) < 2 && a.right <= b.left && a.height >= 44 && b.height >= 44; }")
    check(tag + ' · 4 : « %s » et « %s », deux boutons séparés côte à côte' % (t['film'], t['gal']), txt(pg, '#recOpen .m3-rl') == t['film'] and txt(pg, '.m3-gal') == t['gal'] and side, [txt(pg, '#recOpen .m3-rl'), txt(pg, '.m3-gal'), side])
    check(tag + ' · 4 : 3 places, « %s » grisé tant qu’il n’y a pas 2 prises' % t['make'], pg.evaluate(PLACES) == 3 and n2.is_disabled() and txt(pg, '#next2') == t['make'], [pg.evaluate(PLACES), txt(pg, '#next2')])
    shot(pg, 'ecran4-%s-%s' % (dev.replace(' ', ''), lang))
    pg.set_input_files('#takeFiles', takes[0]); pg.wait_for_function("() => __ev('readyTakes().length === 1')", timeout=90000); pg.wait_for_timeout(800)
    check(tag + ' · 4 : 1 prise : « %s », le bouton attend toujours' % t['b1'], txt(pg, '.m3-bn') == t['b1'] and n2.is_disabled() and pg.evaluate(PLACES) == 3, txt(pg, '.m3-bn'))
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
    check(tag + ' · 5 → 7 : prises déjà calées : « %s » ouvre le montage tout de suite, sans écran d’attente' % t['make'], ev(pg, 'S.step') == 4 and pg.locator('.sc-sy').count() == 0 and sent.count('preview_auto') == 1)
    check(tag + ' : aucune erreur', not errs, errs)
    ctx.close()


def run_lot2_computer(b, PW, base):
    ctx, pg, errs, sent = open_page(b, PW, base, 'en', 'desktop')
    pg.set_input_files('#songFile', SONG); pg.wait_for_function('() => __ev("!!S.song")', timeout=60000); pg.wait_for_timeout(1200)
    ev(pg, 'go(2)'); pg.wait_for_timeout(800)
    check('lot 2 · ordinateur (1280 px) : l’étape des prises ne change pas (« Film 2 takes to continue », pas d’écran d’attente), pas de défilement sur le côté',
          txt(pg, '#next2') == 'Film 2 takes to continue' and pg.locator('#next2').is_disabled() and pg.locator('.m3-bn').count() == 0 and pg.evaluate('() => document.documentElement.scrollWidth <= document.documentElement.clientWidth') and not errs, [txt(pg, '#next2'), errs])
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
    check(tag + ' · 10 : compteur export_light_ok ; l’aperçu revient à sa taille (1080 × 1920)', sent.count('export_light_ok') == 1 and ev(pg, 'W === 1080 && H === 1920 && view.width === 540'), [sent.count('export_light_ok'), ev(pg, '[W, H, view.width]')])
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


def main():
    site = os.path.join(tempfile.mkdtemp(prefix='stalak-sc-'), 'site'); shutil.copytree(PUBLIC, site)
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    from _probe import add_probe; add_probe(site)
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=site)); threading.Thread(target=srv.serve_forever, daemon=True).start()
    base = 'http://127.0.0.1:%d/' % srv.server_address[1]
    with sync_playwright() as PW:
        b = PW.chromium.launch()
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
        b.close()
    srv.shutdown()
    print('%d/%d' % (sum(results), len(results)))
    sys.exit(0 if all(results) else 1)


if __name__ == '__main__': main()
