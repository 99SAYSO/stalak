"""Test of the living sign-in (docs/handoff/chef-connexion-vivante.md, demo v2 validated by the owner on 2/12). Python
Playwright (chromium) on the test server:

    node tests/ui/cloud-server.mjs <built public/ folder> 8801 &
    python3 /abs/path/tests/ui/connexion_vivante_ui.py http://127.0.0.1:8801 [folder for screenshots]

Checked on an iPhone 12, in French and in English:
- someone never signed in on this phone lands on « Créer un compte »: the title « Crée ton compte, c'est gratuit », the
  three lines, « Continuer » inside the screen; someone who already had an account: « Content de te revoir »;
- the scene lives: six badges turn around the mascot (some in front of it, some behind), the snow falls;
- a tap in the field: only the scene, the field and the button stay, the bubble listens, the badges slow down; an address
  without @ (after a pause): « Il manque le @ », orange field; a right address: « Parfait ! », green field; the bubble
  never leaves the screen;
- a short screen (the keyboard): the scene keeps the full width and gets shorter, the field and the button stay visible;
- « Continuer »: the ice bursts (a picture, gone after a second), the keyboard goes to the password as before;
- the line of trust: the note of the reviews, and one sentence taken word for word from a real review, which changes;
- with « less motion »: nothing moves, the badges are there, the bubble still answers, no burst;
- nothing wider than the screen, no error in the page."""
import os, sys
os.environ.setdefault('PLAYWRIGHT_BROWSERS_PATH', '/opt/pw-browsers')
from playwright.sync_api import sync_playwright

BASE = sys.argv[1].rstrip('/')
SHOTS = sys.argv[2] if len(sys.argv) > 2 else None
results = []
T = {'fr': {'up': 'Crée ton compte, c’est gratuit', 'in': 'Content de te revoir', 'w': ['Des vidéos sans limite, même en gratuit', 'Un badge drop ? 24 h pour le garder', 'Ton profil d’artiste sur tous tes appareils'],
            'listen': 'Je t’écoute…', 'at': 'Il manque le @', 'ok': 'Parfait !', 'go': 'C’est parti !'},
     'en': {'up': 'Sign up, it’s free', 'in': 'Good to see you again', 'w': ['Unlimited videos, even on free', 'Dropped a badge? 24 h to keep it', 'Your artist profile on every device'],
            'listen': 'I’m listening…', 'at': 'The @ is missing', 'ok': 'Perfect!', 'go': 'Let’s go!'}}
BD = "() => [...document.querySelectorAll('.lg-bd')].map(b => { const r = b.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2, +getComputedStyle(b).zIndex, +getComputedStyle(b).opacity]; })"


def check(name, ok, info=''):
    results.append(bool(ok))
    print(('PASS ' if ok else 'FAIL ') + name + (('  — ' + str(info)) if info and not ok else ''), flush=True)


def vis(pg, sel):
    return pg.evaluate("s => { const e = document.querySelector(s); return !!e && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden'; }", sel)


def box(pg, sel):
    return pg.evaluate("s => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; }", sel)


def moved(pg, ms):
    a = pg.evaluate(BD); pg.wait_for_timeout(ms); b = pg.evaluate(BD)
    return sum(((x[0] - y[0]) ** 2 + (x[1] - y[1]) ** 2) ** .5 for x, y in zip(a, b))


def bub(pg):
    return pg.locator('#apLogin .m2-bub').inner_text().strip()


def page(b, PW, lang, calm=False, had=False):
    ctx = b.new_context(**PW.devices['iPhone 12'], locale='fr-FR' if lang == 'fr' else 'en-US', reduced_motion='reduce' if calm else 'no-preference')
    pg = ctx.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    pg.goto(BASE + ('/fr/' if lang == 'fr' else '/'), wait_until='load')
    pg.wait_for_function('window.StalakM && window.StalakM2', timeout=20000); pg.wait_for_timeout(700)
    if had: pg.evaluate("localStorage.setItem('stalak:hadAcct', '1')")
    pg.tap('#tabBar [data-tab=account]'); pg.wait_for_selector('#apLogin:not([hidden]) .m2-scene', timeout=8000); pg.wait_for_timeout(1800)
    return ctx, pg, errs


