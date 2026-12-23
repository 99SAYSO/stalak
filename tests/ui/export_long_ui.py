"""Test of the phones' export (owner's list of 23/12, n° 8 and 9: long exports on an iPhone, Android). Python Playwright, ffmpeg.

    python3 /abs/path/tests/ui/export_long_ui.py <built public/ folder> [part: 1 | 2 | 3 | 4 | 5] [folder for screenshots]

1. iPhone, the page left in the middle: the export lets go of its decoders and its encoder, waits, says « Te revoilà » once the
   page is back and goes on from the last finished piece. The file is the same as an export never interrupted (every picture,
   in the same place, the sound whole), at the same bitrate. Counted export_resumed, never export_fail nor export_retry.
2. Android, the encoder taken back by the phone with the page left, then an encoder that breaks and one that stops answering with
   the page on screen: the video is made each time, without the recorded way.
3. Memory: never more than 3 takes open at once, few pictures waiting, the file kept as Blobs; a take whose decoder fails once is
   read again, not through the browser's own player.
4. iPhone before iOS 26 (the sound recorded): left in the middle, the sound is recorded again and the file is whole.
5. The pictures an iPhone writes after a key picture but shows before it are left out when starting from that key picture; the
   texts of the export screen (phone 390 px, computer 1280 px, French and English); the sizes and the memory."""
import base64, functools, http.server, json, os, re, shutil, subprocess, sys, tempfile, threading
os.environ.setdefault('PLAYWRIGHT_BROWSERS_PATH', '/opt/pw-browsers')
from playwright.sync_api import sync_playwright

PUBLIC = os.path.abspath(sys.argv[1])
PART = sys.argv[2] if len(sys.argv) > 2 else ''
SHOTS = sys.argv[3] if len(sys.argv) > 3 else None
results = []
OPUS = "pickAudioConfig = async sr => ({ codec: 'opus', sampleRate: sr, numberOfChannels: 2, bitrate: 128000 })"
# the page left and back, as the browser says it
HIDE = """v => { window.__hid = v; Object.defineProperty(document, 'hidden', { configurable: true, get: () => !!window.__hid });
  Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => window.__hid ? 'hidden' : 'visible' });
  document.dispatchEvent(new Event('visibilitychange')); }"""
# the video encoders and decoders of the page, watched: how many are open; __kill() makes the open encoders fail, __mute stops their answers
SPY = """(() => { const E = window.VideoEncoder, D = window.VideoDecoder; window.__encs = new Set(); window.__decs = new Set(); window.__maxDec = 0; window.__maxQ = 0; window.__nEnc = 0;
  window.VideoEncoder = class extends E { constructor(o){ const st = { o }; super({ output: (c, m) => { if (!st.mute && !st.dead) o.output(c, m); }, error: e => { if (!st.dead) o.error(e); } }); st.enc = this; this.__st = st; }
    configure(c){ if (c.width >= 720) { window.__encs.add(this.__st); window.__nEnc++; window.__cfg = c; } super.configure(c); }
    encode(f, k){ if (this.__st.mute) return; super.encode(f, k); window.__maxQ = Math.max(window.__maxQ, this.encodeQueueSize); }
    flush(){ return this.__st.mute ? new Promise(() => {}) : super.flush(); }
    close(){ window.__encs.delete(this.__st); super.close(); } };
  window.VideoDecoder = class extends D { constructor(o){ super(o); } configure(c){ window.__decs.add(this); if (window.__count) window.__maxDec = Math.max(window.__maxDec, window.__decs.size); super.configure(c); }
    decode(c){ if (window.__failDec > 0 && window.__count && --window.__failDec === 0){ throw new Error('decode error (test)'); } super.decode(c); }
    close(){ window.__decs.delete(this); super.close(); } };
  window.__kill = m => { for (const s of [...window.__encs]){ s.dead = true; s.o.error(new DOMException(m, 'QuotaExceededError' === m ? m : 'EncodingError')); } };
  window.__mute = () => { for (const s of window.__encs) s.mute = true; }; })();"""


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass


def check(name, ok, info=''):
    results.append(bool(ok))
    print(('PASS ' if ok else 'FAIL ') + name + (('  — ' + str(info)) if info and not ok else ''), flush=True)


def ev(pg, code):
    return pg.evaluate('s => __ev(s)', code)


