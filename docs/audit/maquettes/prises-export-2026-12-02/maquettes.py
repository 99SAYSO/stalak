import functools, http.server, os, shutil, sys, tempfile, threading
os.environ.setdefault('PLAYWRIGHT_BROWSERS_PATH', '/opt/pw-browsers')
from playwright.sync_api import sync_playwright
sys.path.insert(0, '/home/claude/stalak/tests/ui'); from _probe import add_probe
tmp = tempfile.mkdtemp(); site = tmp + '/site'; shutil.copytree('/home/claude/stalak/public', site); add_probe(site)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=site)); threading.Thread(target=srv.serve_forever, daemon=True).start()
base = 'http://127.0.0.1:%d/' % srv.server_address[1]
ev = lambda pg, c: pg.evaluate('s => __ev(s)', c)
INK = '#0a0d14'
DOTS = """(n, light) => { const d = document.createElement('div'); d.style.cssText = 'display:flex;gap:6px;align-items:center';
  for (let i = 0; i < 3; i++){ const s = document.createElement('i'); s.style.cssText = 'width:22px;height:22px;border-radius:50%;border:2.5px solid ' + (light ? '#fff' : '#0a0d14') + ';display:grid;place-items:center;font:900 12px DM Sans;color:#fff;background:' + (i < n ? '#2ecc71' : 'transparent'); s.textContent = i < n ? '✓' : ''; d.append(s); } return d; }"""
LIST = """() => { const INK = '#0a0d14'; const DOTS = %s;
  document.querySelectorAll('.mq-dots').forEach(e => e.remove());
  const h = [...document.querySelectorAll('*')].find(e => e.children.length === 0 && e.textContent.trim() === 'Add your takes');
  const sub = [...document.querySelectorAll('p')].find(e => /The more you have/.test(e.textContent)); if (sub) sub.textContent = 'Film 3 takes: Stalak cuts between them on the beat.';
  const tt = [...document.querySelectorAll('*')].find(e => e.children.length === 0 && /^Your takes$/.test(e.textContent.trim()));
  if (tt){ const row = document.createElement('div'); row.style.cssText = 'display:flex;align-items:center;gap:10px;margin:8px 0 2px';
    const lab = document.createElement('b'); lab.textContent = '1 of 3 takes'; lab.style.cssText = 'font:800 15px DM Sans;color:#fff'; row.append(DOTS(1, true), lab); (sub || tt).after(row); }
  const toast = document.querySelector('#recDone'); if (toast) toast.style.setProperty('display', 'none', 'important');
  [...document.querySelectorAll('div,p')].filter(e => /Take 1 saved/.test(e.textContent) && e.children.length <= 2).forEach(e => e.style.setProperty('display', 'none', 'important'));
  const bub = document.createElement('div'); bub.style.cssText = 'display:flex;align-items:center;gap:9px;margin:4px 0 10px;padding:9px 12px 9px 9px;background:#fff;border:3.5px solid ' + INK + ';border-radius:20px;box-shadow:0 5px 0 ' + INK + ';font:400 16px/1.15 "Lilita One";color:' + INK;
  bub.innerHTML = '<img src="/emoji/cool.webp" width="40" height="40" style="flex:none"><span>Nice take! 2 more and I cut between them.<br><small style="font:600 13px DM Sans;color:#3d4a63">Tip: another spot or a closer angle.</small></span>';
  if (h){ h.replaceWith(bub); }
  const film = document.querySelector('#recOpen'), next = document.querySelector('#next2');
  [...film.querySelectorAll('*'), film].forEach(e => [...e.childNodes].forEach(n => { if (n.nodeType === 3 && /Film a take/.test(n.nodeValue)) n.nodeValue = n.nodeValue.replace('Film a take', 'Film take 2'); }));
  film.style.setProperty('background', '#1f6fd6', 'important'); film.style.setProperty('color', '#fff', 'important');
  next.textContent = 'Continue with 1 take'; ['background:none', 'border:0', 'box-shadow:none', 'color:#0a0d14', 'font:700 15px DM Sans', 'text-decoration:underline', 'min-height:36px', 'text-shadow:none', '-webkit-text-stroke:0'].forEach(p => { const i = p.indexOf(':'); next.style.setProperty(p.slice(0, i), p.slice(i + 1), 'important'); });
  return [!!h, !!sub, !!tt, !!film, !!next]; }""" % DOTS
CAM = """() => { const INK = '#0a0d14'; const DOTS = %s;
  const t = document.querySelector('#recDone'); if (t){ t.innerHTML = '<b>Take 1 saved ✓</b><br>Now another spot or a closer angle'; }
  const d = DOTS(1, true); d.className = 'mq-dots'; d.style.cssText += ';position:fixed;left:50%%;top:74px;transform:translateX(-50%%);z-index:2147483647'; document.body.append(d);
  if (t) t.style.marginTop = '26px';
  return [!!t]; }""" % DOTS
