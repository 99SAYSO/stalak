"""Test of the export quality (11/12/2026, owner: « quand on exporte, la qualité doit être maximale ; jamais de baisse en
silence », docs/handoff/chef-qualite-export.md). Python Playwright (chromium) + ffmpeg.

    python3 tests/ui/qualite_export_ui.py public/ [folder for the videos]

- a computer, a passage of 12 s: a 1080×1920 file, H.264 High, ≥ 10 Mbit/s measured by ffprobe (16 asked under 30 s), the sound
  at 256 kbit/s or more when the browser has an AAC encoder (the test browser has none: Opus, like fluidite_ui), the measures
  sent with the video (q b16, out o1080, low full);
- an iPhone whose memory is short for full quality: the choice is shown before anything (« Cut to N s (full quality) » or
  « Export lighter (X Mbit/s) »), never a silent drop; « Cut » gives a full-quality file of N s or less, « lighter » a file at the
  bitrate said, measured with low mem;
- an iPhone, a long passage that fits the memory: no more 720p offer before the export;
- the recorder: 12 Mbit/s in 1080p, 8 below, sound 192 kbit/s.
The takes are filmed-like (fine grain), so the encoder really uses the bitrate it is given. Safari on an iPhone cannot be run
here (no WebKit): the iPhone is Chrome with an iPhone's screen and name."""
import base64, functools, http.server, json, os, shutil, subprocess, sys, tempfile, threading
os.environ.setdefault('PLAYWRIGHT_BROWSERS_PATH', '/opt/pw-browsers')
from playwright.sync_api import sync_playwright
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _probe import add_probe

PUBLIC = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else 'public')
OUTDIR = sys.argv[2] if len(sys.argv) > 2 else tempfile.mkdtemp(prefix='qx-out-')
FF, FP = shutil.which('ffmpeg'), shutil.which('ffprobe')
results = []
def check(name, ok, info=''):
    results.append(bool(ok)); print(('PASS ' if ok else 'FAIL ') + name + (('  — ' + str(info)[:400]) if info and not ok else ''), flush=True)
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
BEAT = "0.8*sin(2*PI*60*t)*exp(-25*mod(t,0.5))+0.15*sin(2*PI*440*t)"
def media(site):
    subprocess.run([FF, '-nostdin', '-v', 'error', '-y', '-f', 'lavfi', '-i', "aevalsrc='%s':s=44100:d=62" % BEAT, os.path.join(site, 'beat.wav')], check=True)
    for k in (1, 2, 3):   # 1080×1920 at 30 i/s, moving picture with grain (like a camera), the beat as its sound
        subprocess.run([FF, '-nostdin', '-v', 'error', '-y', '-f', 'lavfi', '-i', 'testsrc2=s=1080x1920:r=30:d=26', '-f', 'lavfi', '-i', "aevalsrc='%s':s=44100:d=26" % BEAT,
                        '-vf', 'hue=h=%d,noise=alls=22:allf=t' % (k * 70), '-shortest', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '16', '-g', '30', '-pix_fmt', 'yuv420p', '-c:a', 'aac',
                        os.path.join(site, 'take%d.mp4' % k)], check=True)
def serve():
    site = os.path.join(tempfile.mkdtemp(prefix='qx-'), 'site'); shutil.copytree(PUBLIC, site); add_probe(site); media(site)
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=site)); threading.Thread(target=srv.serve_forever, daemon=True).start()
    return 'http://127.0.0.1:%d/' % srv.server_address[1], site
def ev(pg, c): return pg.evaluate('s => __ev(s)', c)
def probe(path):
    j = json.loads(subprocess.run([FP, '-v', 'error', '-show_entries', 'stream=codec_type,codec_name,profile,width,height,bit_rate:format=duration,size', '-of', 'json', path], capture_output=True, text=True).stdout)
    v = next(s for s in j['streams'] if s['codec_type'] == 'video'); a = next((s for s in j['streams'] if s['codec_type'] == 'audio'), {})
    return {'w': v.get('width'), 'h': v.get('height'), 'profile': v.get('profile'), 'vbr': int(v.get('bit_rate') or 0), 'abr': int(a.get('bit_rate') or 0), 'acodec': a.get('codec_name'), 'dur': float(j['format']['duration'])}
