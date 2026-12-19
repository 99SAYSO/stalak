"""Test of the fixes of 4/12 22 h (Chef: figures of 3/12 and 4/12; branch app/exports-ab). Python Playwright (chromium).

    python3 /abs/path/tests/ui/exports_ab_ui.py <built public/ folder>

1. Exports on an iPhone: with 4 takes or more, 2 streams at a time (never 3 video encoders together); with 3 takes, 3 as before;
   on a computer, 3; the automatic second go of an export takes the safe way (one encoder for the whole video). The video is
   made each time (export_ok).
2. The nudge towards the export waits while the preview plays; once it stops, it comes (8 s without a touch, shortened here).
3. The A/B test of the home: a new draw under the key « stalak:homeAB2 » (the old key is set aside); the version goes with a step
   once per phone and per day (two loads of the page: « ab » the first time only, the step itself sent both times).
4. The sign-up page never shows a raw key as its reason (pack10, wm, text, menu…), on a phone, in English and French.
5. Signed in after « Start my free week »: the payment that opens is the free week (trial), not the full price."""
import array, functools, http.server, json, math, os, shutil, sys, tempfile, threading, wave
os.environ.setdefault('PLAYWRIGHT_BROWSERS_PATH', '/opt/pw-browsers')
from playwright.sync_api import sync_playwright

PUBLIC = os.path.abspath(sys.argv[1])
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from _probe import add_probe
results = []
OPUS = "pickAudioConfig = async sr => ({ codec: 'opus', sampleRate: sr, numberOfChannels: 2, bitrate: 128000 })"
# every video encoder made by the page, and how many are open at once (closed by close(), or by an error)
ENC = """(() => { const V = window.VideoEncoder; if (!V) return; let live = new Set(); window.__encMax = 0; window.__encN = 0;
  const gone = e => { if (live.delete(e)) {} };
  window.VideoEncoder = class extends V { constructor(o){ const err = o.error; let me = null;
      super(Object.assign({}, o, { error: e => { gone(me); err(e); } }));
      me = this; live.add(this); window.__encN++; window.__encMax = Math.max(window.__encMax, live.size); }
    close(){ gone(this); return super.close(); } };
  window.__encReset = () => { live = new Set(); window.__encMax = 0; window.__encN = 0; }; })();"""


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass


def check(name, ok, info=''):
    results.append(bool(ok))
    print(('PASS ' if ok else 'FAIL ') + name + (('  — ' + str(info)) if info and not ok else ''), flush=True)


def ev(pg, c): return pg.evaluate('s => __ev(s)', c)


def song(path):
    sr = 22050; n = sr * 30; x = [0.0] * n
    for k in range(60):
        i0 = int(k * 0.5 * sr)
        for i in range(min(int(0.2 * sr), n - i0)): x[i0 + i] += 0.8 * math.sin(2 * math.pi * 60 * i / sr) * math.exp(-15 * i / sr)
        f = [220, 262, 196, 247][k % 4]
        for i in range(min(int(0.45 * sr), n - i0)): x[i0 + i] += 0.3 * math.sin(2 * math.pi * f * i / sr) * math.exp(-3 * i / sr)
    w = wave.open(path, 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr)
    w.writeframes(array.array('h', [int(max(-1, min(1, v)) * 0.9 * 32767) for v in x]).tobytes()); w.close()


def page(b, PW, base, iphone=True, lang='en', init='', me=None, routes=None):
    opts = dict(PW.devices['iPhone 12']) if iphone else {'viewport': {'width': 1280, 'height': 860}}
    ctx = b.new_context(**opts, locale='fr-FR' if lang == 'fr' else 'en-US'); ctx.add_init_script(ENC + init)
    events = []
    def api(r):
        u = r.request.url.split('?')[0]
        if u.endswith('/api/event'):
            try: events.append(json.loads(r.request.post_data or '{}'))
            except Exception: pass
            return r.fulfill(status=200, content_type='application/json', body='{"ok":true}')
        if routes and u.split('/api/')[-1] in routes: return r.fulfill(status=200, content_type='application/json', body=json.dumps(routes[u.split('/api/')[-1]]))
        if me and u.endswith('/api/me'): return r.fulfill(status=200, content_type='application/json', body=json.dumps(me))
        return r.fulfill(status=204, body='')
    ctx.route('**/api/**', api)
    pg = ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
    pg.goto(base + ('fr/' if lang == 'fr' else ''), wait_until='load', timeout=120000)
    pg.wait_for_function('() => typeof window.__ev === "function" && window.MP4Box && window.StalakM', timeout=60000, polling=200); pg.wait_for_timeout(1200)
    return ctx, pg, events, errs


