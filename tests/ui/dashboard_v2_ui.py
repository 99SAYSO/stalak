"""Tableau de bord v2 (Comptes, 3/12): the real page (/admin/, fake database of the test server) and its demo (/admin-demo/).
Every tab on a computer and a phone: no page error (strict CSP), nothing wider than the screen, no « Chargement » left, no
error message; a filter asks the server again and shows itself; the first dashboard is still whole at /admin/v1/.
Run: node tests/ui/server.mjs $PWD/public 8791 & python3 tests/ui/dashboard_v2_ui.py http://localhost:8791"""
import sys
from playwright.sync_api import sync_playwright

BASE = sys.argv[1].rstrip('/')
TABS = ['overview', 'journey', 'money', 'versions', 'acq', 'ret', 'quality', 'behav', 'users', 'where']
ok = fail = 0
def check(name, cond, extra=''):
    global ok, fail
    if cond: ok += 1; print('PASS', name)
    else: fail += 1; print('FAIL', name, extra)

with sync_playwright() as p:
    b = p.chromium.launch()
    seeded = False
    for mode in ['demo', 'real']:
        for vw, (w, h) in [('ordinateur', (1280, 900)), ('téléphone', (390, 844))]:
            pg = b.new_page(viewport={'width': w, 'height': h})
            errs = []
            pg.on('pageerror', lambda e: errs.append(str(e)))
            pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' and 'Failed to load resource' not in m.text else None)
            if mode == 'real':
                if not seeded: pg.goto(BASE + '/__test/seed-dashboard'); seeded = True
                pg.goto(BASE + '/__test/admin-login?to=v2'); url = BASE + '/admin/'
            else: url = BASE + '/admin-demo/'
            pg.goto(url); pg.wait_for_selector('.tiles', timeout=8000)
            for t in TABS:
                pg.evaluate('t => { location.hash = t }', t); pg.wait_for_timeout(700)
                txt = pg.inner_text('#main')
                sel = pg.get_attribute('#tabs [aria-selected=true]', 'data-t')
                wide = pg.evaluate('() => document.documentElement.scrollWidth - innerWidth')
                check(f'{mode} · {vw} · {t} : affiché', sel == t and 'Chargement' not in txt and 'Pas de réponse' not in txt and 'pas pu' not in txt, txt[:160])
                check(f'{mode} · {vw} · {t} : rien de plus large que l’écran', wide <= 1, wide)
            # 5/12: « Mes versements » in « Argent »: totals only, the next payout, the months
            pg.evaluate("() => { location.hash = 'money' }"); pg.wait_for_timeout(900)
            mt = pg.inner_text('#main')
            check(f'{mode} · {vw} : carte Mes versements', 'Mes versements' in mt and 'Prochain versement' in mt and '@' not in mt.split('Mes versements')[1].split('Relire Paddle')[0], mt[:300])
            if mode == 'demo':
                check(f'demo · {vw} : versé, en route, seuil', 'versé' in mt and 'en route' in mt and 'seuil minimum de Paddle' in mt)
            # 3/12: « Exports qui plantent » in « Exports et qualité », and its details (« Taille des prises »)
            pg.evaluate("() => { location.hash = 'quality' }"); pg.wait_for_timeout(700)
            qt = pg.inner_text('#main')
            check(f'{mode} · {vw} : carte Exports qui plantent', 'Exports qui plantent' in qt and (mode == 'real' or 'Taux de plantage' in qt), qt[-300:])
            if mode == 'demo':
                pg.click('#xsplit button[data-x=res]'); pg.wait_for_timeout(300)
                check(f'demo · {vw} : plantages selon la taille des prises', 'plus (4K…)' in pg.inner_text('#main'))
            # 3/12: the editing screen (App's counters) in « Parcours »
            pg.evaluate("() => { location.hash = 'journey' }"); pg.wait_for_timeout(700)
            jt = pg.inner_text('#main')
            check(f'{mode} · {vw} : carte Écran de montage', 'Écran de montage' in jt and (mode == 'real' or 'plein écran ouvert 53 fois' in jt), jt[-300:])
            # 7/12: « suivi par projet » (Sprint conversion) in « Parcours »: the 8 steps, from the real route (demo: made-up projects)
            check(f'{mode} · {vw} : carte Projets du son à l’export', 'Projets : du son à l’export' in jt and (mode == 'real' or ('Synchro finie' in jt and 'Export réussi' in jt and 'projets commencés' in jt)), jt[-400:])
            if mode == 'demo':
                pg.screenshot(path=f'/tmp/projets-{vw}.png', full_page=True)
            check(f'{mode} · {vw} : aucune erreur dans la page', not errs, errs[:3])
            # 3/12: « Partenaires » in Acquisition: the 5 Discord servers and 12k; a new one added from the card (no redeploy)
            pg.evaluate("() => { location.hash = 'acq' }"); pg.wait_for_timeout(800)
            txt = pg.inner_text('#main')
            check(f'{mode} · {vw} : carte Partenaires', 'Partenaires' in txt and 'COA Song Wars' in txt and 'Prettifun' in txt and '12Thousand' in txt, txt[-400:])
            if vw == 'ordinateur':
                pg.evaluate("() => { document.getElementById('pForm').closest('details').open = true }")
                pg.fill('#pForm [name=ref]', 'testsrv'); pg.fill('#pForm [name=name]', 'Serveur Test'); pg.fill('#pForm [name=code]', 'TEST')
                pg.click('#pForm button'); pg.wait_for_timeout(900)
                check(f'{mode} : partenaire ajouté depuis la carte', 'Serveur Test' in pg.inner_text('#main'))
            if mode == 'real' and vw == 'ordinateur':
                pg.evaluate("() => { location.hash = 'acq' }"); pg.wait_for_timeout(300)
                with pg.expect_response(lambda r: '/api/admin/v2?' in r.url and 'device=android' in r.url) as resp:
                    pg.select_option('#fDevice', 'android')
                check('filtre : le serveur est redemandé avec le filtre', resp.value.status == 200)
                pg.wait_for_timeout(400)
                check('filtre : il est affiché', 'filtre : Android' in pg.inner_text('#main'))
                pg.evaluate("() => { location.hash = 'overview' }"); pg.wait_for_timeout(300)
                check('filtre : essais « non filtrable »', 'non filtrable' in pg.inner_text('#main'))
                r = pg.goto(BASE + '/admin/v1/')
                check('l’ancien tableau reste à /admin/v1/', r.status == 200 and 'Accueil' in pg.content())
            pg.close()
    b.close()
print(f'\n{ok}/{ok + fail}')
sys.exit(1 if fail else 0)
