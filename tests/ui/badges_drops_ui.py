"""Test of the badges to collect (drops), docs/handoff/chef-badges-drops.md and docs/handoff/app-badges-appel.md (2/12).
Python Playwright.

    python3 /abs/path/tests/ui/badges_drops_ui.py <built public/ folder> [folder for screenshots]

1. The list: 12 badges (4 départ, 4 commun, 2 rare, 1 épique, 1 légendaire); the page's own draw follows the rules
   (1 export in 3, then 65 / 25 / 8 / 2 %), never a départ badge.
2. No account, free: the dropped badge is on the video (this one only), the end screen says « passe Pro pour le garder »
   with one button to Pro; the next video gets a départ badge again.
3. Free account: the server's draw (ACCT.dropBadge, Comptes: docs/handoff/compte-badges.md), once, before the video is
   made (it carries the badge), nothing kept.
4. Pro: the server draws once the export worked, the drop goes to the collection, the end screen says so; in « Format » the badge is no longer a
   silhouette and can be chosen; a badge not dropped stays a silhouette with its rarity and cannot be chosen.
5. An error: nothing shown; the server too slow for a free account (2.5 s): the export goes on, no drop.
iPhone (390 px) FR and computer EN; no error in the page."""
import functools, http.server, json, os, shutil, sys, tempfile, threading, time
os.environ.setdefault('PLAYWRIGHT_BROWSERS_PATH', '/opt/pw-browsers')
from playwright.sync_api import sync_playwright

PUBLIC = os.path.abspath(sys.argv[1])
SHOTS = sys.argv[2] if len(sys.argv) > 2 else None
results = []
OPUS = "pickAudioConfig = async sr => ({ codec: 'opus', sampleRate: sr, numberOfChannels: 2, bitrate: 128000 })"
SPY = "window.__wm = [], (() => { const d = wmDraw; wmDraw = function(c, t, lw, lh){ const m = S.exporting ? wmExpMark() : wmMark(); window.__wm.push({ id: m && m.id, ex: !!S.exporting }); return d.apply(this, arguments); }; })(), 0"
T = {'fr': {'free': 'passe Pro dans les 24 h pour le garder', 'kept': 'Ajouté à ta collection', 'keep': 'Garder ce badge', 'locked': 'Pas encore drop',
            'anon': 'Crée un compte pour garder les prochains', 'signup': 'Créer mon compte', 'left': 'Encore 23 h', 'rates': '/fr/taux-de-drop'},
     'en': {'free': 'go Pro within 24 h to keep it', 'kept': 'Added to your collection', 'keep': 'Keep this badge', 'locked': 'Not dropped yet',
            'anon': 'Create an account to keep the next ones', 'signup': 'Create my account', 'left': '23 h', 'rates': '/drop-rates'}}


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass


def check(name, ok, info=''):
    results.append(bool(ok))
    print(('PASS ' if ok else 'FAIL ') + name + (('  — ' + str(info)) if info and not ok else ''))


def ev(pg, code):
    return pg.evaluate('s => __ev(s)', code)


def shot(pg, name):
    if SHOTS:
        try: pg.evaluate("() => { const c = document.querySelector('#dropCard'); if (c && !c.hidden) c.scrollIntoView({ block: 'center' }); }"); pg.wait_for_timeout(1200)
        except Exception: pass
        try: pg.screenshot(path=os.path.join(SHOTS, name))
        except Exception: pass


def setup(b, base, lang, phone, PW, api):
    opts = dict(PW.devices['iPhone 12']) if phone else {'viewport': {'width': 1280, 'height': 860}}
    ctx = b.new_context(**opts, locale='en-US' if lang == 'en' else 'fr-FR')
    ctx.add_init_script('window.__stalakM2on = window.__stalakM3on = window.__stalakM4on = window.__stalakM5on = 1;')
    def badges(route):
        path = route.request.url.split('/api/badges/')[1]; body = json.loads(route.request.post_data or '{}')
        api['calls'].append((path, body.get('exportId')))
        r = api.get(path)
        if r == 'slow': time.sleep(4); route.fulfill(status=200, content_type='application/json', body='{"drop":{"id":"couronne","rarete":"legendaire"}}'); return
        if r is None: route.fulfill(status=404, body=''); return
        route.fulfill(status=200, content_type='application/json', body=json.dumps(r))
    ctx.route('**/api/badges/**', badges)
    ctx.route('**/api/**', lambda r: r.fallback() if '/api/badges/' in r.request.url else r.fulfill(status=204, body=''))
    pg = ctx.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    pg.goto(base + ('' if lang == 'en' else 'fr/'), wait_until='load', timeout=120000); pg.wait_for_function('window.__ev && window.MP4Box', timeout=60000)
    pg.locator('#demoBtn:visible, #heroDemo:visible, #mhEx:visible').first.click(); pg.wait_for_function('() => __ev("S.step === 4 && S.cuts.length > 0")', timeout=180000)
    pg.wait_for_timeout(600); ev(pg, 'store.set(PP_KEY, 1), ' + OPUS); ev(pg, 'S.segEnd = Math.min(S.segEnd, S.segStart + 6)'); ev(pg, SPY)
    return ctx, pg, errs


