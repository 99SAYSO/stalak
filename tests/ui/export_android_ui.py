"""Test: on Android, after WebCodecs broke an export, the app goes back by itself to the way of before (urgent of 2/12 19 h:
4 exports on Android, 0 made, the tab closed in the pictures with WebCodecs on 4 GB phones). Python Playwright.

    python3 /abs/path/tests/ui/export_android_ui.py <built public/ folder>

1. Android, nothing broken before: WebCodecs, as before (the recorded way is not used), video made.
2. Android, the last export closed the tab with WebCodecs (found at the next visit): counted « crash » once, and the next
   export takes the way of before by itself (recorded off the screen) and makes the video; kept for the next ones.
3. Android, WebCodecs fails during an export (encoder error): the automatic second go takes the way of before, video made.
4. Android, the way of before closed the tab too: WebCodecs comes back for the next export.
5. Left Stalak during the export (the tab closed in the background): no switch (WebCodecs is not to blame).
6. iPhone and computer: a crash with WebCodecs changes nothing (the way of before stays off)."""
import functools, http.server, json, os, shutil, sys, tempfile, threading
os.environ.setdefault('PLAYWRIGHT_BROWSERS_PATH', '/opt/pw-browsers')
from playwright.sync_api import sync_playwright

PUBLIC = os.path.abspath(sys.argv[1])
results = []
OPUS = "pickAudioConfig = async sr => ({ codec: 'opus', sampleRate: sr, numberOfChannels: 2, bitrate: 128000 })"
SPY = ("(() => { if (window.__spy) return 0; window.__spy = { rt: 0, wc: 0 }; const r0 = renderRealtime, v0 = renderVideos;"
       " renderRealtime = async (...a) => { window.__spy.rt++; return r0(...a); };"
       " renderVideos = async (...a) => { window.__spy.wc++; if (window.__failWc){ window.__failWc = 0; throw new Error('VideoEncoder error: encoder reclaimed'); } return v0(...a); }; return 1; })()")
RUN = lambda path, left=False: json.dumps({'st': 'frames', 'fmt': '916', 'kind': 'one', 'path': path, 'dur': 'dlong', 'took': 't10', 'mem': 'm4', 'left': left})


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass


def check(name, ok, info=''):
    results.append(bool(ok))
    print(('PASS ' if ok else 'FAIL ') + name + (('  — ' + str(info)) if info and not ok else ''), flush=True)


def ev(pg, code):
    return pg.evaluate('s => __ev(s)', code)


def setup(b, PW, dev, store=None):
    opts = dict(PW.devices[dev]) if dev != 'ordi' else {'viewport': {'width': 1280, 'height': 860}}
    ctx = b.new_context(**opts, locale='fr-FR')
    init = 'window.__stalakM2on = window.__stalakM3on = window.__stalakM4on = window.__stalakM5on = 1;'
    for k, v in (store or {}).items(): init += 'if (!sessionStorage.getItem("__s")) localStorage.setItem(%s, %s);' % (json.dumps(k), json.dumps(v))
    init += 'sessionStorage.setItem("__s", "1");'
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
    return ctx, pg, events, errs


def open_demo(pg, base):
    pg.goto(base + 'fr/', wait_until='load', timeout=120000); pg.wait_for_function('window.__ev && window.MP4Box', timeout=60000)
    pg.wait_for_timeout(500)
    pg.locator('#demoBtn:visible, #heroDemo:visible, #mhEx:visible').first.click(); pg.wait_for_function('() => __ev("S.step === 4 && S.cuts.length > 0")', timeout=180000)
    pg.wait_for_timeout(800); ev(pg, 'store.set(PP_KEY, 1), ' + OPUS); ev(pg, SPY)


def export(pg):
    ev(pg, 'S.done = false, 0'); ev(pg, 'exportOne()')
    pg.wait_for_function('() => __ev("S.done === true && !S.exporting && !S.resumeF")', timeout=300000); pg.wait_for_timeout(1200)
    pg.wait_for_function('() => __ev("!S.exporting")', timeout=300000)
    return pg.evaluate('window.__spy')


def wcbad(pg):
    return pg.evaluate("localStorage.getItem('stalak:wcBad2')")


