"""Test of app/fondu-duree (5/12). Python Playwright.

    python3 /abs/path/tests/ui/fondu_duree_ui.py <built public/ folder> [folder for screenshots]

1. Signed-in home on a phone (iPhone 12 and iPhone SE, French and English): a soft fade just above the bottom bar (what scrolls
   under it melts into the background, never cut clean); scrolled to the bottom, « Continue » stops above the fade, whole and
   touchable. Not there when signed out, nor on a computer.
   The fade is drawn under the round « + » of the bar, never over it.
2. Export on a simulated iPhone (3 takes, 15 s passage): one video is made the whole-video way (« rendu par prise évité »), and
   export_ok carries its buckets (fmt, kind, path, dur, took, mem, res, takes; not the step). On a computer the stream per take
   stays."""
import functools, http.server, json, os, shutil, subprocess, sys, tempfile, threading
os.environ.setdefault('PLAYWRIGHT_BROWSERS_PATH', '/opt/pw-browsers')
from playwright.sync_api import sync_playwright
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from _probe import add_probe

PUBLIC = os.path.abspath(sys.argv[1])
SHOTS = sys.argv[2] if len(sys.argv) > 2 else None
results = []
ME = {'user': {'id': 'u1', 'email': 'a@b.co', 'displayName': 'sayso'}, 'entitlements': {'plan': 'free', 'features': [], 'limits': {}}, 'stats': {'videosWeek': 3}}
OK_KEYS = {'fmt': ['916', '45', '11', '169'], 'kind': ['one', 'pack'], 'path': ['wc', 'wr', 'rt', 'none'], 'dur': ['d15', 'd30', 'd60', 'dlong'],
           'took': ['t10', 't30', 't60', 't180', 'tlong'], 'mem': ['m1', 'm2', 'm4', 'm8', 'unk'], 'res': ['r720', 'r1080', 'r4k'], 'takes': ['k2', 'k3', 'k4p']}
OPUS = "pickAudioConfig = async sr => ({ codec: 'opus', sampleRate: sr, numberOfChannels: 2, bitrate: 128000 })"
INIT = ('window.__stalakM2on=1;window.__stalakM3on=1;window.__stalakM4on=1;window.__stalakM5on=1;window.__stalakGuideOn=1;'
        'try{localStorage.setItem("stalak:onbdone","1");localStorage.setItem("stalak:snips","1");localStorage.setItem("stalak:tuto","1");'
        'localStorage.setItem("stalak:gd:home","1");localStorage.setItem("stalak:gd2","1")}catch(e){}')


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass


def check(name, ok, info=''):
    results.append(bool(ok))
    print(('PASS ' if ok else 'FAIL ') + name + (('  — ' + str(info)) if info and not ok else ''))


def ev(pg, code):
    return pg.evaluate('s => __ev(s)', code)


FADE = """() => { const t = document.querySelector('#tabBar'), c = getComputedStyle(t, '::before'), tb = t.getBoundingClientRect();
  return { on: c.content !== 'none' && c.display !== 'none', h: parseFloat(c.height) || 0, top: tb.top, pe: c.pointerEvents }; }"""
END = """() => { const w = document.querySelector('.wrap'); w.scrollTop = w.scrollHeight; }"""
GO = """() => { const g = document.querySelector('#mhNew .mh-go'); if (!g) return null; const r = g.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, h = document.elementFromPoint(x, y);
  return { top: r.top, bottom: r.bottom, hit: !!h && (h === g || g.contains(h)) }; }"""


PLUS = """() => { const b = document.querySelector('#tabBar .tab-plus'), t = document.querySelector('#tabBar'); if (!b) return null;
  const r = b.getBoundingClientRect(), y = t.getBoundingClientRect().top - 3.5 - 8, bg = getComputedStyle(b).backgroundColor.match(/\\d+/g).slice(0, 3).map(Number);
  return { x: r.left + 14, y, bg }; }"""


