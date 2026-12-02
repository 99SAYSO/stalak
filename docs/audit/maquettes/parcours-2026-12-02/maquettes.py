import os
os.environ.setdefault('PLAYWRIGHT_BROWSERS_PATH', '/opt/pw-browsers')
from playwright.sync_api import sync_playwright
JS = r"""(v) => {
  const Q = s => document.querySelector(s);
  const m = [...document.querySelectorAll('.hero-m')].find(e => e.getClientRects().length), btn = Q('#heroSong'), proof = Q('#heroProof'), demo = Q('#heroDemo');
  const h1 = [...document.querySelectorAll('h1, h2')].find(e => { const r = e.getBoundingClientRect(); return r.width && r.top > 200 && r.top < 500; });
  const sub = [...document.querySelectorAll('p, span, div')].filter(e => e.children.length <= 1 && /Film a few takes/.test(e.textContent) && e.getClientRects().length).pop();
  const INK = '#0a0d14';
  const card = (w, h, img, pos) => { const d = document.createElement('div'); d.style.cssText = `position:relative;width:${w}px;height:${h}px;border:4px solid ${INK};border-radius:20px;overflow:hidden;box-shadow:0 6px 0 ${INK};background:#000 url(${img}) ${pos || 'center'}/cover;flex:none`; return d; };
  const tag = (txt, css) => { const s = document.createElement('span'); s.style.cssText = 'position:absolute;white-space:nowrap;padding:3px 9px;border-radius:99px;background:#fff;border:2.5px solid ' + INK + ';font:800 11.5px DM Sans,sans-serif;color:' + INK + ';' + css; s.textContent = txt; return s; };
  const mini = (css) => { const d = document.createElement('div'); d.style.cssText = 'position:absolute;width:62px;height:75px;background:var(--mascot) center bottom/contain no-repeat;z-index:3;' + css; return d; };
  const bubble = (txt) => { const b = document.createElement('div');
    b.style.cssText = `position:relative;display:flex;align-items:center;gap:8px;width:max-content;max-width:300px;margin:14px auto 16px;padding:9px 14px 9px 9px;background:#fff;border:3.5px solid ${INK};border-radius:20px;box-shadow:0 5px 0 ${INK};font:400 17px/1.15 "Lilita One",sans-serif;color:${INK};text-align:left`;
    b.innerHTML = `<img src="/emoji/hello.webp" width="40" height="40" style="flex:none"><span>${txt}</span><i style="position:absolute;left:50%;bottom:-12px;width:16px;height:16px;margin-left:-8px;background:#fff;border-right:3.5px solid ${INK};border-bottom:3.5px solid ${INK};transform:rotate(45deg)"></i>`; return b; };
  const hero = (label) => { const w = document.createElement('div'); w.style.cssText = 'position:relative;width:124px;margin:0 auto 22px';
    const c = card(124, 220, '/demo/edit.jpg'); c.append(tag(label, 'left:50%;transform:translateX(-50%);bottom:8px')); w.append(c, mini('left:-58px;bottom:-4px')); return w; };
  if (v === 1){ btn.parentNode.insertBefore(bubble('Tap here to make<br>your first snippet!'), btn); proof.style.display = 'none'; btn.style.boxShadow = '0 0 0 5px #ffd23f, 0 7px 0 5px ' + INK; btn.style.width = 'calc(100% - 14px)'; btn.style.marginLeft = btn.style.marginRight = '7px'; btn.style.boxSizing = 'border-box'; }
  if (v === 2){ m.style.display = 'none'; proof.style.display = 'none'; m.parentNode.insertBefore(hero('From 3 takes · ★ 4.7'), m); }
  if (v === 3){ m.style.display = 'none'; proof.style.display = 'none'; m.parentNode.insertBefore(hero('Your last snippet'), m);
    h1.innerHTML = 'Welcome back!<br>Ready for the next one?'; if (sub) sub.textContent = 'Your last snippet plays here. Tap it to share it again.';
    [...btn.querySelectorAll('*'), btn].forEach(e => [...e.childNodes].forEach(n => { if (n.nodeType === 3 && /Choose my song/.test(n.nodeValue)) n.nodeValue = 'New snippet'; })); if (demo) demo.style.visibility = 'hidden'; }
  if (v === 4){ m.style.display = 'none'; proof.style.display = 'none';
    const row = document.createElement('div'); row.style.cssText = 'display:flex;align-items:center;justify-content:center;gap:10px;margin:0 auto 18px;position:relative';
    const st = document.createElement('div'); st.style.cssText = 'position:relative;width:118px;height:150px;flex:none';
    ['0% 0', '50% 0', '100% 0'].forEach((p, i) => { const c = card(66, 112, '/demo/takes.jpg', p); c.style.backgroundSize = '300% 100%'; c.style.position = 'absolute'; c.style.left = (i * 24) + 'px'; c.style.top = (i * 14) + 'px'; c.style.transform = 'rotate(' + (-8 + i * 8) + 'deg)'; c.style.borderRadius = '13px'; c.style.borderWidth = '3px'; c.style.boxShadow = '0 4px 0 ' + INK; st.append(c); });
    st.append(tag('3 takes', 'left:50%;transform:translateX(-50%);bottom:-12px'));
    const ar = document.createElement('div'); ar.style.cssText = 'font:400 34px "Lilita One";color:#fff;-webkit-text-stroke:2px ' + INK + ';paint-order:stroke fill;flex:none'; ar.textContent = '➜';
    const res = document.createElement('div'); res.style.cssText = 'position:relative;flex:none'; const c = card(104, 184, '/demo/edit.jpg'); res.append(c, tag('1 snippet, on the beat', 'left:50%;transform:translateX(-50%);bottom:-12px'));
    row.append(st, ar, res); m.parentNode.insertBefore(row, m); row.style.marginBottom = '30px'; }
  if (v === 5){ m.style.display = 'none'; proof.style.display = 'none'; const hh = hero('From 3 takes · ★ 4.7'); hh.style.transform = 'scale(.84)'; hh.style.transformOrigin = '50% 100%'; hh.style.marginTop = '-34px'; hh.style.marginBottom = '14px'; m.parentNode.insertBefore(hh, m); if (sub) sub.style.display = 'none';
    btn.parentNode.insertBefore(bubble('Tap here to make<br>your first snippet!'), btn); btn.style.boxShadow = '0 0 0 5px #ffd23f, 0 7px 0 5px ' + INK; btn.style.width = 'calc(100% - 14px)'; btn.style.marginLeft = btn.style.marginRight = '7px'; btn.style.boxSizing = 'border-box'; }
  return [!!m, !!btn, !!h1, sub && sub.tagName];
}"""
with sync_playwright() as PW:
    b = PW.chromium.launch()
    for v in (0, 1, 2, 3, 4, 5):
        ctx = b.new_context(**PW.devices['iPhone 12'], locale='en-US'); pg = ctx.new_page()
        pg.goto('http://127.0.0.1:8851/', wait_until='load'); pg.wait_for_timeout(3500)
        if v: print(v, pg.evaluate(JS, v))
        pg.wait_for_timeout(700); pg.screenshot(path='/tmp/cv/acc/v%d.png' % v); ctx.close()
    b.close()