def edit(pg, wav, takes):
    pg.set_input_files('#songFile', wav); pg.wait_for_function('() => __ev("!!S.song && S.song.music.ready")', timeout=120000); ev(pg, 'stop(true)')
    ev(pg, 'go(2)'); pg.set_input_files('#takeFiles', takes)
    pg.wait_for_function('n => __ev("S.takes.filter(t => !t.broll).length") >= n && !document.querySelector("#next2").disabled', arg=len(takes), timeout=180000)
    pg.wait_for_timeout(1500); ev(pg, 'go(4)'); pg.wait_for_function('() => __ev("S.step === 4 && S.cuts.length > 0")', timeout=120000); pg.wait_for_timeout(800)
    ev(pg, 'store.set(PP_KEY, 1), ' + OPUS)


def export(pg, again=None):
    pg.evaluate('() => window.__encReset()')
    ev(pg, 'S.done = false, 0'); ev(pg, "exportOne(%s)" % (json.dumps(again) if again else ''))
    pg.wait_for_function('() => __ev("S.done === true && !S.exporting")', timeout=300000, polling=300); pg.wait_for_timeout(300)
    return pg.evaluate('() => [window.__encMax, window.__encN]')


def run_exports(b, PW, base, wav, tk):
    for iphone, n, want in ((True, 4, 2), (True, 5, 2), (True, 3, 3), (False, 4, 3)):
        tag = '%s, %d prises' % ('iPhone' if iphone else 'ordinateur', n)
        ctx, pg, events, errs = page(b, PW, base, iphone)
        edit(pg, wav, (tk * 3)[:n])
        streams = ev(pg, 'planStreams([S.cuts], Math.round((S.segEnd - S.segStart) * OUT_FPS), 0).streams.length')
        mx, made = export(pg)
        ok = [e for e in events if e.get('name') == 'export_ok']
        clean = len(ok) == 1 and not [e for e in events if e.get('name') in ('export_fail', 'export_retry')]
        if iphone:
            # (5/12, app/fondu-duree) on a phone one video is made the whole-video way: one encoder for the video (the second
            # one that may be open is the light copy of a take being made in the background, makeProxy)
            d = [l for l in ev(pg, 'DIAG.slice(-40)') if 'rendu' in l]
            check(tag + ' : la vidéo est faite en entier (rendu par prise évité), %d encodeurs ouverts ensemble au plus (2 voulus au plus : la vidéo + une copie légère)' % mx,
                  any('rendu par prise évité' in l for l in d) and 1 <= mx <= 2 and clean, (streams, mx, made, d[-3:], [e.get('name') for e in events if 'export' in e.get('name', '')]))
        else:
            check(tag + ' : la vidéo est faite, %d flux, %d encodeurs vidéo ouverts ensemble au plus (voulu %d)' % (streams, mx, min(want, streams)),
                  (streams >= 4 if n >= 4 else streams == n) and mx == min(want, streams) and clean, (streams, mx, made, [e.get('name') for e in events if 'export' in e.get('name', '')]))
        if iphone and n == 4:
            export(pg, 'encoder')
            d = [l for l in ev(pg, 'DIAG.slice(-12)') if 'rendu' in l]
            check(tag + ' : le nouvel essai automatique d’un export prend le chemin sûr (un encodeur pour toute la vidéo)', any('encodée en entier' in l for l in d), d)
        check(tag + ' : aucune erreur', not errs, errs)
        ctx.close()


def run_nudge(b, PW, base, wav, tk):
    ctx, pg, events, errs = page(b, PW, base, True, 'en', 'window.__stalakM2on = 1; window.__stalakM3on = 1; window.__stalakM4on = 1; window.__stalakM5on = 1; window.__stalakGuideOn = 1; window.__stalakNudgeMs = 1500; try { localStorage.setItem("stalak:onbdone", "1"); } catch(e){}')
    edit(pg, wav, tk[:2])
    ev(pg, 'play()'); pg.wait_for_timeout(4000)
    st = pg.evaluate("() => [__ev('S.playing'), !!document.querySelector('.m3-nudge'), document.querySelector('#expFab .expbar-go').classList.contains('gd-pulse')]")
    check('relance : pendant que l’aperçu joue, ni bulle ni battement', st == [True, False, False], st)
    ev(pg, 'stop(true)'); pg.wait_for_timeout(4500)
    st = pg.evaluate("() => [!!document.querySelector('.m3-nudge'), document.querySelector('#expFab .expbar-go').classList.contains('gd-pulse')]")
    check('relance : l’aperçu arrêté, le bouton bat (sans bulle depuis le 19/12)', st == [False, True], st)
    check('relance : aucune erreur', not errs, errs)
    ctx.close()