def open_edit(b, PW, base, site, dev, mem=None):
    opts = dict(PW.devices[dev]) if dev != 'ordinateur' else {'viewport': {'width': 1280, 'height': 860}}
    ctx = b.new_context(**opts, locale='fr-FR'); events = []
    ctx.add_init_script('window.__stalakSCon = 1; window.__stalakM2on = 1; window.__stalakM3on = 1; window.__stalakM4on = 1; window.__stalakM5on = 1; try { localStorage.setItem("stalak:tuto", "1"); localStorage.setItem("stalak:onbdone", "1"); } catch(e){}')
    def api(r):
        if r.request.url.split('?')[0].endswith('/api/event'):
            try: events.append(json.loads(r.request.post_data or '{}'))
            except Exception: pass
        r.fulfill(status=204, body='')
    ctx.route('**/api/**', api)
    pg = ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    pg.goto(base + 'fr/', wait_until='load'); pg.wait_for_function('window.__ev && window.MP4Box', timeout=30000)
    pg.set_input_files('#songFile', os.path.join(site, 'beat.wav')); pg.wait_for_function('() => __ev("!!S.song")', timeout=30000)
    pg.set_input_files('#takeFiles', [os.path.join(site, 'take%d.mp4' % k) for k in (1, 2, 3)])
    pg.wait_for_function('() => __ev("S.takes.length === 3 && S.takes.every(t => t.status !== \'pending\')")', timeout=180000)
    ev(pg, "go(4)")
    try: pg.wait_for_function('() => __ev("S.step === 4 && S.cuts.length > 0")', timeout=30000)
    except Exception: print('DEBUG', ev(pg, '[S.step, S.cuts.length, S.takes.map(t => [t.status, t.offset, t.kind]), canGo(4), DIAG.slice(-8)]')); raise
    # the test browser has no AAC encoder: Opus (same pictures); the free plan's screen 8 skipped (store PP_KEY), no filter
    ev(pg, "S.lyrics.mode = 'none', setFilter('none', true), store.set(PP_KEY, 1), S.askedExp = true, pickAudioConfig = async sr => ({ codec: 'opus', sampleRate: sr, numberOfChannels: 2, bitrate: 256000 })")
    if mem: ev(pg, 'S.memMB = %d' % mem)
    return ctx, pg, errs, events
def passage(pg, secs):
    ev(pg, "(() => { S.segA = S.segStart; S.segB = Math.min(S.song.duration, S.segStart + %s); rebuild(); })()" % secs)
    return ev(pg, 'S.segEnd - S.segStart')
def export_file(pg, name, timeout=900000):
    pg.wait_for_function('() => __ev("!S.exporting && !!lastBlob")', timeout=timeout)
    b64 = pg.evaluate("() => __ev(\"new Promise(r => { const f = new FileReader(); f.onload = () => r(f.result); f.readAsDataURL(lastBlob); })\")")
    path = os.path.join(OUTDIR, name); open(path, 'wb').write(base64.b64decode(b64.split(',', 1)[1])); return path
def okx(events): return [e.get('x') for e in events if e.get('name') == 'export_ok']

