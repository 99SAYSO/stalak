"""Test of the « pochoir » badges (docs/handoff/chef-filigranes-pochoirs.md, 2/12). Python Playwright.

    python3 /abs/path/tests/ui/badges_ui.py <built public/ folder>

1. The list: 4 départ badges (glace, dollars, spirale, gun; the 8 to drop: badges_drops_ui.py); the free draw = glace, dollars, spirale (never gun for now).
2. Free: a badge of the free draw in the preview and in the export, about 13 % of the width (owner, 2/12: a little smaller), jumping corner to corner;
   after a successful export another one is drawn for the next video; the badge buttons open Pro.
3. Pro: none by default (nothing drawn, export without mark); « Glace » chosen at the Montage step: drawn fixed in the top
   left corner (same place at 1 s and 6 s), in the export too; kept on the device; « Aucun » again: nothing.
4. iPhone: the badge buttons are in the « Format » sheet of the Montage step. FR and EN, no error in the page."""
import functools, http.server, os, shutil, sys, tempfile, threading
os.environ.setdefault('PLAYWRIGHT_BROWSERS_PATH', '/opt/pw-browsers')
from playwright.sync_api import sync_playwright

PUBLIC = os.path.abspath(sys.argv[1])
results = []
OPUS = "pickAudioConfig = async sr => ({ codec: 'opus', sampleRate: sr, numberOfChannels: 2, bitrate: 128000 })"
SPY = "badgeRollHere = () => null, window.__wm = [], (() => { const d = wmDraw; wmDraw = function(c, t, lw, lh){ const m = S.exporting ? wmExpMark() : wmMark(); window.__wm.push({ id: m && m.id, fixed: !!(m && m.fixed), t, lw, lh }); return d.apply(this, arguments); }; })(), 0"


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass


def check(name, ok, info=''):
    results.append(bool(ok))
    print(('PASS ' if ok else 'FAIL ') + name + (('  — ' + str(info)) if info and not ok else ''))


def ev(pg, code):
    return pg.evaluate('s => __ev(s)', code)


def open_demo(b, base, lang, phone, PW):
    opts = dict(PW.devices['iPhone 12']) if phone else {'viewport': {'width': 1280, 'height': 860}}
    ctx = b.new_context(**opts, locale='en-US' if lang == 'en' else 'fr-FR')
    ctx.add_init_script('window.__stalakM2on = window.__stalakM3on = window.__stalakM4on = window.__stalakM5on = 1;')
    ctx.route('**/api/**', lambda r: r.fulfill(status=204, body=''))
    pg = ctx.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    pg.goto(base + ('' if lang == 'en' else 'fr/'), wait_until='load', timeout=120000); pg.wait_for_function('window.__ev && window.MP4Box', timeout=60000)
    pg.locator('#demoBtn:visible, #heroDemo:visible, #mhEx:visible').first.click(); pg.wait_for_function('() => __ev("S.step === 4 && S.cuts.length > 0")', timeout=180000)
    pg.wait_for_timeout(600); ev(pg, 'store.set(PP_KEY, 1), ' + OPUS); ev(pg, 'S.segEnd = Math.min(S.segEnd, S.segStart + 8)'); ev(pg, SPY)
    return ctx, pg, errs


def drawn_at(pg, t):
    ev(pg, 'window.__wm = [], 0'); ev(pg, 'showFrame(S.segStart + %s)' % t); pg.wait_for_timeout(250)
    return ev(pg, 'window.__wm.length ? window.__wm[window.__wm.length - 1] : null')


def export(pg):
    ev(pg, 'S.done = false, window.__wm = [], 0'); pg.evaluate('() => { __ev("exportOne()"); }')
    pg.wait_for_function('() => __ev("S.done === true && !S.exporting")', timeout=300000)
    out = ev(pg, 'window.__wm.slice()')
    ev(pg, 'doneHide(), go(4), 0'); pg.wait_for_timeout(500)   # back in the editor, as after « Modifier »
    return out


