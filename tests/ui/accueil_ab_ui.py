"""Test: the A/B test of the phone's home screen (2/12, owner's « ok » on docs/audit/maquettes/parcours-2026-12-02/accueil-v5.mp4).
Python Playwright.

    python3 /abs/path/tests/ui/accueil_ab_ui.py <built public/ folder> [folder for screenshots]

Version « b » (iPhone 12 FR and EN, iPhone SE): a real snippet plays in place of the big mascot, with the note on it; for
someone who never made a video here the bubble points at « Choisir mon son », whose yellow outline is whole (inside the
screen); the button stays above the bottom bar; one tap opens « Où est ton son ? »; home_view and home_song carry the
version. Someone who already made a video: no bubble, the sentence is back. Version « a »: the screen of before, counted
as « a ». Under test without asking, and on a computer: nothing changes and no version is sent. « Less motion »: the same
screen, still. Nothing wider than the screen, no error in the page."""
import functools, http.server, json, os, shutil, sys, tempfile, threading
os.environ.setdefault('PLAYWRIGHT_BROWSERS_PATH', '/opt/pw-browsers')
from playwright.sync_api import sync_playwright

PUBLIC = os.path.abspath(sys.argv[1])
SHOTS = sys.argv[2] if len(sys.argv) > 2 else None
results = []
BUB = {'fr': 'Appuie ici pour créer ton premier snippet !', 'en': 'Tap here to make your first snippet!'}
TAG = {'fr': 'Fait avec 3 prises', 'en': 'From 3 takes'}


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass


def check(name, ok, info=''):
    results.append(bool(ok))
    print(('PASS ' if ok else 'FAIL ') + name + (('  — ' + str(info)) if info and not ok else ''), flush=True)


def vis(pg, sel):
    return pg.evaluate("s => { const e = document.querySelector(s); return !!e && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden'; }", sel)


def box(pg, sel):
    return pg.evaluate("s => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; }", sel)


def setup(b, PW, base, dev, lang, ab=None, snips=False, calm=False):
    opts = dict(PW.devices[dev]) if dev != 'ordi' else {'viewport': {'width': 1280, 'height': 860}}
    ctx = b.new_context(**opts, locale='en-US' if lang == 'en' else 'fr-FR', reduced_motion='reduce' if calm else 'no-preference')
    init = 'window.__stalakM2on = window.__stalakM3on = 1;'
    if ab: init += 'window.__stalakHomeAB = %s;' % json.dumps(ab)
    if snips: init += 'try { localStorage.setItem("stalak:snips", "1"); } catch(e){}'
    ctx.add_init_script(init)
    events = []
    def on_event(route):
        try: events.append(json.loads(route.request.post_data or '{}'))
        except Exception: pass
        route.fulfill(status=200, content_type='application/json', body='{"ok":true}')
    ctx.route('**/api/event', on_event)
    ctx.route('**/api/**', lambda r: r.fallback() if r.request.url.endswith('/api/event') else r.fulfill(status=204, body=''))
    pg = ctx.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    pg.goto(base + ('' if lang == 'en' else 'fr/'), wait_until='load', timeout=120000); pg.wait_for_function('() => typeof window.__ev === "function"', timeout=60000, polling=200); pg.wait_for_timeout(3200)
    return ctx, pg, events, errs


def cls(pg): return pg.evaluate("[...document.documentElement.classList].filter(c => c.startsWith('home-')).sort().join(' ')")


