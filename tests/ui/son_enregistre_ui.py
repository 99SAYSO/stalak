"""Test of the export of a browser without AudioEncoder (iPhone before iOS 26), demande docs/handoff/chef-exports-par-visite.md.
Python Playwright.

    python3 /abs/path/tests/ui/son_enregistre_ui.py <built public/ folder>

Before (until 2/12), such a browser exported « in real time » (path rt): the takes played and were filmed off the screen,
which closed the tab on long passages (1/12: 8 failed exports of 10). Now the pictures go the usual way (WebCodecs) and only
the sound is recorded (path wr). Chromium has an AudioEncoder: it is taken away here to play an iPhone on iOS 18; its
recorder writes Opus in MP4 (an iPhone writes AAC: same way through the code, other codec settings).

1. The export takes the « wr » path (never rt), makes a playable MP4 with a picture track and a sound track.
2. The sound is in time with the pictures: the exported sound compared with the song's passage, a gap under 30 ms
   (the normal path, measured the same way, gives the reference).
3. Long passage (> 45 s on a phone: the safe way, one video encoded whole): same, in time.
4. A recording that cannot work: the next try goes the real-time way, the person still gets her video.
5. A pack (Creator Plus) works too, the sound recorded only once.
On an iPhone (390 px) and a computer (1280 px), in French and English."""
import functools, http.server, json, os, shutil, sys, tempfile, threading
os.environ.setdefault('PLAYWRIGHT_BROWSERS_PATH', '/opt/pw-browsers')
from playwright.sync_api import sync_playwright

PUBLIC = os.path.abspath(sys.argv[1])
results = []
NO_AE = "Object.defineProperty(window, 'AudioEncoder', { value: undefined, configurable: true, writable: true });"
OPUS = "pickAudioConfig = async sr => ({ codec: 'opus', sampleRate: sr, numberOfChannels: 2, bitrate: 128000 })"
# the gap between the exported sound and the song's passage, in ms (positive: the sound comes late)
GAP = """(async () => {
  const r = await readMp4(new File([lastBlob], 'x.mp4', { type: 'video/mp4' }), { audio: true, video: true });
  if (!r || !r.at || !r.vt) return { err: 'pistes : ' + !!(r && r.vt) + ' ' + !!(r && r.at) };
  const d = await trackAudio(r, { songSrc: true }); if (!d) return { err: 'son illisible' };
  const buf = S.song.buffer, sr = buf.sampleRate;
  // the recorder's own rate (Opus: 48 kHz) brought back to the song's
  if (d.sr !== sr){ const q = d.sr / sr, n = Math.floor(d.mono.length / q), m = new Float32Array(n); for (let i = 0; i < n; i++){ const x = i * q, j = Math.floor(x), f = x - j; m[i] = d.mono[j] * (1 - f) + (d.mono[j + 1] || 0) * f; } d.mono = m; d.sr = sr; }
  const L = buf.getChannelData(0), R = buf.numberOfChannels > 1 ? buf.getChannelData(1) : L, a0 = Math.round(S.segStart * sr);
  const N = Math.round(1.5 * sr), off = Math.round(0.5 * sr), M = Math.round(0.15 * sr);
  const song = new Float32Array(N); for (let i = 0; i < N; i++) song[i] = (L[a0 + off + i] + R[a0 + off + i]) / 2;
  let best = -Infinity, lag = 0;
  for (let k = -M; k <= M; k += 1){ let s = 0; const o = off + k; for (let i = 0; i < N; i += 2) s += song[i] * (d.mono[o + i] || 0); if (s > best){ best = s; lag = k; } }
  const vdur = r.vS.length / 30, adur = d.mono.length / sr;
  return { gapMs: lag / sr * 1000, vdur, adur, vcodec: r.vt.codec, acodec: r.at.codec, size: lastBlob.size };
})()"""


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass


def check(name, ok, info=''):
    results.append(bool(ok))
    print(('PASS ' if ok else 'FAIL ') + name + (('  — ' + str(info)) if info and not ok else ''))


def ev(pg, code):
    return pg.evaluate('s => __ev(s)', code)


def setup(b, lang, iphone, PW, no_ae):
    opts = dict(PW.devices['iPhone 12']) if iphone else {'viewport': {'width': 1280, 'height': 860}}
    ctx = b.new_context(**opts, locale='en-US' if lang == 'en' else 'fr-FR')
    if no_ae: ctx.add_init_script(NO_AE)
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


def open_demo(pg, base, lang):
    pg.goto(base + ('' if lang == 'en' else 'fr/'), wait_until='load', timeout=120000); pg.wait_for_function('window.__ev && window.MP4Box && window.Mp4Muxer', timeout=60000)
    pg.locator('#demoBtn:visible, #heroDemo:visible, #mhEx:visible').click(); pg.wait_for_function('() => __ev("S.step === 4 && S.cuts.length > 0")', timeout=180000); pg.wait_for_timeout(300)
    ev(pg, 'store.set(PP_KEY, 1)')


def export(pg, timeout=240000):
    ev(pg, 'S.done = false')
    pg.evaluate('() => { __ev("exportOne()"); }')
    pg.wait_for_function('() => __ev("S.done === true && !S.exporting") || !!__ev("S.expFailed")', timeout=timeout)
    return ev(pg, GAP)


def diag_lines(pg, word):
    try: return [l for l in pg.evaluate("() => (window.__diag || []).slice ? window.__diag.slice() : []") if word in l]
    except Exception: return []


