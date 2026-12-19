# Marketing & croissance (15/12/2026, plan SEO du Chef, complément de 16 h 55, point 4): 2 free mini-tools, no account, nothing sent.
#   /song-bpm-finder           : drop a song, get its tempo (BPM), worked out in the browser (Web Audio), plus a tap-tempo button
#   /tiktok-safe-zone-checker  : drop a video or a picture, see what TikTok / Reels / Shorts cover (caption, buttons, top bar)
# Why: « action » searches (finder, checker) keep their clicks despite AI answers (Ahrefs, FounderPal, veille RADAR du 15/12).
# Each tool = one page with a link to Stalak (?ref=tool-bpm / tool-safezone).
# DRAFT: TO BE APPROVED BY THE OWNER BEFORE ANY RELEASE. While TOOLS_DRAFT is True: <meta name="robots" content="noindex">,
# not in the sitemap (src/footer.py TOOLS stays empty), linked from nowhere. If he says yes: TOOLS_DRAFT = False and
# TOOLS = [the 2 slugs] in src/footer.py, rebuild. If no: delete this file and the 2 pages in site_src/ before the merge.
# The safe zones are APPROXIMATE (the same rule as the planche-contact skill: top ~8 %, bottom ~20 %, right ~12 % between 35 and
# 80 % of the height); the apps move their buttons with each update, the page says so.
# Run: python3 site_drafts/make_tools.py   (then python3 build_site.py …)
import html as H, json, pathlib, re, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import make_aide as A
REPO = pathlib.Path(__file__).resolve().parent.parent
TOOLS_DRAFT = False  # validé par le propriétaire le 19/12
DATE = '2026-12-15'
CSS = re.search(r'CSS = """(.*?)"""', (REPO / 'site_drafts' / 'make_triller.py').read_text(encoding='utf-8'), re.S).group(1)
CSS += """
.updated{font-size:13.5px;color:#3f5170;margin:-6px 0 12px}
.tool{background:#fff;border:3px solid var(--ink);border-radius:18px;box-shadow:5px 5px 0 var(--ink);padding:16px;margin:14px 0 20px}
.drop{display:block;border:3px dashed #1f6fd6;border-radius:14px;padding:22px 14px;text-align:center;cursor:pointer;background:#f3f8ff;font-weight:600}
.drop.over{background:#d6ecff}.drop input{display:none}
.big{font-family:'Lilita One',system-ui,sans-serif;font-size:64px;line-height:1;color:#0a0d14;margin:12px 0 4px}
.row{display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin:10px 0}
.btn2{font:inherit;font-weight:700;border:3px solid var(--ink);border-radius:12px;background:#ffd23f;padding:9px 14px;cursor:pointer;box-shadow:3px 3px 0 var(--ink)}
.btn2.off{background:#fff}.btn2:active{transform:translate(2px,2px);box-shadow:1px 1px 0 var(--ink)}
.muted{color:#3f5170;font-size:14px}
.stage{position:relative;width:min(100%,360px);aspect-ratio:9/16;margin:12px auto 6px;border:3px solid var(--ink);border-radius:14px;overflow:hidden;background:#0a0d14}
.stage canvas{position:absolute;inset:0;width:100%;height:100%}
.legend span{display:inline-block;margin-right:12px;font-size:14px}.legend i{display:inline-block;width:12px;height:12px;border-radius:3px;margin-right:5px;vertical-align:-1px}
input[type=range]{width:100%}
.draft{background:#ffd23f;border:3px solid var(--ink);border-radius:14px;padding:10px 14px;margin:0 0 16px;font-weight:600}
#v{display:none!important} [hidden]{display:none!important}
"""

