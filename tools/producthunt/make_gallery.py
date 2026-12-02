# Marketing & croissance (02/12/2026): the Product Hunt gallery for the launch of 8/12 (1270 × 760, PNG, max 3 MB each).
# Brand look (sky, snow, logo, Lilita One / Rubik, ink cards) and only real material: 99Sayso's real takes and edit
# (site_src/demo/, with his consent, docs/marketing/DEMO.md) and real screenshots of the app (site_src/aide/en-*.jpg, 29/11/2026).
# Run: python3 tools/producthunt/make_gallery.py  -> docs/marketing/producthunt/gallery-<n>.png
import base64, html as H, os, pathlib, re, sys
os.environ.setdefault('PLAYWRIGHT_BROWSERS_PATH', '/opt/pw-browsers')
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent.parent
OUT = ROOT / 'docs' / 'marketing' / 'producthunt'
sys.path.insert(0, str(ROOT / 'site_drafts'))
import make_og as O   # logo, fonts, snow

def img(rel):
    p = ROOT / rel
    return O.data(p, 'image/jpeg' if p.suffix == '.jpg' else 'image/webp')

CSS = """@font-face{font-family:'Lilita One';src:url('%s')}@font-face{font-family:'Rubik';src:url('%s');font-weight:300 900}
html,body{margin:0;width:1270px;height:760px;overflow:hidden}
body{position:relative;background:#1f6fd6 radial-gradient(circle at 20%% 15%%,rgba(255,255,255,.16),transparent 45%%);font-family:Rubik,sans-serif;color:#0a0d14}
.flake{position:absolute;border-radius:50%%;background:#fff;opacity:.75}
.logo{position:absolute;left:56px;top:38px;height:70px;width:auto;overflow:visible}
h1{position:absolute;left:56px;top:128px;margin:0;color:#fff;font:400 60px/1.04 'Lilita One',sans-serif;text-shadow:0 5px 0 #0a0d14;max-width:1160px}
.sub{position:absolute;left:58px;top:%dpx;margin:0;color:#fff;font-weight:700;font-size:28px;line-height:1.3;max-width:1100px}
.card{background:#fff;border:5px solid #0a0d14;border-radius:28px;box-shadow:0 8px 0 #0a0d14;overflow:hidden}
.ph{position:absolute;border:5px solid #0a0d14;border-radius:30px;box-shadow:0 8px 0 #0a0d14;overflow:hidden;background:#000}
.ph img{display:block;width:100%%;height:100%%;object-fit:cover}
.lbl{position:absolute;color:#fff;font:400 30px/1 'Lilita One',sans-serif;text-shadow:0 3px 0 #0a0d14;text-align:center}
.arrow{position:absolute;color:#fff;font:400 90px/1 'Lilita One',sans-serif;text-shadow:0 5px 0 #0a0d14}
.url{position:absolute;right:56px;bottom:34px;color:#fff;font:400 34px/1 'Lilita One',sans-serif;text-shadow:0 4px 0 #0a0d14}
.step{position:absolute;width:350px}
.step .shot{height:360px;border:5px solid #0a0d14;border-radius:24px;box-shadow:0 8px 0 #0a0d14;overflow:hidden;background:#fff}
.step .shot img{width:100%%;display:block}
.step b{display:block;margin-top:18px;color:#fff;font:400 32px/1.1 'Lilita One',sans-serif;text-shadow:0 3px 0 #0a0d14}
.num{display:inline-block;width:46px;height:46px;line-height:46px;text-align:center;border-radius:50%%;background:#fff;color:#0a0d14;border:4px solid #0a0d14;margin-right:10px;font-size:28px}
.plans{position:absolute;left:56px;top:300px;display:flex;gap:26px}
.plan{width:362px;box-sizing:border-box;padding:24px 26px;background:#fff;border:5px solid #0a0d14;border-radius:28px;box-shadow:0 8px 0 #0a0d14}
.plan h2{margin:0 0 4px;font:400 40px/1.05 'Lilita One',sans-serif}
.plan .pr{font-weight:800;font-size:26px;margin-bottom:12px;color:#1a64c8}
.plan ul{margin:0;padding-left:22px;font-size:22px;line-height:1.35;font-weight:500}
.plan li{margin:3px 0}
.mascot{position:absolute}
"""

def page(body, sub_top=212):
    return ('<!doctype html><html><head><meta charset="utf-8"><style>' + CSS % (O.LILITA, O.RUBIK, sub_top) + '</style></head><body>'
            + O.flakes() + O.LOGO + body + '<div class="url">stalak.app</div></body></html>')