def setup(b, PW, dev, base, lang='fr', demo=True):
    opts = dict(PW.devices[dev]) if dev != 'ordi' else {'viewport': {'width': 1280, 'height': 860}}
    ctx = b.new_context(**opts, locale='fr-FR' if lang == 'fr' else 'en-US')
    ctx.add_init_script('window.__stalakM2on = window.__stalakM3on = window.__stalakM4on = window.__stalakM5on = 1;' + SPY)
    events = []
    def on_event(route):
        try: events.append(json.loads(route.request.post_data or '{}'))
        except Exception: pass
        route.fulfill(status=200, content_type='application/json', body='{"ok":true}')
    ctx.route('**/api/event', on_event)
    ctx.route('**/api/**', lambda r: r.fallback() if r.request.url.endswith('/api/event') else r.fulfill(status=204, body=''))
    pg = ctx.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    pg.goto(base + ('fr/' if lang == 'fr' else ''), wait_until='load', timeout=120000); pg.wait_for_function('window.__ev && window.MP4Box', timeout=60000)
    pg.wait_for_timeout(500)
    if demo:
        pg.evaluate("() => document.querySelector('#demoBtn').click()"); pg.wait_for_function('() => __ev("S.step === 4 && S.cuts.length > 0")', timeout=180000)
        pg.wait_for_timeout(500); ev(pg, 'store.set(PP_KEY, 1), S.askedExp = true, acctHas = f => true, planTags(), ' + OPUS)
    return ctx, pg, events, errs


def start(pg):
    pg.evaluate("() => { window.__count = true; window.__maxDec = 0; window.__maxQ = 0; __ev('lastBlob = null, S.done = false, S.skipAsk = true, exportOne(), 0'); }"); pg.wait_for_function('() => __ev("S.exporting || !!lastBlob")', timeout=60000)


def upto(pg, p):
    pg.wait_for_function('p => __ev("S.expP") >= p', arg=p, timeout=120000, polling=30)


def finish(pg, name):
    pg.wait_for_function('() => __ev("!S.exporting")', timeout=200000); pg.wait_for_timeout(300)
    if not ev(pg, '!!lastBlob'): return None
    s = pg.evaluate("() => __ev(\"new Promise(r => { const f = new FileReader(); f.onload = () => r(f.result); f.readAsDataURL(lastBlob); })\")")
    path = os.path.join(TMP, name + '.mp4'); open(path, 'wb').write(base64.b64decode(s.split(',', 1)[1])); return path


def probe(path):
    if not path: return {}
    r = json.loads(subprocess.run(['ffprobe', '-v', 'error', '-count_frames', '-show_streams', '-of', 'json', path], capture_output=True, text=True).stdout)['streams']
    v = [x for x in r if x['codec_type'] == 'video'][0]; a = [x for x in r if x['codec_type'] == 'audio'][0]
    e = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-f', 'null', '-'], capture_output=True, text=True).stderr
    t = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v', '-show_entries', 'packet=pts_time', '-of', 'csv=p=0', path], capture_output=True, text=True).stdout.split()
    t = [float(x.strip(',')) for x in t]; gaps = [round(q - p, 3) for p, q in zip(t, t[1:])]
    return {'n': int(v['nb_read_frames']), 'w': v['width'], 'h': v['height'], 'br': int(v['bit_rate']), 'vd': float(v['duration']), 'ad': float(a['duration']), 'an': int(a['nb_read_frames']), 'err': e[:200], 'even': all(0.032 <= x <= 0.035 for x in gaps)}


def close_to(p, q):
    """the least alike pair of pictures of two videos (dB): a picture missing, doubled or out of place falls well under 20"""
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-i', q, '-lavfi', '[0:v]scale=270:-2[a];[1:v]scale=270:-2[b];[a][b]psnr=stats_file=-', '-f', 'null', '-'], capture_output=True, text=True).stdout
    v = [float(x) if x != 'inf' else 99 for x in re.findall(r'psnr_avg:(\S+)', r)]; return (round(min(v), 1), len(v)) if v else (0, 0)


def total(pg): return ev(pg, 'Math.round((S.segEnd - S.segStart) * OUT_FPS)')
def names(events): return [(e.get('name'), e.get('cat')) for e in events if 'export' in e.get('name', '')]
def diag(pg): return [x for x in ev(pg, 'DIAG.slice(-60)') if 'export' in x or 'rendu' in x or 'images :' in x]


