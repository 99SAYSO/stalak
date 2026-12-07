"""Test: what the owner saw on an iPhone on 3/12 (branch app/import-montage-ios). Python Playwright (chromium, iPhone 12).

    python3 /abs/path/tests/ui/import_timeline_ui.py <built public/ folder>

1. « Dans Fichiers »: the file chooser accepts audio extensions only (no « audio/* », no « video/* », no « capture »), which
   makes an iPhone open the Files app directly instead of its menu « Photothèque / Prendre une vidéo / Choisir un fichier »;
   a song picked there loads.
2. « Le son d'une vidéo »: « video/* » only and no « capture » (the camera is never forced; iOS keeps its own menu).
3. The timeline: a drag only moves the playhead (no shot picked, its settings stay closed); a short tap picks the shot and
   opens its settings; a drag while settings are open does not change the shot picked. No error in the page."""
import functools, http.server, json, os, shutil, sys, tempfile, threading
os.environ.setdefault('PLAYWRIGHT_BROWSERS_PATH', '/opt/pw-browsers')
from playwright.sync_api import sync_playwright

PUBLIC = os.path.abspath(sys.argv[1])
HERE = os.path.dirname(os.path.abspath(__file__))
SONG = os.path.join(HERE, '..', '..', 'site_src', 'demo', 'example', 'song.mp3')
results = []


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass


def check(name, ok, info=''):
    results.append(bool(ok))
    print(('PASS ' if ok else 'FAIL ') + name + (('  — ' + str(info)) if info and not ok else ''), flush=True)


def ev(pg, c): return pg.evaluate('s => __ev(s)', c)
def vis(pg, sel): return pg.evaluate("s => { const e = document.querySelector(s); return !!e && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden' && !e.hidden; }", sel)


def setup(b, base, PW):
    ctx = b.new_context(**PW.devices['iPhone 12'], locale='fr-FR')
    ctx.add_init_script('window.__stalakM3on = 1;')
    ctx.route('**/api/**', lambda r: r.fulfill(status=204, body=''))
    pg = ctx.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    pg.goto(base + 'fr/', wait_until='load', timeout=120000)
    pg.wait_for_function('() => typeof window.__ev === "function" && window.StalakM3', timeout=60000, polling=200); pg.wait_for_timeout(800)
    return ctx, pg, errs


def chooser(pg, k):
    pg.locator('#heroSong:visible, #mhNew:visible').first.tap(); pg.wait_for_selector('.m3-son.on', timeout=8000); pg.wait_for_timeout(300)
    with pg.expect_file_chooser() as fc: pg.locator('.m3-son .op[data-k="%s"]' % k).tap()
    f = fc.value
    return f, f.element.get_attribute('accept') or '', f.element.get_attribute('capture')


def run(b, base, PW):
    ctx, pg, errs = setup(b, base, PW)
    f, acc, cap = chooser(pg, 'fi')
    exts = [x.strip() for x in acc.split(',')]
    check('« Dans Fichiers » : seulement des extensions audio (pas de audio/*, ni video/*, ni capture) → l’iPhone ouvre Fichiers directement',
          exts and all(x.startswith('.') for x in exts) and {'.mp3', '.m4a', '.wav', '.aac'} <= set(exts) and not any(x in exts for x in ('.mp4', '.mov', '.m4v')) and cap is None, (acc, cap))
    f.set_files(SONG); pg.wait_for_function('() => __ev("!!S.song && !S.song.demo")', timeout=60000)
    check('« Dans Fichiers » : le son choisi se charge', ev(pg, '!!S.song && !S.song.demo'))
    ctx.close()
    ctx, pg, errs = setup(b, base, PW)
    f, acc, cap = chooser(pg, 'vi')
    check('« Le son d’une vidéo » : seulement video/*, sans capture (la caméra n’est jamais imposée)', acc == 'video/*' and cap is None, (acc, cap))
    ctx.close()
    # the timeline, with the example
    ctx, pg, errs = setup(b, base, PW)
    pg.locator('#heroDemo:visible, #mhEx:visible').first.tap(); pg.wait_for_function('() => __ev("S.step === 4 && S.cuts.length > 2")', timeout=180000); pg.wait_for_timeout(1500)
    ev(pg, 'E_desel = (S.sel = -1, renderCutBar(), 0)')
    r = pg.evaluate("() => { const r = document.querySelector('#tl').getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; }")
    y = r[1] + r[3] * 0.6; c0 = ev(pg, 'S.cursor')
    pg.mouse.move(r[0] + r[2] * 0.2, y); pg.mouse.down()
    for k in range(1, 9): pg.mouse.move(r[0] + r[2] * (0.2 + 0.06 * k), y); pg.wait_for_timeout(30)
    pg.mouse.up(); pg.wait_for_timeout(600)
    check('timeline : un glissement ne fait que déplacer la tête de lecture (aucun plan choisi, réglages fermés)', ev(pg, 'S.sel') == -1 and not vis(pg, '#cutBar') and abs(ev(pg, 'S.cursor') - c0) > 0.5, (ev(pg, 'S.sel'), ev(pg, 'S.cursor'), c0))
    pg.mouse.click(r[0] + r[2] * 0.35, y); pg.wait_for_timeout(700)
    sel = ev(pg, 'S.sel')
    check('timeline : un appui court choisit le plan et ouvre ses réglages', sel >= 0 and vis(pg, '#cutBar'), (sel, vis(pg, '#cutBar')))
    ok = ev(pg, 'S.sel === cutAt(S.cursor)')
    pg.mouse.move(r[0] + r[2] * 0.8, y); pg.mouse.down()
    for k in range(1, 9): pg.mouse.move(r[0] + r[2] * (0.8 - 0.06 * k), y); pg.wait_for_timeout(30)
    pg.mouse.up(); pg.wait_for_timeout(500)
    check('timeline : un glissement, réglages ouverts, ne change pas le plan choisi ; aucune erreur', ok and ev(pg, 'S.sel') == sel and not errs, (ev(pg, 'S.sel'), sel, errs))
    ctx.close()


def main():
    tmp = tempfile.mkdtemp(prefix='stalak-it-')
    site = os.path.join(tmp, 'site'); shutil.copytree(PUBLIC, site)
    sys.path.insert(0, HERE)
    from _probe import add_probe; add_probe(site)
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=site))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    base = 'http://127.0.0.1:%d/' % srv.server_address[1]
    with sync_playwright() as p:
        b = p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
        try: run(b, base, p)
        except Exception as e: check('déroulé complet', False, str(e)[:500])
        b.close()
    srv.shutdown(); shutil.rmtree(tmp, ignore_errors=True)
    print('%d/%d réussis' % (sum(results), len(results)))
    sys.exit(0 if all(results) else 1)


main()