def run_ab(b, PW, base):
    init = "Object.defineProperty(navigator, 'webdriver', { get: () => false }); try { localStorage.setItem('stalak:homeAB', 'b'); localStorage.setItem('stalak:onbdone', '1'); } catch(e){}"
    ctx, pg, events, errs = page(b, PW, base, True, 'en', init)
    pg.wait_for_timeout(1500)
    v = pg.evaluate("() => [localStorage.getItem('stalak:homeAB2'), localStorage.getItem('stalak:homeAB')]")
    check('A/B : fini depuis le Sprint conversion (7/12, un seul accueil) : plus de tirage sous « stalak:homeAB2 », l’ancienne clé laissée de côté', v[0] is None and v[1] == 'b', v)
    hv1 = [e for e in events if e.get('name') == 'home_view']
    del events[:]
    pg.reload(wait_until='load'); pg.wait_for_function('() => typeof window.__ev === "function" && window.StalakM', timeout=60000); pg.wait_for_timeout(2500)
    hv2 = [e for e in events if e.get('name') == 'home_view']
    check('A/B : home_view envoyé aux deux chargements, la version (ab) seulement le premier', len(hv1) == 1 and hv1[0].get('ab') == v[0] and len(hv2) == 1 and 'ab' not in hv2[0], (hv1, hv2))
    check('A/B : la même version après rechargement', pg.evaluate("() => localStorage.getItem('stalak:homeAB2')") == v[0])
    check('A/B : aucune erreur', not errs, errs)
    ctx.close()


def run_why(b, PW, base):
    for lang in ('en', 'fr'):
        for why, plan in (('pack10', 'creator'), ('wm', 'pro'), ('text', 'pro'), ('menu', 'pro'), ('nowm', 'pro'), ('support', 'creator')):
            ctx, pg, events, errs = page(b, PW, base, True, lang, 'try { localStorage.setItem("stalak:onbdone", "1"); } catch(e){}')
            ev(pg, "apGo('login', { why: %s, mode: 'up' })" % json.dumps(why)); pg.wait_for_timeout(700)
            w = pg.evaluate("() => { const e = document.querySelector('#apWhy'); return e && !e.hidden ? e.textContent.trim() : ''; }")
            check('inscription %s, raison « %s » : une vraie phrase, jamais une clé' % (lang, why), w and not w.startswith('ap.') and not w.startswith('acct.') and len(w) > 20, w)
            ctx.close()


def run_resume(b, PW, base):
    me = {'user': {'id': 'u1', 'email': 'a@b.co', 'displayName': 'sayso'}, 'entitlements': {'plan': 'free', 'features': [], 'limits': {}, 'trialEligible': True}}
    cfg = {'paddle': {'environment': 'sandbox', 'clientToken': 'test_x', 'prices': {'pro': {'month': 'p1', 'year': 'p2'}, 'creator': {'month': 'p3', 'year': 'p4'}}}, 'trial': {'days': 7, 'plans': ['pro', 'creator'], 'offers': ['pro:year', 'pro:month', 'creator:year', 'creator:month']}}
    ctx, pg, events, errs = page(b, PW, base, True, 'en', 'try { localStorage.setItem("stalak:onbdone", "1"); sessionStorage.setItem("stalak:buy", JSON.stringify({ plan: "pro", int: "year", t: Date.now() })); } catch(e){}', me, {'config': cfg})
    pg.wait_for_function('() => __ev("!!(ACCT && ACCT.state.user)")', timeout=30000)
    ev(pg, "window.__co = null, ACCT.checkout = async (p, i, o) => { window.__co = [p, i, !!(o && o.trial)]; }, apRun = f => f(), 0")
    ev(pg, 'plResume()'); pg.wait_for_timeout(600)
    check('connecté après « Start my free week » : le paiement qui s’ouvre est la semaine gratuite de Pro à l’année', pg.evaluate('() => window.__co') == ['pro', 'year', True], pg.evaluate('() => window.__co'))
    me['entitlements']['trialEligible'] = False
    ctx.close()


def main():
    tmp = tempfile.mkdtemp(); site = tmp + '/site'; shutil.copytree(PUBLIC, site); add_probe(site)
    wav = tmp + '/son.wav'; song(wav)
    tk = [os.path.join(PUBLIC, 'demo', 'example', 'take%d.mp4' % i) for i in (1, 2)]
    for i in range(3, 6): shutil.copy(tk[i % 2], tmp + '/take%d.mp4' % i); tk.append(tmp + '/take%d.mp4' % i)
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=site)); threading.Thread(target=srv.serve_forever, daemon=True).start()
    base = 'http://127.0.0.1:%d/' % srv.server_address[1]
    with sync_playwright() as PW:
        b = PW.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
        for f, a in ((run_exports, (wav, tk)), (run_nudge, (wav, tk)), (run_ab, ()), (run_why, ()), (run_resume, ())):
            try: f(b, PW, base, *a)
            except Exception as e: check('déroulé ' + f.__name__, False, str(e)[:500])
        b.close()
    srv.shutdown(); shutil.rmtree(tmp, ignore_errors=True)
    print('%d/%d réussis' % (sum(results), len(results)))
    sys.exit(0 if all(results) else 1)


main()
