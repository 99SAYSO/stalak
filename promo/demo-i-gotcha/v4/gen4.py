# Stalak demo v4 (30.6 s). Every section starts on a beat of the song (116 BPM). python3 gen4.py
import json, random
T = json.load(open('timing4.json')); D = 30.6; B = 60 / 116.0
SECT = [(0.005, 9.311), (9.311, 15.515), (15.515, 22.753), (22.753, D)]   # beat grids (the music jumps between them)
BEATS = [round(a + B * k, 3) for a, b in SECT for k in range(40) if a + B * k < b - 0.01]

def bt(sec, n): return round(SECT[sec][0] + B * n, 3)

# ---------- captions: clean fade + rise, no bounce
def cap(cid, a, b, wt, cls):
    html = '<div class="cap %s" id="%s">%s</div>' % (cls, cid, ' '.join('<span class="w">%s</span>' % w for w, _ in wt))
    js = ['tl.set("#%s", {opacity: 1}, %.3f);' % (cid, a)]
    for i, (w, t) in enumerate(wt):
        if t == 0.0: continue
        js.append('tl.fromTo("#%s .w:nth-child(%d)", {opacity: 0, y: 34, rotationX: -60, transformPerspective: 700}, {opacity: 1, y: 0, rotationX: 0, duration: 0.3, ease: "power3.out"}, %.3f);' % (cid, i + 1, t))
    js.append('tl.to("#%s", {opacity: 0, y: -24, duration: 0.18, ease: "power2.in"}, %.3f);' % (cid, b - 0.18))
    return html, js
CAPS = [('k1', 0.0, 3.0, [('GOOD', 0.0), ('SONG.', bt(0, 1))], 'hook a'),
        ('k2', bt(0, 2), 3.0, [('ZERO', bt(0, 2)), ('PROMO?', bt(0, 3))], 'hook b ice'),
        ('k3', bt(0, 7), 7.2, [('DROP', bt(0, 7)), ('YOUR', bt(0, 7) + 0.13), ('SONG.', bt(0, 8))], 'step a'),
        ('k4', bt(0, 9), 7.2, [('FILM', bt(0, 9)), ('3', bt(0, 9) + 0.13), ('TAKES.', bt(0, 10))], 'step b ice'),
        ('k5', bt(3, 1), 26.6, [('UP', bt(3, 1)), ('TO', bt(3, 1) + 0.13), ('30', bt(3, 2)), ('EDITS', bt(3, 2) + 0.13)], 'step a'),
        ('k6', bt(3, 3), 26.6, [('IN', bt(3, 3)), ('1', bt(3, 3) + 0.13), ('CLICK', bt(3, 4))], 'step b ice')]
ch, cj = [], []
for c in CAPS:
    h, j = cap(*c); ch.append(h); cj += j
# karaoke: the song's own words (ad time = song time + 10.245)
O = 10.245
KAR = [('q1', 16.2, 17.75, [('I', 6.10), ('GET', 6.66), ('SAD,', 7.22)]),
       ('q2', 17.75, 19.8, [('I', 7.62), ('DOUBLE', 7.82), ('UP,', 8.12)]),
       ('q3', 19.8, 21.1, [('IN', 9.74), ('DOUBLE', 9.90), ('CUP,', 10.18)]),
       ('q4', 21.1, 22.7, [('GOT', 11.0), ('IT', 11.24), ('IN', 11.46), ('DOUBLE', 11.80), ('CUP,', 12.16)])]
for qid, a, b, wt in KAR:
    ch.append('<div class="kar" id="%s">%s</div>' % (qid, ' '.join('<span class="w">%s</span>' % w for w, _ in wt)))
    cj.append('tl.fromTo("#%s", {opacity: 0, y: 30}, {opacity: 1, y: 0, duration: 0.2, ease: "power3.out"}, %.3f);' % (qid, a))
    cj.append('tl.to("#%s", {opacity: 0, duration: 0.12}, %.3f);' % (qid, b - 0.12))
    for i, (w, t) in enumerate(wt):
        cj.append('tl.set("#%s .w:nth-child(%d)", {color: "#ffd23f"}, %.3f);' % (qid, i + 1, t + O))
        cj.append('tl.fromTo("#%s .w:nth-child(%d)", {y: -10}, {y: 0, duration: 0.18, ease: "power2.out", immediateRender: false}, %.3f);' % (qid, i + 1, t + O))

# ---------- mascot: smooth moves (power3), small settle, mouth on the voice
POSES = ['surpris', 'clin', 'pointe', 'fier', 'rire', 'jongle', 'deuxmains']
PS = [('surpris', 0.0), ('clin', bt(0, 3)), ('pointe', 3.107), ('fier', 9.311), ('rire', 15.515), ('jongle', 22.753), ('deuxmains', 26.889)]
# (time, x, y, size)
PL = [(0.0, 330, 740, 420), (3.107, 10, 1290, 400), (6.15, 300, 1260, 400), (6.9, 10, 1300, 380), (7.4, 20, 360, 300),
      (9.311, 445, 1630, 190), (15.515, 830, 1450, 220), (22.753, 300, 1300, 480), (26.889, 330, 1190, 420)]
mj = []
for p, t in PS: mj.append('tl.set(".pose", {opacity: 0}, %.3f); tl.set("#p-%s", {opacity: 1}, %.3f);' % (t, p, t))
for t, x, y, s in PL:
    v = '{x: %d, y: %d, scale: %.4f' % (x, y, s / 600)
    if t == 0.0: mj.append('tl.set("#masc", %s}, 0);' % v); continue
    mj.append('tl.to("#masc", %s, duration: 0.5, ease: "power3.inOut"}, %.3f);' % (v, t - 0.1))
    mj.append('tl.fromTo("#masc-in", {scaleY: 0.94, scaleX: 1.04}, {scaleY: 1, scaleX: 1, duration: 0.3, ease: "power2.out", immediateRender: false}, %.3f);' % (t + 0.4))