def part1(b, base, PW):
    ctx, pg, events, errs = setup(b, PW, 'iPhone 13', base); n = total(pg)
    start(pg); f0 = finish(pg, 'plain'); p0 = probe(f0)
    check('iPhone, sans coupure : %d images, 1080×1920, son entier' % n, p0.get('n') == n and p0['w'] == 1080 and p0['h'] == 1920 and abs(p0['ad'] - n / 30) < 0.1 and p0['even'] and not p0['err'], p0)
    # two light copies of the preview (they are made two at a time) ready just as the export starts: their decoders must not stay open
    ev(pg, '''(async () => { window.__late = []; for (const tk of S.takes.filter(t => t.live && t.kind === "video").slice(0, 2)){ const d = await videoSpec(tk);
      const L = newLive(Object.assign({}, d, { samples: d.samples.map(x => Object.assign({}, x, d.file ? { data: null } : {})) }), "copy"); await L.src.frameAt(1); window.__late.push([tk, L]); } })()''')
    del events[:]
    start(pg); k = ev(pg, 'window.__late.map(([tk, L]) => { liveSet(tk, L); return tk.liveNext === L; })')
    check('(test) deux copies de l’aperçu arrivent au départ de l’export', k == [True, True], k)
    upto(pg, 0.45); pg.evaluate(HIDE, True); pg.wait_for_timeout(1500)
    check('iPhone, page quittée : décodeurs et encodeur lâchés, l’export attend', pg.evaluate('[window.__encs.size, window.__decs.size]') == [0, 0] and ev(pg, 'S.exporting'), pg.evaluate('[window.__encs.size, window.__decs.size]'))
    check('iPhone, page quittée : noté comme parti (si le téléphone ferme la page)', pg.evaluate("() => JSON.parse(localStorage.getItem('stalak:expRun')).left") is True)
    at = ev(pg, 'S.expP'); pg.wait_for_timeout(700); check('iPhone, page quittée : plus rien ne tourne', ev(pg, 'S.expP') == at)
    pg.evaluate(HIDE, False); pg.wait_for_timeout(700)
    if ev(pg, 'S.exporting'):
        check('iPhone, de retour : « Te revoilà » sur l’écran d’export', pg.evaluate("() => { const e = document.querySelector('#expRetry'); return !e.hidden && e.textContent.includes('Te revoilà'); }"), pg.evaluate("document.querySelector('#expRetry').textContent"))
        if SHOTS: pg.screenshot(path=os.path.join(SHOTS, 'reprise-iphone-fr.png'))
    f1 = finish(pg, 'left'); p1 = probe(f1); d = [x for x in diag(pg) if 'reprise à l’image' in x]
    check('iPhone, coupure : repris au milieu, pas depuis le début', len(d) == 1 and int(d[0].rsplit(' ', 1)[1]) >= 60, diag(pg)[-8:])
    check('iPhone, coupure : le fichier est entier (images, son, pas de trou)', p1.get('n') == n and p1.get('even') and not p1.get('err') and p1.get('an') == p0.get('an'), (p1, p0))
    c = close_to(f0, f1) if f1 else None
    check('iPhone, coupure : les mêmes images que sans coupure', c and c[0] > 27 and c[1] == n, c)
    check('iPhone, coupure : même débit', abs(p1.get('br', 0) - p0['br']) < p0['br'] * 0.08, (p1.get('br'), p0['br']))
    check('iPhone, coupure : compté « repris », ni raté ni refait', ('export_resumed', 'hidden') in names(events) and [x for x, _ in names(events)].count('export_ok') == 1 and not [x for x, _ in names(events) if x in ('export_fail', 'export_retry')], names(events))
    # left twice
    start(pg); upto(pg, 0.3); pg.evaluate(HIDE, True); pg.wait_for_timeout(500); pg.evaluate(HIDE, False); upto(pg, 0.75); pg.evaluate(HIDE, True); pg.wait_for_timeout(500); pg.evaluate(HIDE, False)
    p2 = probe(finish(pg, 'twice')); check('iPhone, deux coupures : le fichier est entier', p2.get('n') == n and p2['even'] and not p2['err'], (p2, diag(pg)[-6:]))
    # cancelled while away
    del events[:]
    start(pg); upto(pg, 0.3); pg.evaluate(HIDE, True); pg.wait_for_timeout(300); ev(pg, 'S.cancel = true'); pg.wait_for_function('() => __ev("!S.exporting")', timeout=20000); pg.evaluate(HIDE, False)
    check('iPhone, annulé pendant l’attente : l’export s’arrête', not ev(pg, '!!lastBlob'))
    check('iPhone : aucune erreur dans la page', not errs, errs); ctx.close()