def run(b, base, lang, iphone, PW, ref):
    tag = ('iPhone' if iphone else 'ordinateur') + ' ' + lang
    ctx, pg, events, errs = setup(b, lang, iphone, PW, True)
    open_demo(pg, base, lang)
    cfg = ev(pg, "(async () => { const a = await pickAudioConfig(44100); return a && { codec: a.codec, rec: !!a.rec }; })()")
    check(tag + ' : sans AudioEncoder, le son sera enregistré (plus le temps réel)', cfg == {'codec': 'rec', 'rec': True}, cfg)
    # 1-2. a short passage, the fast way
    ev(pg, 'S.__se = S.segEnd, S.segEnd = Math.min(S.segEnd, S.segStart + 12)')
    g = export(pg)
    starts = [e for e in events if e.get('name') == 'export_start']; fails = [e for e in events if e.get('name') in ('export_fail', 'export_retry')]
    check(tag + ' : export réussi par le chemin « wr », jamais « rt »', 'err' not in g and not fails and not ev(pg, 'S.realtime') and len(starts) == 1, (g, fails))
    check(tag + ' : MP4 avec image et son, même durée', 'err' not in g and abs(g['vdur'] - g['adur']) < 0.15 and g['vdur'] > 11, g)
    check(tag + ' : son calé sur l’image (écart < 30 ms ; chemin normal : %s ms)' % (None if ref is None else round(ref, 1)), 'err' not in g and abs(g['gapMs']) < 30 and (ref is None or abs(g['gapMs'] - ref) < 25), g)
    # 3. long passage on a phone (safe way), or a long one on a computer: in time too
    ev(pg, 'S.segEnd = Math.min(S.song.duration - 0.5, S.segStart + 48)')
    if ev(pg, 'S.segEnd - S.segStart') > 45:
        g = export(pg, 400000)
        check(tag + ' : passage de plus de 45 s : réussi et calé (écart %s ms)' % (None if 'err' in g else round(g['gapMs'], 1)), 'err' not in g and abs(g['gapMs']) < 30 and abs(g['vdur'] - g['adur']) < 0.15, g)
    ev(pg, 'S.segEnd = Math.min(S.__se, S.segStart + 12)')
    # 4. the recording cannot work (file unreadable): made again the real-time way, the video is there
    ev(pg, "window.__rm = readMp4, readMp4 = async (f, w) => (f.name === 'son.mp4' ? null : window.__rm(f, w)), 0")
    n0 = len(events)
    ev(pg, 'S.done = false'); pg.evaluate('() => { __ev("exportOne()"); }')
    pg.wait_for_function('() => __ev("S.done === true && !S.exporting")', timeout=240000)
    ne = [(e.get('name'), e.get('cat'), (e.get('x') or {}).get('path')) for e in events[n0:]]
    check(tag + ' : enregistrement du son impossible : refait en temps réel, la vidéo est là', ('export_retry', 'encoder', 'wr') in ne and ('export_saved', 'encoder', None) in ne and ev(pg, 'S.recAudioBad === true'), ne)
    ev(pg, "readMp4 = window.__rm, 0"); ev(pg, 'S.recAudioBad = false')
    # 5. a pack of 2 (Creator Plus): the sound recorded once
    if not iphone:
        ev(pg, 'S.__rec = 0'); ev(pg, "window.__ra = recordAudio1, recordAudio1 = async t => { S.__rec++; return window.__ra(t); }, 0")
        ev(pg, "S.pro = true, S.creator = true, (typeof acctPlan === 'function' ? 0 : 0)")
        ok = ev(pg, """(async () => { try { const N = 2; const vcfg = await pickVideoConfig(), acfg = await pickAudioConfig(S.song.buffer.sampleRate); const out = [];
            const list = [S.cuts.slice(), S.cuts.slice().reverse().map((c, i, a) => c)]; S.expX = { t0: performance.now(), st: 'start', path: 'wr' };
            await renderVideos(list, vcfg, acfg, () => {}, (k, ab) => { out.push(ab.byteLength); }); return { n: out.length, rec: S.__rec }; } catch(e){ return { err: String(e && e.message || e) }; } })()""")
        check(tag + ' : pack de 2 vidéos : les 2 faites, le son enregistré une seule fois', ok.get('n') == 2 and ok.get('rec') == 1, ok)
    check(tag + ' : aucune erreur dans la page', not errs, errs)
    ctx.close()


def reference(b, base, PW):
    """the normal path (AudioEncoder, here Opus as in the other tests), measured the same way"""
    ctx, pg, events, errs = setup(b, 'en', False, PW, False)
    open_demo(pg, base, 'en'); ev(pg, OPUS)
    ev(pg, 'S.segEnd = Math.min(S.segEnd, S.segStart + 12)')
    g = export(pg); ctx.close()
    print('référence (chemin normal) :', g)
    return None if 'err' in g else g['gapMs']


def main():
    tmp = tempfile.mkdtemp(prefix='stalak-se-')
    site = os.path.join(tmp, 'site'); shutil.copytree(PUBLIC, site)
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    from _probe import add_probe; add_probe(site)
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=site))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    base = 'http://127.0.0.1:%d/' % srv.server_address[1]
    with sync_playwright() as p:
        b = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'])
        try: ref = reference(b, base, p)
        except Exception as e: ref = None; print('référence impossible :', str(e)[:300])
        for lang, iphone in (('fr', True), ('en', True), ('en', False), ('fr', False)):
            try: run(b, base, lang, iphone, p, ref)
            except Exception as e: check(('iPhone' if iphone else 'ordinateur') + ' ' + lang + ' : déroulé complet', False, str(e)[:400])
        b.close()
    srv.shutdown(); shutil.rmtree(tmp, ignore_errors=True)
    print('%d/%d réussis' % (sum(results), len(results)))
    sys.exit(0 if all(results) else 1)


main()
