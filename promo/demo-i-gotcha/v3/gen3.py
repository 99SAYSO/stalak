# Stalak demo v3 (28 s): built on the beat grid of the song (116 BPM, a bar starts at 8.0 = the drop). python3 gen3.py
import json, random
T = json.load(open('timing3.json')); D = 28.0
B = 60 / 116.0
BEATS = [round(8.0 + B * k, 3) for k in range(-15, 39) if 0 <= 8.0 + B * k < D]
BARS = [t for i, t in enumerate(BEATS) if round((t - 8.0) / B) % 4 == 0]

# ---------- captions (pop on a beat, words light up on beats)
def cap(cid, a, b, words_times, cls):
    spans = ' '.join('<span class="w">%s</span>' % w for w, _ in words_times)
    html = '<div class="cap %s" id="%s">%s</div>' % (cls, cid, spans)
    js = ['tl.set("#%s", {opacity: 1}, %.3f);' % (cid, a)]
    for i, (w, t) in enumerate(words_times):
        if t == 0.0:
            js.append('tl.fromTo("#%s .w:nth-child(%d)", {scale: 1.35}, {scale: 1, duration: 0.24, ease: "back.out(2.4)"}, 0);' % (cid, i + 1)); continue
        js.append('tl.fromTo("#%s .w:nth-child(%d)", {opacity: 0, scale: 2.2, y: -30, rotationX: -80}, {opacity: 1, scale: 1, y: 0, rotationX: 0, duration: 0.24, ease: "back.out(2.4)", immediateRender: true}, %.3f);' % (cid, i + 1, t))
    if b < D: js.append('tl.to("#%s", {opacity: 0, scale: 0.7, duration: 0.12, ease: "power2.in"}, %.3f);' % (cid, b - 0.12))
    return html, js
CAPS = [
    ('k1', 0.0, 3.0, [('GOOD', 0.0), ('SONG.', 0.759)], 'hook a'),
    ('k2', 1.27, 3.0, [('ZERO', 1.276), ('PROMO?', 1.793)], 'hook b ice'),
    ('k3', 5.93, 8.0, [('DROP', 5.931), ('YOUR', 6.19), ('SONG.', 6.448)], 'step a'),
    ('k4', 6.97, 8.0, [('FILM', 6.966), ('3', 7.224), ('TAKES.', 7.483)], 'step b ice'),
    ('k5', 18.34, 23.95, [('UP', 18.345), ('TO', 18.603), ('30', 18.862), ('EDITS', 19.12)], 'step a'),
    ('k6', 19.38, 23.95, [('IN', 19.379), ('1', 19.637), ('CLICK', 19.896)], 'step b ice'),
]
cap_html, cap_js = [], []
for c in CAPS:
    h, j = cap(*c); cap_html.append(h); cap_js += j

# ---------- karaoke (the song's own words, light up word by word; ad time = song time + 3.76)
KAR = [('q1', 9.75, 11.3, [('I', 9.86), ('GET', 10.42), ('SAD,', 10.98)]),
       ('q2', 11.3, 13.3, [('I', 11.38), ('DOUBLE', 11.58), ('UP,', 11.88)]),
       ('q3', 13.3, 14.7, [('IN', 13.50), ('DOUBLE', 13.66), ('CUP,', 13.94)]),
       ('q4', 14.7, 16.35, [('GOT', 14.76), ('IT', 15.0), ('IN', 15.22), ('DOUBLE', 15.56), ('CUP,', 15.92)]),
       ('q5', 16.35, 17.95, [('RACKS', 16.40)])]
for qid, a, b, wt in KAR:
    cap_html.append('<div class="kar" id="%s">%s</div>' % (qid, ' '.join('<span class="w">%s</span>' % w for w, _ in wt)))
    cap_js.append('tl.fromTo("#%s", {opacity: 0, y: 40, scale: 0.8}, {opacity: 1, y: 0, scale: 1, duration: 0.18, ease: "back.out(2)"}, %.3f);' % (qid, a))
    cap_js.append('tl.set("#%s", {opacity: 0}, %.3f);' % (qid, b))
    for i, (w, t) in enumerate(wt):
        cap_js.append('tl.set("#%s .w:nth-child(%d)", {color: "#ffd23f"}, %.3f);' % (qid, i + 1, t))
        cap_js.append('tl.fromTo("#%s .w:nth-child(%d)", {scale: 1.35}, {scale: 1, duration: 0.2, ease: "power2.out", immediateRender: false}, %.3f);' % (qid, i + 1, t))