# the hook: he shakes his head at the raw takes, then a wink at the edit
for i in range(5):
    mj.append('tl.to("#masc-in", {rotation: %d, duration: 0.13, ease: "sine.inOut"}, %.3f);' % ((-8, 8)[i % 2], 0.2 + i * 0.13))
mj.append('tl.to("#masc-in", {rotation: 0, duration: 0.15, ease: "power2.out"}, 0.85);')
mj.append('tl.fromTo("#masc", {rotation: 0}, {rotation: 6, duration: 0.3, ease: "power3.out", immediateRender: false}, %.3f);' % bt(0, 3))
mj.append('tl.to("#masc", {rotation: 0, duration: 0.25, ease: "power2.out"}, 2.85);')
# a light nod on the beats while the music plays alone (side by side and full screen)
for t in BEATS:
    if 9.6 <= t < 22.6:
        mj.append('tl.fromTo("#masc-in", {rotation: 0, y: 0}, {rotation: -6, y: 8, duration: 0.14, ease: "power2.out", yoyo: true, repeat: 1, immediateRender: false}, %.3f);' % t)
mj.append('tl.set(".mo", {opacity: 0}, 0); tl.set(".mc", {opacity: 1}, 0);')
for t, op in T['flips']: mj.append('tl.set(".mo", {opacity: %d}, %.3f); tl.set(".mc", {opacity: %d}, %.3f);' % (1 if op else 0, t, 0 if op else 1, t))
ph = ''.join('<div class="pose" id="p-%s"><img class="mc" src="assets/mascot/%s-ferme.png" alt=""><img class="mo" src="assets/mascot/%s-ouvert.png" alt=""></div>' % (p, p, p) for p in POSES)

# ---------- beat accents: small, clean pulses (no bounce)
bj = []
for t in BEATS:
    if 0.4 <= t < 2.8: bj.append('tl.fromTo("#bot-k", {scale: 1.035}, {scale: 1, duration: 0.3, ease: "power2.out", immediateRender: false}, %.3f);' % t)
    if 9.6 <= t < 15.4: bj.append('tl.fromTo("#colR", {scale: 1.02}, {scale: 1, duration: 0.3, ease: "power2.out", immediateRender: false}, %.3f);' % t)
    if 23.6 <= t < 26.5: bj.append('tl.fromTo("#grid", {scale: 1.015}, {scale: 1, duration: 0.3, ease: "power2.out", immediateRender: false}, %.3f);' % t)
    if 27.9 <= t < D: bj.append('tl.fromTo("#url", {scale: 1.03}, {scale: 1, duration: 0.3, ease: "power2.out", immediateRender: false}, %.3f);' % t)
# the full screen: a punch on Stalak's own cuts (scene changes of the snippet, in ad time)
for t in [15.515 + c - 5.344 for c in (6.333, 7.367, 9.467, 10.5, 11.533, 12.567)]:
    bj.append('tl.fromTo("#proof-k", {scale: 1.05}, {scale: 1, duration: 0.3, ease: "power3.out", immediateRender: false}, %.3f);' % t)

# ---------- 30 tiles with different looks, they come from depth
LOOKS = ['none', 'saturate(1.6) contrast(1.1)', 'grayscale(1) contrast(1.3)', 'sepia(.55) saturate(1.3)', 'hue-rotate(-25deg) saturate(1.4)', 'contrast(1.35) brightness(.9)',
         'saturate(.6) brightness(1.1)', 'hue-rotate(200deg) saturate(.8)', 'brightness(1.15) contrast(.9) saturate(1.2)', 'sepia(.25) hue-rotate(-12deg) contrast(1.2)']
tiles = ''.join('<div class="tile" id="t%d" style="left:%dpx; top:%dpx"><img src="assets/tiles/t%d.jpg" style="filter:%s" alt=""><b>#%d</b></div>' % (i, (i % 6) * 164, (i // 6) * 290, (i * 7) % 30, LOOKS[i % 10], i + 1) for i in range(30))
random.seed(3); order = [i for i in range(30) if i != 14]; random.shuffle(order)
tj = ['tl.fromTo("#t%d", {opacity: 0, z: 1100, rotationY: %d, rotationX: %d}, {opacity: 1, z: 0, rotationY: 0, rotationX: 0, duration: 0.5, ease: "power3.out"}, %.3f);' % (i, random.choice([-70, 70]), random.choice([-40, 40]), 22.95 + n * 0.04) for n, i in enumerate(order)]

random.seed(7)
def snow(n, sizes, op):
    return ''.join('<i style="left:%dpx; top:%dpx; width:%dpx; height:%dpx; opacity:%.2f"></i>' % (random.randint(0, 1070), random.randint(0, 2500), s, s, random.uniform(*op)) for s in [random.choice(sizes) for _ in range(n)])
h = open('template4.tpl', encoding='utf-8').read()
for k, v in (('{{CAPS}}', '\n'.join(ch)), ('{{CAPJS}}', '\n'.join(cj)), ('{{POSES}}', ph), ('{{MASCJS}}', '\n'.join(mj)), ('{{BEATJS}}', '\n'.join(bj)),
             ('{{TILES}}', tiles), ('{{TILEJS}}', '\n'.join(tj)), ('{{SNOWF}}', snow(90, [4, 6, 8], (0.3, 0.8))), ('{{SNOWN}}', snow(14, [22, 30, 40], (0.5, 0.9))), ('{{D}}', str(D))):
    h = h.replace(k, v)
open('index.html', 'w', encoding='utf-8').write(h)
print('index.html', len(h), len(BEATS), 'beats')