SHEET = """() => { const INK = '#0a0d14';
  const dim = document.createElement('div'); dim.style.cssText = 'position:fixed;inset:0;background:rgba(10,13,20,.5);z-index:98'; document.body.append(dim);
  const s = document.createElement('div'); s.style.cssText = 'position:fixed;left:0;right:0;bottom:0;z-index:99;padding:22px 18px 26px;background:#fff;border-top:3.5px solid ' + INK + ';border-radius:26px 26px 0 0;font-family:DM Sans;color:' + INK;
  s.innerHTML = '<div style="display:flex;gap:12px;align-items:center"><img src="/emoji/think.webp" width="58" height="58"><div><div style="font:400 23px/1.1 Lilita One">Your snippet is 72 s</div><div style="font:500 15px/1.35 DM Sans;color:#3d4a63;margin-top:4px">On TikTok, 15 to 30 s gets watched to the end, and it exports faster.</div></div></div>'
   + '<div style="display:flex;gap:10px;margin:18px 0 0"><div style="flex:1;padding:12px;border:3px solid #1f6fd6;border-radius:18px;background:#eef6ff"><b style="font:400 20px Lilita One;color:#1f6fd6">30 s</b><div style="font:600 13px DM Sans;color:#3d4a63">the best part, chosen by Stalak</div></div><div style="flex:1;padding:12px;border:3px solid #c9d3e3;border-radius:18px"><b style="font:400 20px Lilita One">72 s</b><div style="font:600 13px DM Sans;color:#3d4a63">all of it</div></div></div>'
   + '<button style="display:block;width:100%;min-height:60px;margin:18px 0 0;border-radius:20px;border:3.5px solid ' + INK + ';background:#1f6fd6;color:#fff;box-shadow:0 6px 0 ' + INK + ';font:400 22px Lilita One">Export 30 s</button>'
   + '<div style="text-align:center;margin-top:14px;font:700 15px DM Sans;text-decoration:underline">Export all 72 s</div>';
  document.body.append(s); return true; }"""
with sync_playwright() as PW:
    b = PW.chromium.launch(args=['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', '--autoplay-policy=no-user-gesture-required'])
    ctx = b.new_context(**PW.devices['iPhone 12'], locale='en-US', permissions=['camera', 'microphone'])
    ctx.add_init_script('window.__stalakM3on = 1;'); ctx.route('**/api/**', lambda r: r.fulfill(status=204, body=''))
    pg = ctx.new_page(); pg.on('pageerror', lambda e: print('ERR', str(e)[:200]))
    pg.goto(base, wait_until='load'); pg.wait_for_function('() => typeof window.__ev === "function" && window.StalakM3', timeout=60000, polling=200); pg.wait_for_timeout(1000)
    pg.set_input_files('#songFile', '/home/claude/stalak/site_src/demo/example/song.mp3'); pg.wait_for_function('() => __ev("!!S.song")', timeout=60000); pg.wait_for_timeout(2500)
    ev(pg, '(S.segA = S.segStart, S.segB = S.segStart + 4, updateSegment(), true)'); ev(pg, 'go(2)'); pg.wait_for_timeout(1500)
    pg.locator('#recOpen').click(); pg.wait_for_function("() => document.documentElement.classList.contains('m3cam') && __ev('!!recStream')", timeout=15000)
    pg.wait_for_function("() => document.querySelector('#recVideo').videoWidth > 0", timeout=15000)
    if ev(pg, 'recDelay'): ev(pg, 'recTimerSet(0)')
    pg.locator('#recGo').click(); pg.wait_for_function("() => __ev(\"(!recRec || recRec.state === 'inactive') && S.takes.filter(t => !t.broll && t.kind !== 'demo').length === 1\")", timeout=40000)
    pg.wait_for_timeout(400); print('cam', pg.evaluate(CAM)); pg.wait_for_timeout(200); pg.screenshot(path='/tmp/cv/pr/m-cam.png')
    pg.locator('#recClose').click(); pg.wait_for_timeout(2500)
    print('list', pg.evaluate(LIST)); pg.wait_for_timeout(300); pg.screenshot(path='/tmp/cv/pr/m-list.png')
    pg.evaluate("document.querySelectorAll('.mq-dots').forEach(e => e.remove())"); ev(pg, 'go(4)'); pg.wait_for_timeout(3000); pg.screenshot(path='/tmp/cv/pr/now-preview.png')
    pg.evaluate(SHEET); pg.wait_for_timeout(300); pg.screenshot(path='/tmp/cv/pr/m-sheet.png')
    b.close()
srv.shutdown()