# ---------- mascot: poses, places (spring moves), squash on landing, a kick on every beat, mouth on the voice
POSES = ['surpris', 'clin', 'pointe', 'fier', 'rire', 'jongle', 'deuxmains']
PSCHED = [('surpris', 0.0), ('clin', 1.793), ('pointe', 3.0), ('fier', 8.0), ('rire', 12.2), ('jongle', 18.0), ('deuxmains', 24.03)]
PLACES = [(0.0, 330, 740, 420), (3.0, 10, 1250, 420), (6.35, 250, 1180, 430), (7.3, 20, 1270, 400), (8.0, 700, 1300, 250),
          (18.0, 290, 1230, 500), (24.03, 290, 1060, 500)]
mj = []
for p, t in PSCHED: mj.append('tl.set(".pose", {opacity: 0}, %.3f); tl.set("#p-%s", {opacity: 1}, %.3f);' % (t, p, t))
for t, l, tp, s in PLACES:
    v = '{x: %d, y: %d, scale: %.4f' % (l, tp, s / 600)
    if t == 0.0: mj.append('tl.set("#masc", %s}, 0);' % v); continue
    mj.append('tl.to("#masc", %s, duration: 0.55, ease: "elastic.out(1, 0.55)"}, %.3f);' % (v, t))
    mj.append('tl.fromTo("#masc-in", {rotation: 0}, {rotation: 14, duration: 0.12, ease: "power2.out", yoyo: true, repeat: 1, immediateRender: false}, %.3f);' % t)
    mj.append('tl.fromTo("#masc-in", {scaleX: 1.22, scaleY: 0.76}, {scaleX: 1, scaleY: 1, duration: 0.5, ease: "elastic.out(1.2, 0.35)", immediateRender: false}, %.3f);' % (t + 0.22))
# the hook: he shakes his head at the raw footage, then the wink
for i in range(6):
    mj.append('tl.fromTo("#masc-in", {rotation: %d}, {rotation: %d, duration: 0.12, ease: "sine.inOut", immediateRender: false}, %.3f);' % ((-11, 11)[i % 2], (11, -11)[i % 2], 0.15 + i * 0.12))
mj.append('tl.to("#masc-in", {rotation: 0, duration: 0.12}, 0.87);')
mj.append('tl.fromTo("#masc-in", {scaleX: 1.25, scaleY: 0.75, y: 0}, {scaleX: 1, scaleY: 1, duration: 0.5, ease: "elastic.out(1.2, 0.35)", immediateRender: false}, 1.793);')
mj.append('tl.fromTo("#masc", {rotation: 0}, {rotation: 10, duration: 0.3, ease: "back.out(2)", immediateRender: false}, 1.793);')
mj.append('tl.to("#masc", {rotation: 0, duration: 0.2}, 2.9);')
# a nod on every beat while the snippet plays (12.2 - 18)
for t in BEATS:
    if 12.2 <= t < 17.9:
        mj.append('tl.fromTo("#masc-in", {rotation: 0, y: 0}, {rotation: -9, y: 16, duration: 0.13, ease: "power2.out", yoyo: true, repeat: 1, immediateRender: false}, %.3f);' % t)
# the kick: scale 1 -> 1.08 -> 1 on every beat (the whole mascot)
for t in BEATS: mj.append('tl.fromTo("#mbeat", {scale: 1.08}, {scale: 1, duration: 0.3, ease: "power2.out", immediateRender: false}, %.3f);' % t)
mj.append('tl.set(".mo", {opacity: 0}, 0); tl.set(".mc", {opacity: 1}, 0);')
for t, op in T['flips']: mj.append('tl.set(".mo", {opacity: %d}, %.3f); tl.set(".mc", {opacity: %d}, %.3f);' % (1 if op else 0, t, 0 if op else 1, t))
pose_html = ''.join('<div class="pose" id="p-%s"><img class="mc" src="assets/mascot/%s-ferme.png" alt=""><img class="mo" src="assets/mascot/%s-ouvert.png" alt=""></div>' % (p, p, p) for p in POSES)