BPM_JS = r"""
(function(){
const $ = s => document.querySelector(s), out = $('#bpm'), info = $('#info'), alt = $('#alt');
function show(b, note){ out.textContent = b ? Math.round(b) : '—'; alt.textContent = b ? 'Half time: ' + Math.round(b / 2) + ' · Double time: ' + Math.round(b * 2) : ''; info.textContent = note || ''; }
function bpmOf(buf){
  const sr = buf.sampleRate, n = buf.length, ch = buf.numberOfChannels;
  const start = Math.floor(Math.min(30, buf.duration / 4) * sr), len = Math.min(n - start, Math.floor(90 * sr));
  const hop = 256, frames = Math.floor(len / hop) - 1; if (frames < 200) return 0;
  const env = new Float32Array(frames); let prev = 0;
  const data = []; for (let c = 0; c < ch; c++) data.push(buf.getChannelData(c));
  let lp = 0; const a = Math.exp(-2 * Math.PI * 200 / sr);           // a light low-pass: the kick and the bass carry the beat
  for (let f = 0; f < frames; f++) {
    let e = 0, el = 0;
    for (let i = 0; i < hop; i++) {
      let x = 0; for (let c = 0; c < ch; c++) x += data[c][start + f * hop + i]; x /= ch;
      lp = a * lp + (1 - a) * x; e += x * x; el += lp * lp;
    }
    const v = Math.log(1e-9 + e) + 2 * Math.log(1e-9 + el);
    env[f] = Math.max(0, v - prev); prev = v;
  }
  const w = 32, m = new Float32Array(frames); let s = 0;              // remove the slow trend
  for (let f = 0; f < frames; f++) { s += env[f]; if (f >= w) s -= env[f - w]; m[f] = env[f] - s / Math.min(f + 1, w); if (m[f] < 0) m[f] = 0; }
  const fps = sr / hop, lo = Math.floor(fps * 60 / 200), hi = Math.ceil(fps * 60 / 60);
  const ac = new Float32Array(hi + 2);
  for (let L = lo; L <= hi + 1; L++) { let t = 0; for (let f = L; f < frames; f++) t += m[f] * m[f - L]; ac[L] = t / (frames - L); }
  let best = 0, bestL = 0;
  for (let L = lo + 1; L <= hi; L++) {
    const b = 60 * fps / L, prior = Math.exp(-0.5 * Math.pow(Math.log2(b / 115) / 0.9, 2));   // rap sits between ~70 and ~160
    const sc = (ac[L] + 0.5 * (ac[2 * L] || 0)) * prior;
    if (sc > best && ac[L] >= ac[L - 1] && ac[L] >= ac[L + 1]) { best = sc; bestL = L; }
  }
  if (!bestL) return 0;
  const y0 = ac[bestL - 1], y1 = ac[bestL], y2 = ac[bestL + 1], d = (y0 - y2) / (2 * (y0 - 2 * y1 + y2) || 1);
  let bpm = 60 * fps / (bestL + (Math.abs(d) < 1 ? d : 0));
  while (bpm >= 165) bpm /= 2; while (bpm < 62) bpm *= 2;      // most rap is counted between ~65 and ~160
  return bpm;
}
window.__bpmOf = bpmOf;
async function handle(file){
  if (!file) return; show(0, 'Listening to “' + file.name + '”… (nothing leaves your device)');
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const buf = await ctx.decodeAudioData(await file.arrayBuffer()); ctx.close && ctx.close();
    const b = bpmOf(buf);
    show(b, b ? 'Tempo of “' + file.name + '”. If it sounds twice too fast or too slow, the half or double time below is the one.' : 'No clear beat found in this file. Try the tap button.');
  } catch (e) { show(0, 'This file can’t be read by your browser. Try an MP3, WAV or M4A, or tap along below.'); }
}
const drop = $('#drop'), inp = $('#file');
inp.addEventListener('change', () => handle(inp.files[0]));
['dragenter','dragover'].forEach(k => drop.addEventListener(k, e => { e.preventDefault(); drop.classList.add('over'); }));
['dragleave','drop'].forEach(k => drop.addEventListener(k, e => { e.preventDefault(); drop.classList.remove('over'); }));
drop.addEventListener('drop', e => handle(e.dataTransfer.files[0]));
let taps = [];
$('#tap').addEventListener('click', () => {
  const t = performance.now(); if (taps.length && t - taps[taps.length - 1] > 2500) taps = []; taps.push(t); if (taps.length > 12) taps.shift();
  if (taps.length < 4) { show(0, 'Keep tapping on the beat… (' + taps.length + ')'); return; }
  const b = 60000 * (taps.length - 1) / (taps[taps.length - 1] - taps[0]); show(b, 'Tapped tempo, over your last ' + taps.length + ' taps.');
});
})();
"""