def export(pg):
    ev(pg, 'S.done = false, window.__wm = [], 0'); pg.evaluate('() => { __ev("exportOne()"); }')
    pg.wait_for_function('() => __ev("S.done === true && !S.exporting")', timeout=300000); pg.wait_for_timeout(1500)
    marks = ev(pg, 'window.__wm.filter(x => x.ex).map(x => x.id)')
    card = pg.evaluate("() => { const c = document.querySelector('#dropCard'); return c && !c.hidden && c.getClientRects().length ? { t: c.innerText, go: !c.querySelector('.dc-go').hidden, rates: c.querySelector('.dc-rates').getAttribute('href') } : null; }")
    return marks, card


def back(pg):
    ev(pg, 'doneHide(), go(4), 0'); pg.wait_for_timeout(500)


def run(b, base, lang, phone, PW):
    tag = ('iPhone ' if phone else 'ordinateur ') + lang; t = T[lang]; api = {'calls': []}
    ctx, pg, errs = setup(b, base, lang, phone, PW, api)
    # 1. the list and the page's own draw
    if lang == 'fr':
        rar = ev(pg, "BADGES.reduce((o, b) => (o[b.rare] = (o[b.rare] || 0) + 1, o), {})")
        check('12 badges : 4 de départ, 4 communs, 2 rares, 1 épique, 1 légendaire', rar == {'depart': 4, 'commun': 4, 'rare': 2, 'epique': 1, 'legendaire': 1}, rar)
        st = ev(pg, "(() => { const n = 60000, c = { none: 0 }; for (let i = 0; i < n; i++){ const d = badgeRollHere(); const k = d ? badgeOf(d.id).rare : 'none'; c[k] = (c[k] || 0) + 1; } return c; })()")
        n = 60000.0; dropped = n - st['none']
        ok = abs(dropped / n - 1 / 3) < 0.012 and abs(st.get('commun', 0) / dropped - .65) < .02 and abs(st.get('rare', 0) / dropped - .25) < .02 and abs(st.get('epique', 0) / dropped - .08) < .012 and abs(st.get('legendaire', 0) / dropped - .02) < .006 and 'depart' not in st
        check('tirage de la page : 1 export sur 3, puis 65 / 25 / 8 / 2 %, jamais un badge de départ', ok, st)
    # 2. no account, free: forced drop
    ev(pg, "window.__rh = badgeRollHere, badgeRollHere = () => ({ id: 'grillz', rarete: 'rare' }), 0")
    marks, card = export(pg)
    check(tag + ' sans compte : le badge tombé (Grillz) est sur la vidéo', marks and all(m == 'grillz' for m in marks), marks[:3])
    check(tag + ' sans compte : « %s », bouton « %s », lien vers les chances' % (t['anon'], t['signup']), card and t['anon'] in card['t'] and card['go'] and t['signup'] in card['t'] and card['rates'] == t['rates'], card)
    shot(pg, 'drop-gratuit-%s.png' % lang)
    ev(pg, "window.__lock = null, (() => { lockOpen = w => { window.__lock = w; }; })(), 0")
    pg.locator('#dropCard .dc-go').click(); check(tag + ' sans compte : « %s » ouvre la création de compte (Pro)' % t['signup'], ev(pg, 'window.__lock') == 'nowm')
    back(pg); ev(pg, "badgeRollHere = () => null, 0")
    marks, card = export(pg)
    check(tag + ' sans compte : la vidéo suivante reprend un badge de départ, pas de carte', marks and all(m in ('glace', 'dollars', 'spirale') for m in marks) and card is None, (marks[:2], card))
    back(pg)
    # 3. free account: the server draws (ACCT.dropBadge, Comptes), at the start, for this video only
    ev(pg, "ACCT.state.user = Object.assign({}, ACCT.state.user || {}, { id: 'u_test', email: 'test@example.com' }), Object.assign(ACCT.state, { badges: { starter: [], owned: [], keep: false } }), 0")
    ev(pg, """window.__calls = [], window.__resp = { drop: { id: 'couronne', rarity: 'legendaire', isNew: true, kept: false }, pendingUntil: new Date(Date.now() + 864e5 - 30000).toISOString() },
      ACCT.dropBadge = async id => { window.__calls.push({ id, exporting: !!S.exporting, made: !!(S.expX && S.expX.st === 'file') }); if (window.__resp === 'throw') throw new Error('réseau');
        if (window.__resp === 'slow') return new Promise(() => {}); const r = window.__resp;
        if (r && r.drop && r.drop.kept && !ACCT.state.badges.owned.includes(r.drop.id)) ACCT.state.badges.owned.push(r.drop.id); return r; }, 0""")
    marks, card = export(pg)
    calls = ev(pg, 'window.__calls')
    check(tag + ' compte gratuit : un seul appel, avant de fabriquer la vidéo, id de 32 caractères', len(calls) == 1 and not calls[0]['made'] and len(calls[0]['id']) == 32, calls)
    check(tag + ' compte gratuit : la Couronne (légendaire) sur cette vidéo, « %s », compte à rebours, « %s »' % (t['free'], t['keep']), marks and all(m == 'couronne' for m in marks) and card and t['free'] in card['t'] and t['left'] in card['t'] and t['keep'] in card['t'] and card['rates'] == t['rates'], (marks[:2], card))
    shot(pg, 'drop-compte-gratuit-%s.png' % lang)
    back(pg)
    # 4. Pro: drawn once the export worked, kept in the collection
    ev(pg, "can = f => true, Object.assign(ACCT.state.badges, { starter: ['glace', 'gun', 'dollars', 'spirale'], owned: [], keep: true }), wmUI(), window.__calls = [], 0")
    ev(pg, "window.__resp = { drop: { id: 'vener', rarity: 'rare', isNew: true, kept: true } }, 0")
    marks, card = export(pg)
    calls = ev(pg, 'window.__calls')
    check(tag + ' Pro : l’appel part une fois la vidéo faite, une fois', len(calls) == 1 and calls[0]['made'], calls)
    check(tag + ' Pro : aucun badge sur la vidéo (aucun par défaut), « %s »' % t['kept'], not marks and card and t['kept'] in card['t'] and not card['go'], (marks[:2], card))
    shot(pg, 'drop-pro-%s.png' % lang)
    check(tag + ' Pro : la collection du compte a « Vénère »', ev(pg, 'JSON.stringify(ACCT.state.badges.owned)') == '["vener"]')
    back(pg)
    if phone: pg.locator('button[data-tool="fmt"]').click(); pg.wait_for_timeout(700)
    else: pg.locator('#badgeSeg').evaluate('e => e.scrollIntoView({ block: "center" })')
    sil = pg.evaluate("() => [...document.querySelectorAll('#badgeSeg .badgeb')].filter(b => b.classList.contains('sil')).map(b => b.dataset.v).sort()")
    check(tag + ' Pro : « Vénère » gagné, les 7 autres en silhouette avec leur rareté', sil == sorted(['lunettes', 'peace', 'choque', 'micro', 'grillz', 'chaine', 'couronne']), sil)
    shot(pg, 'collection-pro-%s.png' % lang)
    pg.locator('#badgeSeg button[data-v="couronne"]').click(); pg.wait_for_timeout(300)
    check(tag + ' Pro : une silhouette ne se choisit pas, « %s »' % t['locked'], ev(pg, 'S.badge') in (None, 'none') and t['locked'] in pg.evaluate("() => document.querySelector('#badgeBox').innerText"))
    pg.locator('#badgeSeg button[data-v="vener"]').click(); pg.wait_for_timeout(300)
    check(tag + ' Pro : « Vénère » se choisit', ev(pg, 'S.badge') == 'vener' and ev(pg, 'wmMark() && wmMark().id') == 'vener')
    if phone: pg.locator('#m3Sh_fmt .m3-rd').click(); pg.wait_for_timeout(500)
    # 5. an error: nothing shown, the export works
    ev(pg, "window.__resp = 'throw', 0")
    marks, card = export(pg)
    check(tag + ' erreur du serveur : export réussi, rien de montré', card is None and marks and all(m == 'vener' for m in marks), (marks[:2], card))
    back(pg)
    ev(pg, "Object.assign(ACCT.state.badges, { keep: false }), can = f => false, wmUI(), window.__resp = 'slow', 0")
    marks, card = export(pg)
    check(tag + ' compte gratuit, serveur trop lent : export lancé après 2,5 s au plus, sans drop', card is None and marks and all(m in ('glace', 'dollars', 'spirale') for m in marks), (marks[:2], card))
    check(tag + ' : aucune erreur dans la page', not errs, errs)
    ctx.close()


def main():
    tmp = tempfile.mkdtemp(prefix='stalak-dr-')
    site = os.path.join(tmp, 'site'); shutil.copytree(PUBLIC, site)
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    from _probe import add_probe; add_probe(site)
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=site))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    base = 'http://127.0.0.1:%d/' % srv.server_address[1]
    with sync_playwright() as p:
        b = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'])
        for lang, phone in (('fr', True), ('en', False)):
            try: run(b, base, lang, phone, p)
            except Exception as e: check(('iPhone ' if phone else 'ordinateur ') + lang + ' : déroulé complet', False, str(e)[:400])
        b.close()
    srv.shutdown(); shutil.rmtree(tmp, ignore_errors=True)
    print('%d/%d réussis' % (sum(results), len(results)))
    sys.exit(0 if all(results) else 1)


main()