# ---------- beat kicks on the scenes
bj = []
for t in BEATS:
    if 3.0 <= t < 8.0: bj.append('tl.fromTo("#ph-k", {scale: 1.04}, {scale: 1, duration: 0.25, ease: "power2.out", immediateRender: false}, %.3f);' % t)
    if 18.5 <= t < 24.0: bj.append('tl.fromTo("#grid", {scale: 1.03}, {scale: 1, duration: 0.25, ease: "power2.out", immediateRender: false}, %.3f);' % t)
    if 24.0 <= t < D: bj.append('tl.fromTo("#url-k", {scale: 1.1}, {scale: 1, duration: 0.3, ease: "power2.out", immediateRender: false}, %.3f);' % t)
for t in BARS:
    if 0 <= t < 3.0: bj.append('tl.fromTo("#bot-k", {scale: 1.06}, {scale: 1, duration: 0.3, ease: "power2.out", immediateRender: false}, %.3f);' % t)
# the snippet: a punch on each of Stalak's own cuts (export cuts 4.03, 5.07, 6.1, 8.17, 12.3 + 4.951)
for t in [8.98, 10.02, 11.05, 13.12, 17.25]:
    bj.append('tl.fromTo("#proof-k", {scale: 1.07, rotation: -1.2}, {scale: 1, rotation: 0, duration: 0.28, ease: "power3.out", immediateRender: false}, %.3f);' % t)
    bj.append('tl.fromTo("#flash", {opacity: 0.35}, {opacity: 0, duration: 0.12, immediateRender: false}, %.3f);' % t)
for t in BARS:
    if 12.2 <= t < 18.0: bj.append('tl.fromTo("#proof-k", {scale: 1.04}, {scale: 1, duration: 0.3, ease: "power2.out", immediateRender: false}, %.3f);' % t)

# ---------- the 30 edits: tiles with different looks
LOOKS = ['none', 'saturate(1.6) contrast(1.1)', 'grayscale(1) contrast(1.3)', 'sepia(.55) saturate(1.3)', 'hue-rotate(-25deg) saturate(1.4)', 'contrast(1.35) brightness(.9)',
         'saturate(.6) brightness(1.1)', 'hue-rotate(200deg) saturate(.8)', 'brightness(1.15) contrast(.9) saturate(1.2)', 'sepia(.25) hue-rotate(-12deg) contrast(1.2)']
random.seed(3)
tiles = []
for i in range(30):
    c, r = i % 6, i // 6
    tiles.append('<div class="tile" id="t%d" style="left:%dpx; top:%dpx"><img src="assets/tiles/t%d.jpg" style="filter:%s" alt=""><b>#%d</b></div>' % (i, c * 164, r * 290, (i * 7) % 30, LOOKS[i % len(LOOKS)], i + 1))
tile_js = []
order = list(range(30)); random.shuffle(order)
order = [i for i in order if i != 14]
for n, i in enumerate(order):
    t = 18.25 + n * 0.045
    tile_js.append('tl.fromTo("#t%d", {opacity: 0, z: 900, rotationY: %d, rotationX: %d, scale: 0.4}, {opacity: 1, z: 0, rotationY: 0, rotationX: 0, scale: 1, duration: 0.42, ease: "back.out(1.6)"}, %.3f);' % (i, random.choice([-120, 120]), random.choice([-60, 60]), t))

random.seed(7)
snow = ''.join('<i style="left:%dpx; top:%dpx; width:%dpx; height:%dpx; opacity:%.2f"></i>' % (random.randint(0, 1070), random.randint(-300, 1900), s, s, random.uniform(0.35, 0.9)) for s in [random.choice([6, 8, 10, 12, 16]) for _ in range(80)])

h = open('template3.tpl', encoding='utf-8').read()
for k, v in (('{{CAPS}}', '\n'.join(cap_html)), ('{{CAPJS}}', '\n'.join(cap_js)), ('{{POSES}}', pose_html), ('{{MASCJS}}', '\n'.join(mj)), ('{{BEATJS}}', '\n'.join(bj)),
             ('{{TILES}}', ''.join(tiles)), ('{{TILEJS}}', '\n'.join(tile_js)), ('{{SNOW}}', snow), ('{{D}}', str(D))):
    h = h.replace(k, v)
open('index.html', 'w', encoding='utf-8').write(h)
print('index.html', len(h), len(BEATS), 'beats')