def part2(b, base, PW):
    ctx, pg, events, errs = setup(b, PW, 'Pixel 5', base); n = total(pg)
    start(pg); upto(pg, 0.4); pg.evaluate(HIDE, True); pg.wait_for_timeout(400)
    check('Android, page quittée : l’export continue tant que le téléphone le laisse faire', pg.evaluate('window.__encs.size') == 1)
    pg.evaluate("window.__kill('Codec reclaimed due to inactivity')"); pg.wait_for_timeout(800); check('Android, encodeur repris par le téléphone : l’export attend', ev(pg, 'S.exporting') and pg.evaluate('window.__encs.size') == 0)
    pg.evaluate(HIDE, False); p = probe(finish(pg, 'and1')); d = diag(pg)
    check('Android, de retour : vidéo entière', p.get('n') == n and p['even'] and not p['err'], (p, d[-6:]))
    check('Android : compté « repris », pas de 2e export, pas la méthode d’avant', ('export_resumed', 'hidden') in names(events) and not [x for x, _ in names(events) if x in ('export_fail', 'export_retry')] and not ev(pg, 'wcBadOn()'), names(events))
    del events[:]; start(pg); upto(pg, 0.5); pg.evaluate("window.__kill('Encoding error.')"); p = probe(finish(pg, 'and2'))
    check('Android, encodeur en erreur, page à l’écran : reprise, vidéo entière', p.get('n') == n and p['even'] and ('export_resumed', 'encoder') in names(events) and not ev(pg, 'wcBadOn()'), (p, names(events)))
    del events[:]; start(pg); upto(pg, 0.5); pg.evaluate('window.__mute()'); p = probe(finish(pg, 'and3'))
    check('Android, encodeur qui ne répond plus : reprise au bout de 12 s, vidéo entière', p.get('n') == n and p['even'] and ('export_resumed', 'encoder') in names(events), (p, names(events), diag(pg)[-5:]))
    check('Android : aucune erreur dans la page', not errs, errs); ctx.close()


def part3(b, base, PW):
    ctx, pg, events, errs = setup(b, PW, 'iPhone 13', base); n = total(pg)
    ev(pg, "(() => { window.__ab = 0; const T = Mp4Muxer.ArrayBufferTarget; Mp4Muxer.ArrayBufferTarget = class extends T { constructor(){ super(); if (S.exporting) window.__ab++; } }; })()")
    pg.wait_for_function('() => __ev("proxyMaking === 0 && proxyQueue.length === 0")', timeout=120000)
    start(pg); p = probe(finish(pg, 'mem'))
    check('mémoire : 3 prises ouvertes au plus (à l’image, la suivante, une qui revient tout de suite)', pg.evaluate('window.__maxDec') <= 3, pg.evaluate('window.__maxDec'))
    check('mémoire : 5 images en attente de l’encodeur au plus', pg.evaluate('window.__maxQ') <= 5, pg.evaluate('window.__maxQ'))
    check('mémoire : le fichier n’est jamais monté en entier dans la page', pg.evaluate('window.__ab') == 0 and p.get('n') == n)
    pg.evaluate('window.__failDec = 40'); start(pg); p = probe(finish(pg, 'dec')); d = diag(pg)
    check('décodeur en échec une fois : relu, sans le lecteur du navigateur', p.get('n') == n and any('nouvel essai' in x for x in d) and not any('par le lecteur vidéo' in x for x in d) and pg.evaluate('window.__failDec') == 0, d[-8:])
    check('mémoire : aucune erreur dans la page', not errs, errs); ctx.close()


def part4(b, base, PW):
    ctx, pg, events, errs = setup(b, PW, 'iPhone 13', base); n = total(pg)
    ev(pg, "pickAudioConfig = async sr => ({ codec: 'rec', rec: true, sampleRate: sr, numberOfChannels: 2 })")
    start(pg); upto(pg, 0.4); pg.evaluate(HIDE, True); pg.wait_for_timeout(1500); pg.evaluate(HIDE, False)
    p = probe(finish(pg, 'rec')); d = ev(pg, 'DIAG.slice(-14)')
    check('iPhone d’avant iOS 26 (son enregistré), coupure : vidéo entière, son entier', p.get('n') == n and p['even'] and abs(p['ad'] - n / 30) < 0.15 and not p['err'], (p, d))
    check('iPhone d’avant iOS 26 : aucune erreur dans la page', not errs, errs); ctx.close()