def run(b, base, lang, phone, PW):
    tag = ('iPhone ' if phone else 'ordinateur ') + lang
    ctx, pg, errs = open_demo(b, base, lang, phone, PW)
    ids = ev(pg, "BADGES.filter(x => x.rare === 'depart').map(x => x.id)"); free = ev(pg, 'badgeFreeIds()')
    check(tag + ' : 4 badges de départ, tirage gratuit = glace, dollars, spirale (pas gun)', sorted(ids) == ['dollars', 'glace', 'gun', 'spirale'] and sorted(free) == ['dollars', 'glace', 'spirale'], (ids, free))
    # free
    a, c = drawn_at(pg, 1), drawn_at(pg, 6)
    check(tag + ' gratuit : un badge du tirage dans l’aperçu, qui change de coin', a and a['id'] in free and not a['fixed'] and c and c['id'] == a['id'], (a, c))
    pos = ev(pg, "(() => { const w = Math.round(Math.min(W, H) * BADGE_W); return [wmPos(1, W, H, w, w), wmPos(6, W, H, w, w), w / Math.min(W, H)]; })()")
    check(tag + ' gratuit : environ 13 % de la largeur, deux coins différents à 1 s et 6 s', abs(pos[2] - 0.13) < 0.005 and pos[0] != pos[1], pos)
    seen = set()
    for k in range(6):
        e = export(pg); seen.add(e[0]['id'] if e else None)
        if k == 0: check(tag + ' gratuit : badge dans chaque image de l’export', e and all(x['id'] in free and not x['fixed'] for x in e), e[:2] if e else e)
    check(tag + ' gratuit : un autre badge tiré après chaque export (jamais gun)', len(seen) >= 2 and seen <= set(free), seen)
    seg = pg.locator('#badgeSeg')
    if phone:
        pg.locator('button[data-tool="fmt"]').click(); pg.wait_for_timeout(700)
        check(tag + ' : les badges sont dans la feuille « Format »', pg.locator('#m3Sh_fmt #badgeSeg').count() == 1 and seg.is_visible())
    else:
        seg.evaluate('e => e.scrollIntoView({ block: "center" })'); pg.wait_for_timeout(300)
    ev(pg, "window.__lock = null, (() => { const l = lockOpen; lockOpen = w => { window.__lock = w; }; })(), 0")
    seg.locator('button[data-v="gun"]').click(); pg.wait_for_timeout(200)
    lk = pg.evaluate("() => [...document.querySelectorAll('#badgeSeg button')].map(b => getComputedStyle(b.querySelector('.blk')).display)")
    check(tag + ' gratuit : un petit cadenas sur chaque case (réservé à Pro)', lk and all(d == 'grid' for d in lk), lk)
    check(tag + ' gratuit : toucher un badge ouvre Pro (pas de choix)', ev(pg, 'window.__lock') == 'nowm' and ev(pg, 'S.badge') in (None, 'none'))
    # Pro
    ev(pg, "can = f => true, wmUI(), 0")
    a = drawn_at(pg, 1)
    lk = pg.evaluate("() => [...document.querySelectorAll('#badgeSeg button')].map(b => getComputedStyle(b.querySelector('.blk')).display)")
    check(tag + ' Pro : plus de cadenas', lk and all(d == 'none' for d in lk), lk)
    check(tag + ' Pro : aucun badge par défaut', a is None and seg.locator('button[data-v="none"]').get_attribute('aria-pressed') == 'true', a)
    seg.locator('button[data-v="glace"]').click(); pg.wait_for_timeout(300)
    a, c = drawn_at(pg, 1), drawn_at(pg, 6)
    fixed = ev(pg, "[W * WM_SAFE.l, H * WM_SAFE.t]")
    check(tag + ' Pro : « Glace » choisi, fixe en haut à gauche', a and a['id'] == 'glace' and a['fixed'] and c and c['fixed'] and pg.evaluate("() => localStorage.getItem('stalak:badge')") == 'glace', (a, c, fixed))
    e = export(pg)
    check(tag + ' Pro : l’export porte « Glace », fixe', e and all(x['id'] == 'glace' and x['fixed'] for x in e), e[:2] if e else e)
    if phone: pg.locator('button[data-tool="fmt"]').click(); pg.wait_for_timeout(700)
    else: seg.evaluate('e => e.scrollIntoView({ block: "center" })')
    seg.locator('button[data-v="none"]').click(); pg.wait_for_timeout(200)
    e = export(pg)
    check(tag + ' Pro : « Aucun » : export sans badge', not e, e[:2] if e else e)
    check(tag + ' : aucune erreur dans la page', not errs, errs)
    ctx.close()


def main():
    tmp = tempfile.mkdtemp(prefix='stalak-bd-')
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