def run(b, base, PW):
    A = 'Pixel 5'
    # 1. nothing broken before
    ctx, pg, events, errs = setup(b, PW, A); open_demo(pg, base)
    sp = export(pg); names = [e.get('name') for e in events]
    check('Android, rien de cassé avant : WebCodecs comme avant, vidéo faite', sp['wc'] == 1 and sp['rt'] == 0 and 'export_ok' in names and not wcbad(pg), (sp, names))
    check('Android 1 : aucune erreur dans la page', not errs, errs); ctx.close()
    # 2. the tab closed with WebCodecs at the last visit
    ctx, pg, events, errs = setup(b, PW, A, {'stalak:expRun': RUN('wc')}); open_demo(pg, base)
    crash = [e for e in events if e.get('name') == 'export_fail' and e.get('cat') == 'crash']
    check('Android, onglet fermé avec WebCodecs : compté « crash » une fois, la méthode d’avant est retenue', len(crash) == 1 and wcbad(pg), (crash, wcbad(pg)))
    sp = export(pg); names = [e.get('name') for e in events]
    xs = [e for e in events if e.get('name') == 'export_ok']
    check('Android, export suivant : la méthode d’avant toute seule (enregistrée), vidéo faite', sp['rt'] == 1 and sp['wc'] == 0 and len(xs) == 1 and ev(pg, '!!lastBlob && lastBlob.size > 10000'), (sp, names))
    sp = export(pg)
    check('Android, l’export d’après : toujours la méthode d’avant', sp['rt'] == 2 and sp['wc'] == 0, sp)
    check('Android 2 : aucune erreur dans la page', not errs, errs); ctx.close()
    # 3. WebCodecs fails during the export
    ctx, pg, events, errs = setup(b, PW, A); open_demo(pg, base)
    pg.evaluate('window.__failWc = 1'); sp = export(pg); names = [e.get('name') for e in events]
    retry = [e for e in events if e.get('name') == 'export_retry']
    check('Android, erreur de WebCodecs pendant l’export : 2e essai automatique avec la méthode d’avant, vidéo faite',
          sp['wc'] == 1 and sp['rt'] == 1 and len(retry) == 1 and retry[0].get('cat') == 'encoder' and 'export_ok' in names and 'export_fail' not in names and wcbad(pg), (sp, names))
    check('Android 3 : aucune erreur dans la page', not errs, errs); ctx.close()
    # 4. the way of before closed the tab too
    import time
    ctx, pg, events, errs = setup(b, PW, A, {'stalak:expRun': RUN('rt'), 'stalak:wcBad2': str(int(time.time() * 1000))}); open_demo(pg, base)
    sp = export(pg)
    check('Android, la méthode d’avant a planté aussi : WebCodecs revient', not wcbad(pg) and sp['wc'] == 1 and sp['rt'] == 0, (sp, wcbad(pg)))
    ctx.close()
    # 5. left Stalak during the export
    ctx, pg, events, errs = setup(b, PW, A, {'stalak:expRun': RUN('wc', True)}); open_demo(pg, base)
    check('Android, onglet fermé après avoir quitté Stalak : pas de changement de méthode', not wcbad(pg)); ctx.close()
    # 6. iPhone and computer
    for dev in ('iPhone 12', 'ordi'):
        ctx, pg, events, errs = setup(b, PW, dev, {'stalak:expRun': RUN('wc')}); open_demo(pg, base)
        check(dev + ', onglet fermé avec WebCodecs : rien ne change (pas de méthode d’avant)', not wcbad(pg) and not ev(pg, 'wcBadOn()'))
        ctx.close()


def main():
    tmp = tempfile.mkdtemp(prefix='stalak-and-')
    site = os.path.join(tmp, 'site'); shutil.copytree(PUBLIC, site)
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    from _probe import add_probe; add_probe(site)
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=site))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    base = 'http://127.0.0.1:%d/' % srv.server_address[1]
    with sync_playwright() as p:
        b = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'])
        try: run(b, base, p)
        except Exception as e: check('déroulé complet', False, str(e)[:500])
        b.close()
    srv.shutdown(); shutil.rmtree(tmp, ignore_errors=True)
    print('%d/%d réussis' % (sum(results), len(results)))
    sys.exit(0 if all(results) else 1)


main()