def part5(b, base, PW):
    for dev, lang in (('iPhone 13', 'fr'), ('Pixel 5', 'en'), ('ordi', 'fr'), ('ordi', 'en')):
        ctx, pg, events, errs = setup(b, PW, dev, base, lang, demo=False); tag = dev + ' ' + lang
        if dev == 'iPhone 13':
            r = ev(pg, """(async () => { const D = window.VideoDecoder; const got = []; window.VideoDecoder = class { constructor(o){ this.o = o; this.state = 'configured'; this.decodeQueueSize = 0; } configure(){} decode(c){ got.push(Math.round(c.timestamp / 1e4)); this.o.output({ timestamp: c.timestamp, close(){} }); } async flush(){} close(){} };
              // written: 0 K, 3, 1, 2, then 6 K with 4 and 5 after it (shown before), then 7, 8
              const order = [0, 3, 1, 2, 6, 4, 5, 9, 7, 8, 10, 11], s = order.map(i => ({ cts: i * 10, dts: 0, duration: 10, timescale: 1000, is_sync: i === 0 || i === 6, data: new Uint8Array(4) }));
              const mk = () => new FrameSource({ samples: s, config: {}, rot: 0, minCts: 0, fps: 100, codec: 'x' });
              const a = mk(); a.depth = 3; await a.frameAt(0.07); const jump = got.slice(); got.length = 0; const c = mk(); await c.frameAt(0); await c.frameAt(0.05); const on = got.slice(); window.VideoDecoder = D; return [jump, on]; })()""")
            check('images d’avant une image clé (vidéos d’iPhone) : sautées quand on part de cette image clé', r[0][:2] == [6, 9] and 4 not in r[0] and 5 not in r[0], r)
            check('… et gardées quand on arrive du début du fichier', 4 in r[1] and 5 in r[1], r)
            m = ev(pg, "(() => { S.cuts = []; const t = memNeed(1, 10e6, 120), u = memNeed(1, 16e6, 29); return [t, u, memBudget()]; })()")
            check('iPhone : 2 min en qualité maximale tiennent dans la mémoire prévue', m[0] <= m[2] and m[1] <= m[2], m)
        if dev == 'ordi': want = {'fr': 'Reste sur Stalak jusqu’à la fin', 'en': 'Stay on Stalak until it’s done'}[lang]
        else: want = {'fr': 'Ne verrouille pas ton téléphone', 'en': 'Don’t lock your phone'}[lang]
        for lit in (True, False):
            ev(pg, "expOpen(), expStayUi(%s), %s" % ('true' if lit else 'false', 'expResumeSay()' if lit else "($('#expRetry').hidden = true)")); pg.wait_for_timeout(500)
            g = pg.evaluate("() => { const q = document.querySelector('#expRetry'), y = document.querySelector('#expScreen .expstay'), e = q.hidden ? y : q, r = e.getBoundingClientRect(), c = document.querySelector('#expCancel').getBoundingClientRect(); return { t: e.textContent, in: r.left >= 0 && r.right <= innerWidth && r.height > 0, cancel: c.bottom <= innerHeight && c.height > 0, wide: document.documentElement.scrollWidth <= innerWidth }; }")
            w = {'fr': 'Te revoilà', 'en': 'Welcome back'}[lang] if lit else want if dev == 'ordi' else {'fr': 'touche-le de temps en temps', 'en': 'tap it from time to time'}[lang]
            check('%s : écran d’export, « %s »' % (tag, w), w in g['t'] and g['in'] and g['cancel'] and g['wide'], g)
            if SHOTS: pg.screenshot(path=os.path.join(SHOTS, 'ecran-%s-%s-%d.png' % (dev.split()[0], lang, lit)))
        ev(pg, "expStayUi(true)"); check(tag + ' : « %s »' % want, want in pg.evaluate("document.querySelector('#expScreen .expstay').textContent"))
        check(tag + ' : aucune erreur dans la page', not errs, errs); ctx.close()


TMP = tempfile.mkdtemp(prefix='stalak-long-')


def main():
    site = os.path.join(TMP, 'site'); shutil.copytree(PUBLIC, site)
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    from _probe import add_probe; add_probe(site)
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=site))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    base = 'http://127.0.0.1:%d/' % srv.server_address[1]
    with sync_playwright() as p:
        b = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'])
        for i, f in enumerate((part1, part2, part3, part4, part5), 1):
            if PART and PART != str(i): continue
            try: f(b, base, p)
            except Exception as e: check('partie %d, déroulé complet' % i, False, str(e)[:600])
        b.close()
    srv.shutdown(); shutil.rmtree(TMP, ignore_errors=True)
    print('%d/%d réussis' % (sum(results), len(results)))
    sys.exit(0 if all(results) else 1)


main()