def home(b, base, dev, lang, signed, tag):
    ctx = b.new_context(**dev, locale='fr-FR' if lang == 'fr' else 'en-US')
    ctx.add_init_script(INIT)
    ctx.route('**/api/**', lambda r: r.fulfill(status=200, content_type='application/json', body=json.dumps(ME)) if signed and r.request.url.split('?')[0].endswith('/api/me') else r.fulfill(status=204, body=''))
    pg = ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    pg.goto(base + ('fr/' if lang == 'fr' else ''), wait_until='load')
    pg.wait_for_function('() => typeof window.__ev === "function"', timeout=60000)
    if signed:
        pg.wait_for_function('() => __ev("!!(ACCT && ACCT.state.user)")', timeout=60000); pg.wait_for_timeout(1200)
        ev(pg, "LP.offered = { name: 'neva die', at: Date.now() - 3 * 3600e3, takes: 3 }, hb2Key = '', hb2Ui(), 0")
    pg.wait_for_timeout(1200)
    f = pg.evaluate(FADE)
    pg.evaluate(END); pg.wait_for_timeout(600)
    g = pg.evaluate(GO)
    g = g or {}
    # (5/12 1 h, the owner) the round « + » stays clean: a point of it inside the fade band keeps the colour of the button
    p = pg.evaluate(PLUS)
    if p:
        from PIL import Image; import io
        im = Image.open(io.BytesIO(pg.screenshot())).convert('RGB'); sc = im.width / pg.viewport_size['width'] if pg.viewport_size else 3
        px = im.getpixel((int(p['x'] * sc), int(p['y'] * sc))); g['plus'] = (px, p['bg'])
        g['plusOk'] = all(abs(a - b) <= 6 for a, b in zip(px, p['bg']))
    if SHOTS: pg.screenshot(path=os.path.join(SHOTS, 'fondu-%s.png' % tag))
    ctx.close()
    return f, g, errs


def make_media(d):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'lavfi', '-i', 'sine=frequency=220:duration=40', '-f', 'lavfi', '-i', 'anoisesrc=d=40:a=0.05',
                    '-filter_complex', '[0][1]amix=inputs=2', '-ar', '48000', '-ac', '2', d + '/song.wav'], check=True)
    for i in range(1, 4):
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'lavfi', '-i', 'testsrc2=size=720x1280:rate=30:duration=30', '-f', 'lavfi', '-i', 'sine=frequency=%d:duration=30' % (200 + 40 * i),
                        '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-g', '30', '-c:a', 'aac', '-shortest', d + '/t%d.mp4' % i], check=True)


def export(b, base, media, dev, tag):
    ctx = b.new_context(**dev, locale='en-US')
    ctx.route('**/api/**', lambda rt: rt.fulfill(status=204, body=''))
    pg = ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    pg.goto(base, wait_until='load'); pg.wait_for_function('() => typeof window.__ev === "function" && window.MP4Box', timeout=60000); pg.wait_for_timeout(800)
    pg.set_input_files('#songFile', media + '/song.wav'); pg.wait_for_function('() => __ev("!!S.song && S.song.music.ready")', timeout=120000); ev(pg, 'stop(true)')
    ev(pg, 'go(2)'); pg.set_input_files('#takeFiles', [media + '/t%d.mp4' % i for i in range(1, 4)])
    pg.wait_for_function('() => __ev("S.takes.filter(t => !t.broll).length") >= 3 && !document.querySelector("#next2").disabled', timeout=300000)
    pg.wait_for_timeout(1500)
    ev(pg, '(typeof segPut === "function" ? segPut(5, 20) : (S.segStart = 5, S.segEnd = 20)), rebuild(false), 0'); ev(pg, 'go(4)')
    pg.wait_for_function('() => __ev("S.step === 4 && S.cuts.length > 0")', timeout=120000); pg.wait_for_timeout(1200)
    ev(pg, 'store.set(PP_KEY, 1), ' + OPUS)
    ev(pg, "ACCT.event = (n, x) => { (window.__evs = window.__evs || []).push(Object.assign({ name: n }, x)); }")
    ev(pg, 'exportOne()')
    pg.wait_for_function('() => __ev("S.done === true && !S.exporting") || !!__ev("S.expFailed")', timeout=600000, polling=250)
    d = ev(pg, 'DIAG.slice(-80)')
    evs = pg.evaluate('() => window.__evs || []')
    ctx.close()
    return d, evs, errs