SAFE_JS = r"""
(function(){
const $ = s => document.querySelector(s), cv = $('#cv'), cx = cv.getContext('2d'), vid = $('#v'), img = new Image();
const W = 1080, H = 1920; cv.width = W; cv.height = H;
// APPROXIMATE zones (fractions of the 9:16 frame); the apps move their buttons with each update
const Z = { tiktok:  {top:.08, bottom:.20, right:.13, rTop:.35, rBot:.80, label:'TikTok'},
            reels:   {top:.08, bottom:.22, right:.13, rTop:.40, rBot:.82, label:'Reels'},
            shorts:  {top:.08, bottom:.20, right:.14, rTop:.38, rBot:.80, label:'Shorts'} };
let mode = 'tiktok', src = null;
function draw(){
  cx.fillStyle = '#0a0d14'; cx.fillRect(0, 0, W, H);
  if (src) { const sw = src.videoWidth || src.naturalWidth, sh = src.videoHeight || src.naturalHeight, k = Math.max(W / sw, H / sh);
             cx.drawImage(src, (W - sw * k) / 2, (H - sh * k) / 2, sw * k, sh * k); }
  else { cx.fillStyle = '#d6ecff'; cx.font = '600 54px Rubik, system-ui'; cx.textAlign = 'center'; cx.fillText('Your video goes here', W / 2, H / 2); }
  const z = Z[mode]; cx.fillStyle = 'rgba(230,40,40,.42)';
  cx.fillRect(0, 0, W, H * z.top); cx.fillRect(0, H * (1 - z.bottom), W, H * z.bottom);
  cx.fillRect(W * (1 - z.right), H * z.rTop, W * z.right, H * (z.rBot - z.rTop));
  cx.strokeStyle = '#ffd23f'; cx.lineWidth = 8; cx.setLineDash([28, 18]);
  cx.strokeRect(W * .05, H * z.top, W * (1 - z.right - .05), H * (1 - z.top - z.bottom)); cx.setLineDash([]);
  cx.fillStyle = '#fff'; cx.font = '700 40px Rubik, system-ui'; cx.textAlign = 'left';
  cx.fillText(z.label + ' top bar', 30, H * z.top - 18); cx.fillText('Caption, name, sound', 30, H * (1 - z.bottom) + 60);
  cx.save(); cx.translate(W - 30, H * (z.rTop + z.rBot) / 2); cx.rotate(-Math.PI / 2); cx.textAlign = 'center'; cx.fillText('Buttons', 0, 0); cx.restore();
}
function loop(){ draw(); if (src === vid && !vid.paused) requestAnimationFrame(loop); }
document.querySelectorAll('[data-m]').forEach(b => b.addEventListener('click', () => {
  mode = b.dataset.m; document.querySelectorAll('[data-m]').forEach(x => x.classList.toggle('off', x !== b)); draw(); }));
function handle(file){
  if (!file) return; const url = URL.createObjectURL(file);
  if (file.type.startsWith('video')) { vid.src = url; vid.onloadeddata = () => { src = vid; $('#scrub').hidden = false; draw(); }; vid.load(); }
  else { img.onload = () => { src = img; $('#scrub').hidden = true; draw(); }; img.src = url; }
}
const drop = $('#drop'), inp = $('#file');
inp.addEventListener('change', () => handle(inp.files[0]));
['dragenter','dragover'].forEach(k => drop.addEventListener(k, e => { e.preventDefault(); drop.classList.add('over'); }));
['dragleave','drop'].forEach(k => drop.addEventListener(k, e => { e.preventDefault(); drop.classList.remove('over'); }));
drop.addEventListener('drop', e => handle(e.dataTransfer.files[0]));
$('#pos').addEventListener('input', e => { if (vid.duration) { vid.currentTime = vid.duration * e.target.value / 1000; } });
vid.addEventListener('seeked', draw);
$('#play').addEventListener('click', () => { if (vid.paused) { vid.play(); loop(); } else vid.pause(); });
draw();
})();
"""