PICS = [
 # 1. hero: the promise, the real edit next to the 3 takes
 ('1-hero', page(
  '<h1 style="font-size:56px">Make your snippet look<br>like a music video</h1>'
  '<p class="sub" style="top:300px">Film a few takes of your song.<br>Stalak cuts them on the beat,<br>lips in sync, lyrics on screen.</p>'
  '<p class="sub" style="top:470px;font-size:24px;opacity:.95">Free · in your browser · nothing to install</p>'
  '<div class="ph" style="right:285px;top:150px;width:290px;height:515px"><img src="%s"></div>'
  '<img class="mascot" src="%s" style="right:40px;top:300px;width:240px">' % (img('site_src/demo/edit.jpg'), img('site_src/emoji/cool.webp')))),
 # 2. before / after
 ('2-before-after', page(
  '<h1>3 takes in, 1 edit out</h1><p class="sub">Real takes by 99Sayso, the rapper who built Stalak. One cut per bar, lip sync locked.</p>'
  '<div class="card" style="position:absolute;left:56px;top:330px;width:560px;height:325px"><img src="%s" style="width:100%%;height:100%%;object-fit:cover;display:block"></div>'
  '<div class="lbl" style="left:56px;width:570px;top:680px">Before: 3 takes</div>'
  '<div class="arrow" style="left:660px;top:430px">→</div>'
  '<div class="ph" style="left:800px;top:300px;width:230px;height:409px"><img src="%s"></div>'
  '<div class="lbl" style="left:1045px;top:470px;text-align:left">After:<br>Stalak’s<br>edit</div>' % (img('site_src/demo/takes.jpg'), img('site_src/demo/edit.jpg')), sub_top=212)),
 # 3. how it works, real screenshots of the app
 ('3-how-it-works', page(
  '<h1>How it works</h1>'
  '<div class="step" style="left:56px;top:225px"><div class="shot"><img src="%s"></div><b><span class="num">1</span>Pick your song</b></div>'
  '<div class="step" style="left:460px;top:225px"><div class="shot"><img src="%s"></div><b><span class="num">2</span>Add 2+ takes</b></div>'
  '<div class="step" style="left:864px;top:225px"><div class="shot"><img src="%s"></div><b><span class="num">3</span>Cut on the beat</b></div>'
  % (img('site_src/aide/en-song.jpg'), img('site_src/aide/en-takes.jpg'), img('site_src/aide/en-edit.jpg')))),
 # 4. one session, many posts
 ('4-packs', page(
  '<h1>One session, a week of snippets</h1>'
  '<p class="sub" style="top:212px;max-width:650px">Tap Shuffle for a new edit of the same takes. With Creator Plus, make a pack of 5 to 30 videos, each cut differently, from as few as 2 takes.</p>'
  '<div class="step" style="left:840px;top:200px;width:360px"><div class="shot" style="height:500px"><img src="%s"></div></div>'
  '<img class="mascot" src="%s" style="left:120px;top:430px;width:250px">' % (img('site_src/aide/en-pack.jpg'), img('site_src/emoji/hype.webp')))),
 # 5. music video mode (16:9)
 ('5-music-video', page(
  '<h1>Or the whole song, in 16:9</h1><p class="sub">Music video mode for YouTube: effects on the drops, choruses and breaks. For subscribers.</p>'
  '<div class="card" style="position:absolute;left:315px;top:300px;width:640px;height:360px;border-radius:28px"><img src="%s" style="width:100%%;height:100%%;object-fit:cover;display:block"></div>'
  % img('site_src/demo/clip.jpg'))),
 # 6. pricing
 ('6-pricing', page(
  '<h1>Free to start</h1><p class="sub">Prices in US dollars. Taxes added at checkout where they apply.</p>'
  '<div class="plans">'
  '<div class="plan"><h2>Free</h2><div class="pr">$0 · no account</div><ul><li>Unlimited videos</li><li>Auto cuts on the beat</li><li>Lyrics on screen</li><li>9:16 export</li><li>Small watermark</li></ul></div>'
  '<div class="plan"><h2>Stalak Pro</h2><div class="pr">$7.99/mo · 7-day trial</div><ul><li>No watermark</li><li>16:9 music video mode</li><li>Karaoke lyrics</li><li>Auto lyrics</li><li>All filters &amp; effects</li></ul></div>'
  '<div class="plan"><h2>Creator Plus</h2><div class="pr">$14.99/mo</div><ul><li>Everything in Pro</li><li>Packs of 5 to 30 videos</li><li>Automatic cloud saving</li><li>Talk to a human</li></ul></div>'
  '</div>')),
]


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as p:
        b = p.chromium.launch(); pg = b.new_page(viewport={'width': 1270, 'height': 760}, device_scale_factor=1)
        for name, html in PICS:
            pg.set_content(html, wait_until='load')
            pg.evaluate('document.fonts.ready.then(() => document.fonts.size)'); pg.wait_for_timeout(300)
            assert pg.evaluate("document.fonts.check('60px \"Lilita One\"')"), 'Lilita One not loaded'
            over = pg.evaluate("[...document.querySelectorAll('h1,.sub,.lbl,.step,.plan,.card,.ph')].filter(e=>{const r=e.getBoundingClientRect();return r.right>1270||r.bottom>760}).map(e=>e.className||e.tagName)")
            if over: print('  ! goes past the edge:', name, over)
            out = OUT / ('gallery-' + name + '.png')
            pg.screenshot(path=str(out)); print('wrote', out, out.stat().st_size // 1024, 'KB')
        b.close()


if __name__ == '__main__':
    main()