def version_b(b, PW, base, dev, lang):
    tag = dev + ' ' + lang + ' (version b)'
    ctx, pg, events, errs = setup(b, PW, base, dev, lang, 'b')
    Wd, H = pg.evaluate('[innerWidth, innerHeight]')
    v = box(pg, '.hb-hero .hero-v'); t0 = pg.evaluate("document.querySelector('.hb-hero .hero-v').currentTime"); pg.wait_for_timeout(700)
    t1 = pg.evaluate("document.querySelector('.hb-hero .hero-v').currentTime")
    check(tag + ' : un vrai snippet tourne à la place de la grande mascotte, avec « %s » et la note' % TAG[lang],
          cls(pg) == 'home-b home-b1' and v and v[2] - v[0] >= 76 and t1 > t0 and not vis(pg, '.hero-m') and vis(pg, '.hb-mini') and TAG[lang] in pg.locator('.hb-tag').inner_text() and '★' in pg.locator('.hb-tag').inner_text(), (cls(pg), v, t0, t1))
    bu = box(pg, '#hbBub'); bt = box(pg, '#heroSong'); tb = box(pg, '#tabBar'); h1 = box(pg, '.hero-h1')
    check(tag + ' : la bulle « %s » est entre le titre et le bouton, sans rien toucher' % BUB[lang],
          pg.locator('#hbBub').inner_text().replace('\n', ' ').strip() == BUB[lang] and bu[1] >= h1[3] + 4 and bu[3] + 6 <= bt[1] and bu[0] >= 4 and bu[2] <= Wd - 4 and not vis(pg, '.hero-s2'), (bu, bt, h1))
    sh = pg.evaluate("getComputedStyle(document.querySelector('#heroSong')).boxShadow")
    check(tag + ' : le contour jaune du bouton est entier (dans l’écran), le bouton au-dessus de la barre du bas',
          'rgb(255, 210, 63)' in sh and bt[0] >= 8 and bt[2] <= Wd - 8 and bt[3] + 12 <= tb[1] and bt[3] <= H, (sh[:60], bt, tb, Wd))
    tg = box(pg, '.hb-tag'); mi = box(pg, '.hb-mini'); ex = box(pg, '#heroDemo'); pl = box(pg, '#tabBar .tab-plus') or tb
    check(tag + ' : l’étiquette de la vidéo ne touche pas la petite mascotte, « Voir un exemple » ne passe pas sous le « + »', mi[2] <= tg[0] and ex[3] <= pl[1] + 2, (tg, mi, ex, pl))
    if SHOTS: pg.screenshot(path=os.path.join(SHOTS, 'ab-b-%s-%s.png' % (dev.replace(' ', ''), lang)))
    pg.locator('#heroSong').tap(); pg.wait_for_selector('.m3-son.on', timeout=8000)
    hv = [e for e in events if e.get('name') == 'home_view']; hs = [e for e in events if e.get('name') == 'home_song']
    check(tag + ' : un appui ouvre « Où est ton son ? » ; home_view et home_song comptés avec la version b', len(hv) == 1 and hv[0].get('ab') == 'b' and len(hs) == 1 and hs[0].get('ab') == 'b', (hv, hs))
    check(tag + ' : rien ne dépasse de l’écran, aucune erreur', pg.evaluate('document.documentElement.scrollWidth <= innerWidth + 1') and not errs, errs)
    ctx.close()


def others(b, PW, base):
    ctx, pg, events, errs = setup(b, PW, base, 'iPhone 12', 'fr', 'b', snips=True)
    check('version b, déjà fait une vidéo : le snippet, pas de bulle, la phrase est là, bouton sans contour jaune',
          cls(pg) == 'home-b' and vis(pg, '.hb-hero .hero-v') and not vis(pg, '#hbBub') and vis(pg, '.hero-s2') and 'rgb(255, 210, 63)' not in pg.evaluate("getComputedStyle(document.querySelector('#heroSong')).boxShadow"), cls(pg))
    ctx.close()
    ctx, pg, events, errs = setup(b, PW, base, 'iPhone 12', 'fr', 'a')
    hv = [e for e in events if e.get('name') == 'home_view']
    check('version a : l’écran d’avant (grande mascotte, phrase, note), compté « a »', cls(pg) == '' and vis(pg, '.hero-m') and vis(pg, '.hero-s2') and not vis(pg, '.hb-hero') and not vis(pg, '#hbBub') and len(hv) == 1 and hv[0].get('ab') == 'a', (cls(pg), hv))
    ctx.close()
    ctx, pg, events, errs = setup(b, PW, base, 'iPhone 12', 'fr')
    pg.locator('#heroSong').tap(); pg.wait_for_timeout(500)
    check('sous test sans demander : l’écran d’avant, aucune version envoyée', cls(pg) == '' and vis(pg, '.hero-m') and all('ab' not in e for e in events) and not [e for e in events if e.get('name') == 'home_view'], events)
    ctx.close()
    ctx, pg, events, errs = setup(b, PW, base, 'ordi', 'fr', 'b')
    check('ordinateur : pas dans le test, rien ne change, aucune erreur', cls(pg) == '' and not vis(pg, '.hb-mini') and not vis(pg, '.hb-tag') and not vis(pg, '#hbBub') and all('ab' not in e for e in events) and not errs, (cls(pg), errs))
    ctx.close()
    ctx, pg, events, errs = setup(b, PW, base, 'iPhone 12', 'fr', 'b', calm=True)
    a = box(pg, '#hbBub'); pg.wait_for_timeout(600); c = box(pg, '#hbBub')
    check('« moins d’animations » : le même écran, la bulle est là et ne bouge pas, aucune erreur', cls(pg) == 'home-b home-b1' and a and a == c and not errs, (a, c, errs))
    ctx.close()


def main():
    tmp = tempfile.mkdtemp(prefix='stalak-ab-')
    site = os.path.join(tmp, 'site'); shutil.copytree(PUBLIC, site)
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    from _probe import add_probe; add_probe(site)
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=site))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    base = 'http://127.0.0.1:%d/' % srv.server_address[1]
    with sync_playwright() as p:
        b = p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
        for f, a in ((version_b, ('iPhone 12', 'fr')), (version_b, ('iPhone 12', 'en')), (version_b, ('iPhone SE', 'en')), (others, ())):
            try: f(b, p, base, *a)
            except Exception as e: check(f.__name__ + ' ' + ' '.join(a) + ' : déroulé complet', False, str(e)[:400])
        b.close()
    srv.shutdown(); shutil.rmtree(tmp, ignore_errors=True)
    print('%d/%d réussis' % (sum(results), len(results)))
    sys.exit(0 if all(results) else 1)


main()
