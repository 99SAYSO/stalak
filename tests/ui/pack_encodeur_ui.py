"""(6/12) Pack d'une abonnée Creator Plus sur Mac : « pack not working » (erreur d'encodeur). Un pack tiré de beaucoup de prises
ouvre un encodeur par prise et par vidéo. Vérifie :
1. au-delà de 24 flux, le pack prend tout de suite la méthode sûre (un encodeur par vidéo) et sort ses 5 vidéos ;
2. si l'ordinateur refuse les encodeurs pendant le rendu prise par prise (deux fois), le pack passe à la méthode sûre au lieu
   d'échouer.
"""
import functools, http.server, json, os, shutil, sys, tempfile, threading, time
os.environ.setdefault('PLAYWRIGHT_BROWSERS_PATH', '/opt/pw-browsers')
from playwright.sync_api import sync_playwright
PUBLIC = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else 'public')
results = []
OPUS = "pickAudioConfig = async sr => ({ codec: 'opus', sampleRate: sr, numberOfChannels: 2, bitrate: 128000 })"
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass


def check(name, ok, info=''):
    results.append(bool(ok))
    print(('PASS ' if ok else 'FAIL ') + name + (('  — ' + str(info)) if info and not ok else ''))


def ev(pg, code):
    return pg.evaluate('s => __ev(s)', code)


def text(pg):
    return pg.evaluate("() => document.body.innerText")


def x_ok(x):
    return isinstance(x, dict) and set(x) == set(X_KEYS) and all(x[k] in X_KEYS[k] for k in X_KEYS)


def shot(pg, name):
    if not SHOTS: return
    try: pg.screenshot(path=os.path.join(SHOTS, name), timeout=90000)
    except Exception as e: print('(capture manquée : %s)' % str(e)[:80])


def setup(b, base, lang, iphone, PW):
    opts = dict(PW.devices['iPhone 12']) if iphone else {'viewport': {'width': 1280, 'height': 860}}
    ctx = b.new_context(**opts, locale='en-US' if lang == 'en' else 'fr-FR')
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


def open_app(pg, base, lang):
    pg.goto(base + ('' if lang == 'en' else 'fr/'), wait_until='load', timeout=120000); pg.wait_for_function('window.__ev && window.MP4Box', timeout=60000)


def demo(pg):
    pg.locator('#demoBtn:visible, #heroDemo:visible, #mhEx:visible').click(); pg.wait_for_function('() => __ev("S.step === 4 && S.cuts.length > 0")', timeout=180000); pg.wait_for_timeout(300)
    ev(pg, "store.set(PP_KEY, 1), " + OPUS)


def names(events, n):
    return [e for e in events if e.get('name') == n]



def pack(pg, events, force):
    ev(pg, "(()=>{ const b = S.takes.slice(); for (let i=0;i<60;i++){ const t = b[i % b.length]; S.takes.push(Object.assign(Object.create(Object.getPrototypeOf(t)), t, { id: 10000+i })); } })()")
    ev(pg, "acctHas = f => true, planTags(), rebuild(true), $('#packSel').value = '5', window.__diag = [], (()=>{ const o = diag; diag = m => { window.__diag.push(String(m)); return o(m); }; })()")
    if force == 'hw': ev(pg, "(()=>{ const o = VideoEncoder.prototype.configure; VideoEncoder.prototype.configure = function(c){ if (!c || c.hardwareAcceleration !== 'prefer-software') throw new DOMException('Encoder creation error.', 'OperationError'); return o.call(this, c); }; })()")
    elif force: ev(pg, "MAX_PACK_STREAMS = 999, (()=>{ let n = 0; const o = encodeStream; encodeStream = async (...a) => { if (++n > 4) throw new DOMException('Encoder creation error.', 'OperationError'); return o(...a); }; })()")
    events.clear(); ev(pg, "exportPack()"); t0 = time.time()
    while time.time() - t0 < 400:
        time.sleep(2)
        if not ev(pg, "S.exporting"): break
    return ev(pg, "window.__diag")


def main():
    tmp = tempfile.mkdtemp(prefix='stalak-pk-'); site = os.path.join(tmp, 'site'); shutil.copytree(PUBLIC, site)
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    from _probe import add_probe; add_probe(site)
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=site))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    base = 'http://127.0.0.1:%d/' % srv.server_address[1]
    with sync_playwright() as p:
        b = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'])
        for force in (False, True, 'hw'):
            tag = {False: 'beaucoup de prises', True: 'encodeurs refusés', 'hw': 'encodeur matériel refusé'}[force]
            ctx, pg, events, errs = setup(b, base, 'en', False, p)
            try:
                open_app(pg, base, 'en'); demo(pg); d = pack(pg, events, force)
                ok = [e for e in events if e.get('name') == 'export_ok']; bad = [e for e in events if e.get('name') == 'export_fail']
                check(tag + ' : pack réussi (5 vidéos)', bool(ok) and not bad and any('pack : 5 vidéos' in m for m in d), json.dumps(d[-4:], ensure_ascii=False)[:400])
                check(tag + ' : méthode sûre utilisée', any('chaque vidéo est encodée en entier' in m for m in d))
                if force == 'hw': check(tag + ' : encodeur logiciel pris', any('encodeur logiciel' in m and 'pour la suite de la visite' in m for m in d))
                check(tag + ' : message de réussite, pas d’échec', not ev(pg, "/didn.t work|n.a pas marché/.test(document.body.innerText)"))
                check(tag + ' : aucune erreur dans la page', not errs, str(errs[:2]))
            except Exception as e: check(tag + ' : déroulé', False, str(e)[:300])
            ctx.close()
        b.close()
    srv.shutdown(); shutil.rmtree(tmp, ignore_errors=True)
    print('%d/%d réussis' % (sum(results), len(results))); sys.exit(0 if all(results) else 1)


main()
