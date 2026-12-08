"""Test: the bigger preview, the full screen and the takes as big pictures (owner's « parfait » of 3/12 on
docs/audit/maquettes/import-montage-ios-2026-12-03, screens 1 to 4; branch app/apercu-prises). Python Playwright (chromium,
iPhone 12 and iPhone SE).

    python3 /abs/path/tests/ui/apercu_prises_ui.py <built public/ folder>

1. The preview of the Montage step is bigger (about 170 x 302 on an iPhone 12, it was 101 x 179) and the timeline stays in sight
   above « Exporter ma vidéo », with or without a message at the top; on an iPhone SE too, except with a message at the top
   (it takes the room, as before: the preview is then no smaller than before).
2. The full-screen button sits in the preview's bottom-right corner.
3. A tap on it: the video over the whole screen, playing, « Plan n · Prise m » of the shot under the playhead, the times in the
   passage; edit_fullscreen sent once, with the visit id.
4. The middle button pauses; the bar moves the playhead (paused, it stays paused); ✕ puts the preview back in its place.
5. Opened again: Échap closes it, edit_fullscreen not sent again.
6. A short tap on a shot: « Plan n · a – b s », one big picture per take, drawn at that moment, the take in use outlined; the
   other settings folded under « Plus de réglages ».
7. A tap on another take: the shot gets it (kept), the outline moves, the preview changes at once; cut_take_pick sent once.
   No error in the page."""
import functools, http.server, json, os, shutil, sys, tempfile, threading
os.environ.setdefault('PLAYWRIGHT_BROWSERS_PATH', '/opt/pw-browsers')
from playwright.sync_api import sync_playwright

PUBLIC = os.path.abspath(sys.argv[1])
HERE = os.path.dirname(os.path.abspath(__file__))
results = []


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass


def check(name, ok, info=''):
    results.append(bool(ok))
    print(('PASS ' if ok else 'FAIL ') + name + (('  — ' + str(info)) if info and not ok else ''), flush=True)


def ev(pg, c): return pg.evaluate('s => __ev(s)', c)
def vis(pg, sel): return pg.evaluate("s => { const e = document.querySelector(s); return !!e && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden' && !e.hidden; }", sel)
def rect(pg, sel): return pg.evaluate("s => { const r = document.querySelector(s).getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; }", sel)


def setup(b, base, PW, dev):
    ctx = b.new_context(**PW.devices[dev], locale='fr-FR')
    ctx.add_init_script('window.__stalakM3on = 1;')
    sent = []

    def api(r):
        if '/api/event' in r.request.url:
            try: sent.append(json.loads(r.request.post_data or '{}'))
            except Exception: pass
        r.fulfill(status=204, body='')
    ctx.route('**/api/**', api)
    pg = ctx.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    pg.goto(base + 'fr/', wait_until='load', timeout=120000)
    pg.wait_for_function('() => typeof window.__ev === "function" && window.StalakM3', timeout=60000, polling=200); pg.wait_for_timeout(800)
    pg.locator('#heroDemo:visible, #mhEx:visible').first.tap(); pg.wait_for_function('() => __ev("S.step === 4 && S.cuts.length > 2")', timeout=180000); pg.wait_for_timeout(2500)
    return ctx, pg, errs, sent


def sizes(pg, name, minh, room=True):
    v = rect(pg, '#view'); tl = rect(pg, '#tl'); ex = rect(pg, '#expFab')
    msg = ev(pg, "!!document.querySelector('#status').textContent")
    check('%s, %s : aperçu %d x %d%s' % (name, 'avec un message en haut' if msg else 'sans message', v[2], v[3], ', timeline visible au-dessus de « Exporter »' if room else ' (pas plus petit qu’avant)'),
          v[3] >= minh and (not room or tl[1] + tl[3] <= ex[1] + 2) and abs(v[2] / v[3] - 9 / 16) < 0.02, (v, tl, ex))