def alive(b, PW, lang):
    tag = 'iPhone 12 ' + lang; t = T[lang]
    ctx, pg, errs = page(b, PW, lang)
    H = pg.evaluate('innerHeight'); Wd = pg.evaluate('innerWidth')
    title = pg.locator('.m2-lt').inner_text().replace('\n', ' ').strip()
    lines = [x.strip() for x in pg.locator('.lg-why li').all_inner_texts()]
    check(tag + ' : jamais connecté ici : « Créer un compte », titre « %s » et ses 3 lignes' % t['up'], vis(pg, '#apUpMail') and not vis(pg, '#apInMail') and title == t['up'] and lines == t['w'], (title, lines))
    cb = box(pg, '#apUpF .m2-cont'); fb = box(pg, '#apUpMail'); lb = box(pg, '.lg-why')
    check(tag + ' : « Continuer » tient dans l’écran, et la liste ne touche pas le champ (12 px au moins)', cb and cb[3] <= H and fb[1] - lb[3] >= 12, (cb, fb, lb, H))
    bd = pg.evaluate(BD)
    check(tag + ' : 6 badges autour de la mascotte, certains devant elle et d’autres derrière', len(bd) == 6 and all(x[3] > .9 for x in bd) and {x[2] for x in bd} == {1, 3}, bd)
    free = moved(pg, 500)
    fl = "() => [...document.querySelectorAll('#apLogin .m2-fl')].map(f => f.getBoundingClientRect().top)"
    f0 = pg.evaluate(fl); pg.wait_for_timeout(400); f1 = pg.evaluate(fl)
    check(tag + ' : ça vit : les badges tournent et la neige tombe', free > 40 and sum(1 for a, c in zip(f0, f1) if abs(a - c) > 2) >= 15, (free,))
    if SHOTS: pg.screenshot(path=os.path.join(SHOTS, 'vivante-%s-1.png' % lang))
    # a tap in the field
    pg.tap('#apUpMail'); pg.wait_for_timeout(700)
    slow = moved(pg, 500)
    check(tag + ' : dans le champ : il ne reste que la scène, le champ et le bouton ; la bulle « %s »' % t['listen'],
          pg.evaluate("document.documentElement.classList.contains('lg-typing')") and not vis(pg, '.m2-lt') and not vis(pg, '.lg-why') and vis(pg, '#apUpMail') and vis(pg, '#apUpF .m2-cont') and bub(pg) == t['listen'], bub(pg))
    check(tag + ' : pendant la saisie, les badges ralentissent', slow < free * .7, (free, slow))
    pg.type('#apUpMail', 'clement.saysogmail.com', delay=15); pg.wait_for_timeout(250)
    early = bub(pg); pg.wait_for_timeout(1100)
    bb = box(pg, '#apLogin .m2-bub')
    check(tag + ' : sans @ : rien pendant qu’on tape, puis « %s » et le champ orange ; la bulle reste dans l’écran' % t['at'],
          early == t['listen'] and bub(pg) == t['at'] and pg.evaluate("document.querySelector('#apUpMail').classList.contains('lg-warn')") and bb[0] >= 0 and bb[2] <= Wd, (early, bub(pg), bb))
    if SHOTS: pg.screenshot(path=os.path.join(SHOTS, 'vivante-%s-2.png' % lang))
    pg.fill('#apUpMail', 'clement.sayso@gmail.com'); pg.wait_for_timeout(500)
    check(tag + ' : adresse juste : « %s » et le champ vert' % t['ok'], bub(pg) == t['ok'] and pg.evaluate("(e => e.classList.contains('lg-ok') && !e.classList.contains('lg-warn'))(document.querySelector('#apUpMail'))"), bub(pg))
    # the keyboard: a short screen
    pg.set_viewport_size({'width': Wd, 'height': 430}); pg.wait_for_timeout(600)
    sb = box(pg, '#apLogin .m2-scene'); fb = box(pg, '#apUpMail'); cb = box(pg, '#apUpF .m2-cont')
    check(tag + ' : écran court (clavier) : la scène garde toute la largeur et raccourcit, le champ et le bouton restent visibles',
          sb[0] <= 0 and sb[2] >= Wd and sb[3] - sb[1] <= 236 and sb[3] - sb[1] >= 120 and fb[1] >= sb[3] and cb[3] <= 430, (sb, fb, cb))
    if SHOTS: pg.screenshot(path=os.path.join(SHOTS, 'vivante-%s-3.png' % lang))
    pg.set_viewport_size({'width': Wd, 'height': H}); pg.wait_for_timeout(500)
    # « Continuer »
    pg.tap('#apUpF .m2-cont'); pg.wait_for_timeout(120)
    ghost = pg.locator('.lg-shards .lg-ghost').count(); pieces = pg.locator('.lg-shards > i').count(); said = bub(pg)
    pg.wait_for_timeout(1500)
    check(tag + ' : « Continuer » : la glace éclate (image du bouton + morceaux), « %s », puis tout est rangé' % t['go'], ghost == 1 and pieces >= 15 and said == t['go'] and pg.locator('.lg-shards').count() == 0, (ghost, pieces, said))
    check(tag + ' : la suite du même formulaire arrive, le clavier sur le mot de passe', vis(pg, '#apUpPw') and vis(pg, '#apUpF .ap-go') and not vis(pg, '#apUpF .m2-cont') and pg.evaluate('document.activeElement.id') == 'apUpPw')
    pg.evaluate('document.activeElement.blur()'); pg.wait_for_timeout(900)
    check(tag + ' : clavier fermé : le titre revient, avec la phrase « pas besoin de compte pour faire tes vidéos »', not pg.evaluate("document.documentElement.classList.contains('lg-typing')") and vis(pg, '.m2-lt') and vis(pg, '.ap-noacct'))
    check(tag + ' : rien ne dépasse de l’écran, aucune erreur', pg.evaluate('document.documentElement.scrollWidth <= innerWidth + 1') and not errs, errs)
    ctx.close()