with tempfile.TemporaryDirectory() as tmp:
    site = tmp + '/site'; shutil.copytree(PUBLIC, site); add_probe(site)
    media = tmp + '/media'; os.makedirs(media); make_media(media)
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=site))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    base = 'http://127.0.0.1:%d/' % srv.server_address[1]
    with sync_playwright() as PW:
        wk = PW.webkit.launch()
        for dn in ('iPhone 12', 'iPhone SE'):
            for lang in ('en', 'fr'):
                tag = '%s-%s' % (dn.replace(' ', '').lower(), lang)
                f, g, errs = home(wk, base, PW.devices[dn], lang, True, tag)
                check('%s %s connecté : fondu au-dessus de la barre' % (dn, lang), f['on'] and 24 <= f['h'] <= 48 and f['pe'] == 'none', f)
                check('%s %s connecté : le gros bouton au-dessus du fondu' % (dn, lang), g and g.get('bottom', 9e9) <= f['top'] - f['h'], (g, f))
                check('%s %s connecté : le gros bouton se touche' % (dn, lang), g and g.get('hit'), g)
                check('%s %s connecté : le fondu ne passe pas sur le rond « + »' % (dn, lang), g.get('plusOk'), g.get('plus'))
                check('%s %s connecté : pas d’erreur' % (dn, lang), not errs, errs)
        f, g, errs = home(wk, base, PW.devices['iPhone 12'], 'en', False, 'iphone12-out')
        check('iPhone 12 non connecté : pas de fondu', not f['on'], f)
        f, g, errs = home(wk, base, {'viewport': {'width': 1280, 'height': 800}}, 'en', True, 'ordi')
        check('ordinateur connecté : pas de fondu', not f['on'], f)
        wk.close()
        cr = PW.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
        d, evs, errs = export(cr, base, media, PW.devices['iPhone 12'], 'ios')
        ok = [e for e in evs if e.get('name') == 'export_ok']; st = [e for e in evs if e.get('name') == 'export_start']
        check('iPhone : une vidéo faite en entier (rendu par prise évité)', any('rendu par prise évité' in l for l in d), [l for l in d if 'rendu' in l][-3:])
        check('iPhone : export_ok une fois', len(ok) == 1, evs)
        x = ok[0].get('x', {}) if ok else {}
        check('iPhone : export_ok porte ses cases (sans « st »)', set(x) == set(OK_KEYS) and all(x[k] in OK_KEYS[k] for k in OK_KEYS), x)
        check('iPhone : passage 15 s (case « d30 » : 15 à 30 s), 3 prises, 720p', x.get('dur') == 'd30' and x.get('takes') == 'k3' and x.get('res') == 'r720', x)
        check('iPhone : mêmes res/takes que export_start', bool(st) and all(st[0].get('x', {}).get(k) == x.get(k) for k in ('res', 'takes')), (st, x))
        check('iPhone : pas d’erreur', not errs, errs)
        d, evs, errs = export(cr, base, media, {'viewport': {'width': 1280, 'height': 800}}, 'ordi')
        check('ordinateur : le rendu par prise reste', any(l.split('  ', 1)[-1].startswith('rendu par prise :') for l in d) and not any('évité' in l for l in d), [l for l in d if 'rendu' in l][-3:])
        check('ordinateur : export_ok porte ses cases', any(e.get('name') == 'export_ok' and set(e.get('x', {})) == set(OK_KEYS) for e in evs), evs)
        cr.close()
    srv.shutdown()

print('%d/%d' % (sum(results), len(results)))
sys.exit(0 if all(results) else 1)