def run(b, base, PW):
    ctx, pg, errs, sent = setup(b, base, PW, 'iPhone 12')
    sizes(pg, 'iPhone 12', 160)   # (7/12 evening) « Your snippet is ready! » sits above the video
    ev(pg, "status('')"); pg.wait_for_timeout(600)
    sizes(pg, 'iPhone 12', 258)   # (7/12 evening) the same title: about 20 px less
    v = rect(pg, '#view'); f = rect(pg, '.m3-fsb')
    check('le bouton plein écran est dans le coin en bas à droite de l’aperçu',
          vis(pg, '.m3-fsb') and v[0] + v[2] * 0.6 < f[0] and f[0] + f[2] <= v[0] + v[2] and v[1] + v[3] * 0.75 < f[1] and f[1] + f[3] <= v[1] + v[3], (v, f))
    pg.locator('.m3-fsb').tap(); pg.wait_for_timeout(1200)
    full = rect(pg, '.m3-fs')
    p = pg.evaluate('() => StalakM.ed.pv()')
    lab = pg.locator('.m3-fsl').text_content()
    want = 'Plan %d' % p['plan'] + (' · Prise %d' % p['take'] if p['take'] else '')
    check('un appui : la vidéo sur tout l’écran, en lecture, « %s »' % lab,
          vis(pg, '.m3-fs') and full[2] == 390 and full[3] >= 660 and ev(pg, "view.parentNode.classList.contains('m3-fsv')") and ev(pg, 'S.playing') and lab == want, (full, lab, want))
    fe = [x for x in sent if x.get('name') == 'edit_fullscreen']
    check('compteur edit_fullscreen envoyé une fois, avec le numéro de visite', len(fe) == 1 and isinstance(fe[0].get('vid'), str), fe)
    pg.locator('.m3-fsp').tap(); pg.wait_for_timeout(500)
    tt = pg.locator('.m3-fst span').all_text_contents()
    check('le bouton du milieu met en pause ; les temps du passage (%s / %s)' % tuple(tt), not ev(pg, 'S.playing') and all(',' in x and ':' in x for x in tt), tt)
    r = rect(pg, '.m3-fsr'); a, z = ev(pg, 'S.segStart'), ev(pg, 'S.segEnd')
    pg.mouse.move(r[0] + r[2] * 0.3, r[1] + r[3] / 2); pg.mouse.down()
    for k in range(1, 6): pg.mouse.move(r[0] + r[2] * (0.3 + 0.09 * k), r[1] + r[3] / 2); pg.wait_for_timeout(40)
    pg.mouse.up(); pg.wait_for_timeout(600)
    c = ev(pg, 'S.cursor')
    check('la barre déplace la lecture (en pause, elle reste en pause)', abs((c - a) / (z - a) - 0.75) < 0.04 and not ev(pg, 'S.playing'), (c, a, z))
    pg.locator('.m3-fsx').tap(); pg.wait_for_timeout(600)
    check('✕ : l’aperçu revient à sa place, sous le plein écran fermé',
          not vis(pg, '.m3-fs') and ev(pg, "view.parentNode.classList.contains('stage') && view.nextElementSibling && view.nextElementSibling.id === 'vpool'") and vis(pg, '#view'))
    pg.locator('.m3-fsb').tap(); pg.wait_for_timeout(800)
    opened = vis(pg, '.m3-fs')
    pg.keyboard.press('Escape'); pg.wait_for_timeout(500)
    fe = [x for x in sent if x.get('name') == 'edit_fullscreen']
    check('rouvert puis Échap : fermé, compteur pas renvoyé', opened and not vis(pg, '.m3-fs') and len(fe) == 1, (opened, len(fe)))
    # the takes of a shot
    if ev(pg, 'S.playing'): pg.locator('.m3-play').tap(); pg.wait_for_timeout(400)   # during playback, a tap on the timeline jumps there (as before)
    r = rect(pg, '#tl'); pg.mouse.click(r[0] + r[2] * 0.33, r[1] + r[3] * 0.6); pg.wait_for_timeout(2500)
    c = pg.evaluate('() => StalakM.ed.cut()')
    n = pg.locator('.m3-tki').count(); used = pg.evaluate("() => [...document.querySelectorAll('.m3-tki')].findIndex(b => b.classList.contains('used'))")
    h = pg.locator('.m3-tkh').text_content()
    check('appui court sur un plan : « %s », une grande vignette par prise, la prise utilisée entourée' % h,
          vis(pg, '.m3-tk') and n == len(c['takes']) >= 2 and used == next(i for i, x in enumerate(c['takes']) if x['used']) and h.startswith('Plan %d · ' % c['plan']) and h.endswith(' s'), (n, used, c))
    lit = pg.evaluate("() => [...document.querySelectorAll('.m3-tki')].map(b => { const cv = b.querySelector('canvas'), d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data; let s = 0; for (let i = 0; i < d.length; i += 64) s += d[i] + d[i + 1] + d[i + 2]; return s / (d.length / 64) > 40; })")
    check('les vignettes montrent chaque prise à ce moment de la chanson', all(lit[i] for i, x in enumerate(c['takes']) if x['ok']), lit)
    check('le reste est replié sous « Plus de réglages », qui l’ouvre', not vis(pg, '#cutLock') and vis(pg, '.m3-tkm'))
    pg.locator('.m3-tkm').tap(); pg.wait_for_timeout(400); opened = vis(pg, '#cutLock') and vis(pg, '#cutExcl')
    pg.locator('.m3-tkm').tap(); pg.wait_for_timeout(300)
    check('« Plus de réglages » montre garder, ajouter, exclure', opened)
    i = next(i for i, x in enumerate(c['takes']) if x['ok'] and not x['used'])
    px = lambda: pg.evaluate("() => { const d = view.getContext('2d').getImageData(0, 0, view.width, view.height).data; let s = 0; for (let i = 0; i < d.length; i += 400) s += d[i] * 3 + d[i + 1] * 5 + d[i + 2] * 7; return s; }")
    p0 = px(); pg.locator('.m3-tki').nth(i).tap(); pg.wait_for_timeout(1500)
    c2 = pg.evaluate('() => StalakM.ed.cut()')
    used2 = pg.evaluate("() => [...document.querySelectorAll('.m3-tki')].findIndex(b => b.classList.contains('used'))")
    check('un appui sur une autre vignette : la prise change tout de suite, gardée, l’aperçu change',
          c2['takes'][i]['used'] and used2 == i and ev(pg, 'S.cuts[S.sel].locked') and px() != p0, (c2, used2))
    cp = [x for x in sent if x.get('name') == 'cut_take_pick']
    j = next((k for k, x in enumerate(c2['takes']) if x['ok'] and not x['used']), None)
    if j is not None: pg.locator('.m3-tki').nth(j).tap(); pg.wait_for_timeout(800)
    cp = [x for x in sent if x.get('name') == 'cut_take_pick']
    check('compteur cut_take_pick envoyé une fois, avec le numéro de visite ; aucune erreur', len(cp) == 1 and isinstance(cp[0].get('vid'), str) and not errs, (cp, errs))
    ctx.close()
    ctx, pg, errs, sent = setup(b, base, PW, 'iPhone SE')
    sizes(pg, 'iPhone SE', 150, room=False)   # the message's 5 lines take the room, as before this branch
    ev(pg, "status('')"); pg.wait_for_timeout(600)
    sizes(pg, 'iPhone SE', 185)   # (7/12, Sprint conversion) the 5 tools stay in sight above « Export »: 10 px less on the smallest phone
    ctx.close()


def main():
    tmp = tempfile.mkdtemp(prefix='stalak-ap-')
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