with sync_playwright() as PW:
    b = PW.chromium.launch(); base, site = serve()
    # ---- 1. a computer, 12 s: full quality
    ctx, pg, errs, events = open_edit(b, PW, base, site, 'ordinateur')
    d = passage(pg, 12); ev(pg, 'lastBlob = null'); pg.evaluate('() => { __ev("S.skipAsk = true, exportOne()"); }')
    p = probe(export_file(pg, 'ordinateur-12s.mp4')); x = (okx(events) or [{}])[-1]
    check('ordinateur, %.1f s : fichier 1080×1920, H.264 High' % d, p['w'] == 1080 and p['h'] == 1920 and p['profile'] == 'High', p)
    check('ordinateur : ≥ 10 Mbit/s mesurés (%.1f)' % (p['vbr'] / 1e6), p['vbr'] >= 10e6, p)
    check('ordinateur : 16 Mbit/s demandés sous 30 s (journal)', any('16.0 Mbit/s' in l for l in ev(pg, 'DIAG') if l.startswith('qualité') or 'qualité :' in l), [l for l in ev(pg, 'DIAG') if 'qualité' in l][-3:])
    check('ordinateur : mesures envoyées avec la vidéo (q b16, out o1080, low full)', x.get('q') == 'b16' and x.get('out') == 'o1080' and x.get('low') == 'full', x)
    # the recorder's settings (a camera of 1920×1080, then 1280×720)
    rec = ev(pg, "[1920, 1280].map(w => { recStream = { getVideoTracks: () => [{ getSettings: () => ({ width: w, height: w * 9 / 16 }) }] }; const o = recOptions(''); return [o.videoBitsPerSecond, o.audioBitsPerSecond]; })")
    check('prises filmées : 12 Mbit/s en 1080p, 8 en dessous, son 192 kbit/s', rec == [[12e6, 192000], [8e6, 192000]], rec)
    if errs: check('ordinateur : aucune erreur', False, errs)
    ctx.close()
    # ---- 2. an iPhone whose memory is short for full quality: the choice, then « Cut » (full quality)
    ctx, pg, errs, events = open_edit(b, PW, base, site, 'iPhone 15 Pro', mem=60)
    d = passage(pg, 12); ev(pg, 'lastBlob = null'); pg.evaluate('() => { __ev("S.skipAsk = true, exportOne()"); }'); pg.wait_for_timeout(2500)
    scr = pg.evaluate("() => { const s = document.querySelector('.sc-li'); return s ? [s.querySelector('h2').textContent, [...s.querySelectorAll('button.sc-btn')].map(b => b.textContent)] : null; }")
    if not scr: print('DEBUG', ev(pg, '[S.memMB, memBudget(), Math.round(memNeed(1, 16e6)), S.exporting, DIAG.slice(-6)]'))
    check('iPhone, mémoire courte : le choix avant tout (couper en qualité max / plus léger), rien d’exporté', scr and 'qualité max' in scr[0] and len(scr[1]) == 2 and scr[1][0].startswith('Couper à') and 'Mbit/s' in scr[1][1] and not ev(pg, 'S.exporting'), scr)
    pg.screenshot(path=os.path.join(OUTDIR, 'ecran-memoire.png'))
    check('iPhone : compteur export_mem_offer', any(e.get('name') == 'export_mem_offer' for e in events))
    pg.click('.sc-li .sc-ligo'); pg.wait_for_timeout(1500)
    p = probe(export_file(pg, 'iphone-coupe.mp4')); d2 = ev(pg, 'S.segEnd - S.segStart'); x = (okx(events) or [{}])[-1]
    check('« Couper » : passage raccourci (%.1f s → %.1f s), toujours en 1080×1920' % (d, d2), d2 < d and p['w'] == 1080 and p['h'] == 1920, (d2, p))
    check('« Couper » : qualité max gardée (≥ 10 Mbit/s mesurés : %.1f ; q b16, low full)' % (p['vbr'] / 1e6), p['vbr'] >= 10e6 and x.get('q') == 'b16' and x.get('low') == 'full', (p, x))
    if errs: check('iPhone (couper) : aucune erreur', False, errs)
    ctx.close()
    # ---- 3. the same, « Export lighter »: the bitrate said on the button, and measured
    ctx, pg, errs, events = open_edit(b, PW, base, site, 'iPhone 15 Pro', mem=60)
    passage(pg, 12); ev(pg, 'lastBlob = null'); pg.evaluate('() => { __ev("S.skipAsk = true, exportOne()"); }'); pg.wait_for_timeout(2500)
    lab = pg.evaluate("() => { const b = document.querySelector('.sc-li .sc-lifull'); return b && b.textContent; }")
    pg.click('.sc-li .sc-lifull'); pg.wait_for_timeout(1500)
    p = probe(export_file(pg, 'iphone-leger.mp4')); x = (okx(events) or [{}])[-1]
    said = float((lab or '0').split('(')[-1].split(' ')[0].replace(',', '.') or 0)
    check('« Plus léger » : le débit est dit sur le bouton (%s)' % lab, 3 <= said < 16, lab)
    check('« Plus léger » : 1080×1920, débit mesuré proche de celui dit (%.1f pour %.1f), mesures low mem' % (p['vbr'] / 1e6, said), p['w'] == 1080 and abs(p['vbr'] / 1e6 - said) <= max(1.5, said * 0.2) and x.get('low') == 'mem', (p, x))
    if errs: check('iPhone (léger) : aucune erreur', False, errs)
    ctx.close()
    # ---- 4. an iPhone, a long passage that fits the memory: no 720p offer any more, the export starts at full quality
    ctx, pg, errs, events = open_edit(b, PW, base, site, 'iPhone 15 Pro', mem=4000)
    ev(pg, 'S.segStart = 0, S.segEnd = 50'); pg.evaluate('() => { __ev("S.skipAsk = true, exportOne()"); }'); pg.wait_for_timeout(4000)
    scr = pg.evaluate("() => !!document.querySelector('.sc-li')"); started = ev(pg, '!!S.exporting')
    check('iPhone, passage de 50 s qui tient en mémoire : plus de proposition 720p, l’export démarre en qualité max (10 Mbit/s au-delà de 30 s… 12 sous 60 s)', not scr and started and any('12.0 Mbit/s' in l for l in ev(pg, 'DIAG') if 'qualité' in l), (scr, started, [l for l in ev(pg, 'DIAG') if 'qualité' in l][-2:]))
    ev(pg, 'S.cancel = true'); pg.wait_for_timeout(1500); ctx.close()
    n = sum(results); print('%d/%d réussis' % (n, len(results))); sys.exit(0 if n == len(results) else 1)