TOOLS = [
 dict(slug='song-bpm-finder', ref='tool-bpm',
  title='Song BPM Finder: Get the Tempo of Any Song, Free | Stalak',
  desc='Find the BPM of a song in seconds: drop an MP3, WAV or M4A and get its tempo, worked out in your browser. Nothing is uploaded, no account. Tap tempo too.',
  h1='Song BPM finder',
  answer='Drop a song below to get its tempo in beats per minute (BPM). The file is read by your browser, on your device: nothing is uploaded and you need no account. If you have no file, tap the button on the beat instead.',
  tool='''<div class="tool">
<label class="drop" id="drop">Drop a song here, or tap to choose (MP3, WAV, M4A)<input type="file" id="file" accept="audio/*,video/*"></label>
<p class="big" id="bpm" aria-live="polite">—</p><p class="muted">BPM</p>
<p id="alt" class="muted"></p><p id="info" class="muted"></p>
<div class="row"><button class="btn2" id="tap" type="button">Tap on the beat</button></div>
</div>''', js=BPM_JS,
  how=('How does the BPM finder work?', [
    'It listens to up to 90 seconds of your song, starting about a quarter of the way in, where the beat is usually steady.',
    'It finds where the sound hits hardest (the kick, the snare) and measures the most regular gap between hits.',
    'Most rap sits between about 70 and 160 BPM. A trap beat at 140 can also be counted at 70 (half time): both are shown.']),
  why=('Why know your song’s BPM?', [
    'To cut a video on the beat: at 140 BPM, one beat lasts 0.43 s and one bar of 4 beats lasts 1.7 s.',
    'To pick a TikTok sound or a beat that matches your flow.',
    'To plan a snippet: 8 bars at 140 BPM last about 14 seconds.']),
  faq=[('Is the BPM finder free?', 'Yes, free, with no account and no limit. Your song never leaves your device: the tempo is worked out by your browser.'),
       ('Why does it show half or double the tempo?', 'Many songs can be counted two ways: a trap beat at 140 BPM also feels like 70. Both are shown; pick the one you nod your head to.'),
       ('What files does it read?', 'What your browser can play: usually MP3, WAV, M4A and AAC, and the sound of most videos.')]),
 dict(slug='tiktok-safe-zone-checker', ref='tool-safezone',
  title='TikTok Safe Zone Checker: Reels and Shorts Too, Free | Stalak',
  desc='Check your video against the TikTok, Reels and Shorts safe zones: drop a video or a picture and see what the caption and buttons cover. Free, nothing uploaded.',
  h1='TikTok, Reels and Shorts safe zone checker',
  answer='Drop a vertical video or a picture below to see which parts TikTok, Instagram Reels and YouTube Shorts cover with their caption, buttons and top bar. Keep your text and your face inside the yellow frame. Everything stays on your device: nothing is uploaded and no account is needed.',
  tool='''<div class="tool">
<label class="drop" id="drop">Drop a video or a picture here, or tap to choose<input type="file" id="file" accept="video/*,image/*"></label>
<div class="row" role="group" aria-label="Platform"><button class="btn2" type="button" data-m="tiktok">TikTok</button><button class="btn2 off" type="button" data-m="reels">Reels</button><button class="btn2 off" type="button" data-m="shorts">Shorts</button></div>
<div class="stage"><canvas id="cv" aria-label="Your video with the covered zones in red and the safe frame in yellow"></canvas></div>
<div id="scrub" hidden><input type="range" id="pos" min="0" max="1000" value="0" aria-label="Move through the video"><div class="row"><button class="btn2 off" id="play" type="button">Play / pause</button></div></div>
<video id="v" muted playsinline preload="auto" hidden></video>
<p class="legend"><span><i style="background:rgba(230,40,40,.6)"></i>Covered by the app</span><span><i style="background:#ffd23f"></i>Safe frame</span></p>
<p class="muted">The zones are approximate: the apps move their buttons with each update and from one phone to another. Leave a little margin.</p>
</div>''', js=SAFE_JS,
  how=('What do the apps cover?', [
    '<strong>The bottom</strong> (about the last fifth): your caption, your name and the sound’s name.',
    '<strong>The right side</strong>, around the middle: the like, comment, share and profile buttons.',
    '<strong>The top</strong>: the app’s tabs and search bar.']),
  why=('What should stay inside the safe frame?', [
    'Every word on screen: lyrics, a title, a hook.',
    'Your face, above all your mouth in a lip-sync video.',
    'Your name or your link, if you show it.']),
  faq=[('What is the TikTok safe zone?', 'It is the part of a 9:16 video that the app doesn’t cover with its caption, buttons and top bar. Roughly: leave the top 8 %, the bottom 20 % and a strip on the right side free of text.'),
       ('Is it the same for Reels and Shorts?', 'Close, not identical: Reels covers a bit more at the bottom. The checker shows all three; the zones are approximate.'),
       ('Is my video uploaded?', 'No. The checker reads your file in your browser, on your device. Nothing is sent and no account is needed.')]),
]