def trust(b, PW, lang):
    tag = 'iPhone 12 ' + lang + ' (confiance)'; t = T[lang]
    ctx, pg, errs = page(b, PW, lang, had=True)
    title = pg.locator('.m2-lt').inner_text().replace('\n', ' ').strip()
    check(tag + ' : déjà eu un compte ici : « Se connecter », titre « %s », sans les 3 lignes' % t['in'], vis(pg, '#apInMail') and title == t['in'] and not vis(pg, '.lg-why'), title)
    tr = pg.locator('.lg-tr').inner_text().strip(); mean = pg.evaluate("parseFloat(document.querySelector('#heroProof').dataset.mean)")
    note = ('%.1f' % mean).replace('.', ',' if lang == 'fr' else '.') + '/5'
    check(tag + ' : la note des avis de la page (%s)' % note, vis(pg, '.lg-tr') and '★' in tr and note in tr, tr)
    rv = pg.locator('.lg-rv').inner_text().strip()
    real = pg.evaluate("s => [...document.querySelectorAll('.rv-list li')].some(li => { const q = li.querySelector('blockquote').textContent, w = li.querySelector('.rv-who').textContent.split('·')[0].trim(); const m = s.match(/^[«“]\\s?(.+?)\\s?[»”] — (.+)$/); return !!m && q.includes(m[1]) && m[2] === w; })", rv)
    check(tag + ' : un avis : une phrase prise mot pour mot dans un vrai avis, avec son pseudo', vis(pg, '.lg-rv') and real, rv)
    pg.wait_for_timeout(4300); rv2 = pg.locator('.lg-rv').inner_text().strip()
    check(tag + ' : les avis défilent tout seuls', rv2 != rv and len(rv2) > 10, (rv, rv2))
    pg.locator('#apBack').tap(); pg.wait_for_timeout(900)
    check(tag + ' : fermer : l’accueil revient, aucune erreur', not vis(pg, '#acctPage') and not errs, errs)
    ctx.close()


def calm(b, PW):
    tag = 'iPhone 12 fr (moins d’animations)'; t = T['fr']
    ctx, pg, errs = page(b, PW, 'fr', calm=True)
    bd = pg.evaluate(BD)
    check(tag + ' : rien ne bouge, les 6 badges sont là autour de la mascotte', len(bd) == 6 and all(x[3] > .9 for x in bd) and moved(pg, 600) < 1, bd)
    pg.tap('#apUpMail'); pg.wait_for_timeout(300); pg.fill('#apUpMail', 'clement.sayso@gmail.com'); pg.wait_for_timeout(300)
    check(tag + ' : la bulle répond quand même (« %s »)' % t['ok'], bub(pg) == t['ok'])
    pg.tap('#apUpF .m2-cont'); pg.wait_for_timeout(150)
    check(tag + ' : « Continuer » : pas d’éclat, la suite du formulaire tout de suite', pg.locator('.lg-shards').count() == 0 and vis(pg, '#apUpPw') and not errs, errs)
    ctx.close()


with sync_playwright() as PW:
    b = PW.chromium.launch()
    for lang in ('fr', 'en'): alive(b, PW, lang); trust(b, PW, lang)
    calm(b, PW)
    b.close()
print('\n%d/%d' % (sum(results), len(results)))
sys.exit(0 if all(results) else 1)