def page(T):
    url = '{{URL}}/' + T['slug']
    li = lambda xs: ''.join(f'<li>{x}</li>' for x in xs)
    ld = {'@context': 'https://schema.org', '@graph': [
        {'@type': 'WebApplication', 'name': T['h1'], 'url': 'https://stalak.app/' + T['slug'], 'applicationCategory': 'MultimediaApplication',
         'operatingSystem': 'Any (web browser)', 'offers': {'@type': 'Offer', 'price': '0', 'priceCurrency': 'USD'},
         'publisher': {'@type': 'Organization', 'name': 'Stalak', 'url': 'https://stalak.app/'}, 'description': T['desc']},
        {'@type': 'FAQPage', 'mainEntity': [{'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': a}} for q, a in T['faq']]}]}
    robots = '<meta name="robots" content="noindex">\n' if TOOLS_DRAFT else ''
    band = ('<p class="draft">DRAFT — to approve before any release (plan SEO, 15/12). '
            'Outil à valider : rien n’est mis en ligne sans ton accord.</p>\n') if TOOLS_DRAFT else ''
    return f"""<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{H.escape(T['title'])}</title>
<meta name="description" content="{H.escape(T['desc'])}">
{robots}<link rel="canonical" href="{url}">
<meta property="og:type" content="website"><meta property="og:title" content="{H.escape(T['title'])}"><meta property="og:description" content="{H.escape(T['desc'])}">
<meta property="og:url" content="{url}"><meta property="og:image" content="https://stalak.app/og-en.png">
<link rel="icon" href="/icons/icon-192.png"><link rel="stylesheet" href="/fonts/fonts.css">
<style>
{CSS}
</style>
<link rel="stylesheet" href="/site.css">
<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script>
</head><body>
<a class="back" href="/">← Back to Stalak</a>
<main>
{band}<h1>{H.escape(T['h1'])}</h1>
<p class="updated">Free · no account · nothing uploaded · made by Stalak</p>
<p>{H.escape(T['answer'])}</p>
{T['tool']}
<section class="answer" aria-labelledby="st-h"><h2 id="st-h">Got your takes? Stalak cuts them on the beat</h2>
<p>Stalak is a web app for rappers and singers: upload your song and 2 to 4 takes, it lines each take up with the track, cuts between them on the beat and puts your lyrics on screen, in 9:16 for TikTok, Reels and Shorts.</p>
<p><a class="cta" href="/?ref={T['ref']}">Try Stalak, free</a></p></section>
<h2>{H.escape(T['how'][0])}</h2>
<ul>{li(T['how'][1])}</ul>
<h2>{H.escape(T['why'][0])}</h2>
<ul>{li(T['why'][1])}</ul>
{A.plans_html('en')}<h2>FAQ</h2>
{"".join(f"<details><summary>{H.escape(q)}</summary><p>{H.escape(a)}</p></details>" for q, a in T['faq'])}
</main>
<footer></footer>
<script>{T['js']}</script>
</body></html>
"""

if __name__ == '__main__':
    for T in TOOLS:
        (REPO / 'site_src' / (T['slug'] + '.html')).write_text(page(T), encoding='utf-8')
        print('wrote', T['slug'], '(draft)' if TOOLS_DRAFT else '')
