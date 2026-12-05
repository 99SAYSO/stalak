# Stalak demo v5 (25.3 s): every caption word appears when the mascot says it. python3 gen5.py
import json, random
T = json.load(open('timing5.json')); D = 25.3; B = 60 / 116.0
BEATS = [round(0.005 + B * k, 3) for k in range(60) if 0.005 + B * k < D]
# phrases: (id, out time, class, [(word, time said)])
PH = [('p1', 3.30, 'top', [('GOOD', 0.0), ('SONG.', 1.01)]),
      ('p2', 3.30, 'top2 ice', [('ZERO', 2.0), ('PROMO?', 2.66)]),
      ('p3', 4.10, 'big', [('I', 3.35), ('GOTCHA.', 3.49)]),
      ('p4', 6.75, 'top', [('DROP', 4.43), ('YOUR', 4.62), ('SONG.', 4.81)]),
      ('p5', 6.75, 'top2 ice', [('FILM', 5.63), ('3', 5.80), ('TAKES.', 6.15)]),
      ('p6', 8.15, 'top', [('TAP', 7.31), ('EXPORT.', 7.45)]),
      ('p7', 10.6, 'top', [('STALAK', 8.23), ('CUTS', 8.55), ('THEM', 8.80)]),
      ('p8', 10.6, 'top2', [('ON', 8.95), ('THE', 9.07), ('BEAT', 9.2)]),
      ('p9', 10.6, 'top3 ice', [('LIPS', 9.81), ('IN', 9.95), ('SYNC.', 10.14)]),
      ('p10', 19.5, 'top', [('ONE', 17.18), ('CLICK:', 17.53)]),
      ('p11', 19.5, 'top2 ice', [('UP', 18.28), ('TO', 18.43), ('30', 18.69), ('EDITS.', 19.11)]),
      ('p12', 21.05, 'top', [('YOUR', 19.60), ('WHOLE', 19.80)]),
      ('p13', 21.05, 'top2 ice', [('MONTH', 20.12), ('OF', 20.5), ('CONTENT.', 20.69)]),
      ('p14', D, 'mid', [('FREE', 21.52), ('IN', 21.64), ('YOUR', 21.80), ('BROWSER.', 21.91)])]
ch, cj = [], []
for pid, out, cls, wt in PH:
    ch.append('<div class="cap %s" id="%s">%s</div>' % (cls, pid, ' '.join('<span class="w">%s</span>' % w for w, _ in wt)))
    cj.append('tl.set("#%s", {opacity: 1}, %.3f);' % (pid, wt[0][1]))
    for i, (w, t) in enumerate(wt):
        if t == 0.0: continue
        cj.append('tl.fromTo("#%s .w:nth-child(%d)", {opacity: 0, y: 18}, {opacity: 1, y: 0, duration: 0.12, ease: "power3.out"}, %.3f);' % (pid, i + 1, t))
    if out < D: cj.append('tl.to("#%s", {opacity: 0, duration: 0.12, ease: "power2.in"}, %.3f);' % (pid, out))
# mascot
POSES = ['surpris', 'clin', 'pointe', 'fier', 'rire', 'jongle', 'deuxmains']
PS = [('surpris', 0.0), ('clin', 3.35), ('pointe', 4.14), ('fier', 8.23), ('rire', 10.862), ('jongle', 17.066), ('deuxmains', 21.2)]
PL = [(0.0, 330, 740, 420), (4.14, 10, 1300, 380), (6.3, 300, 1300, 380), (6.85, 20, 380, 300), (8.1, 690, 1380, 340),
      (10.862, 400, 1450, 280), (17.066, 300, 1300, 480), (21.2, 340, 1360, 400)]
mj = []
for p, t in PS: mj.append('tl.set(".pose", {opacity: 0}, %.3f); tl.set("#p-%s", {opacity: 1}, %.3f);' % (t, p, t))
for t, x, y, s in PL:
    v = '{x: %d, y: %d, scale: %.4f' % (x, y, s / 600)
    if t == 0.0: mj.append('tl.set("#masc", %s}, 0);' % v); continue
    mj.append('tl.to("#masc", %s, duration: 0.45, ease: "power3.inOut"}, %.3f);' % (v, t - 0.1))
for i in range(5): mj.append('tl.to("#masc-in", {rotation: %d, duration: 0.13, ease: "sine.inOut"}, %.3f);' % ((-8, 8)[i % 2], 1.9 + i * 0.13))
mj.append('tl.to("#masc-in", {rotation: 0, duration: 0.15, ease: "power2.out"}, 2.55);')
mj.append('tl.fromTo("#masc", {rotation: 0}, {rotation: 6, duration: 0.3, ease: "power3.out", immediateRender: false}, 3.35);')
mj.append('tl.to("#masc", {rotation: 0, duration: 0.25, ease: "power2.out"}, 3.9);')
for t in BEATS:
    if 11.1 <= t < 16.9: mj.append('tl.fromTo("#masc-in", {rotation: 0, y: 0}, {rotation: -6, y: 8, duration: 0.14, ease: "power2.out", yoyo: true, repeat: 1, immediateRender: false}, %.3f);' % t)
mj.append('tl.set(".mo", {opacity: 0}, 0); tl.set(".mc", {opacity: 1}, 0);')
for t, op in T['flips']: mj.append('tl.set(".mo", {opacity: %d}, %.3f); tl.set(".mc", {opacity: %d}, %.3f);' % (1 if op else 0, t, 0 if op else 1, t))
ph = ''.join('<div class="pose" id="p-%s"><img class="mc" src="assets/mascot/%s-ferme.png" alt=""><img class="mo" src="assets/mascot/%s-ouvert.png" alt=""></div>' % (p, p, p) for p in POSES)
# beat accents
bj = []
for t in BEATS:
    if 0.4 <= t < 3.8: bj.append('tl.fromTo("#bot-k", {scale: 1.035}, {scale: 1, duration: 0.3, ease: "power2.out", immediateRender: false}, %.3f);' % t)
    if 8.2 <= t < 10.6: bj.append('tl.fromTo("#beatglow", {opacity: 0.9}, {opacity: 0, duration: 0.3, ease: "power2.out", immediateRender: false}, %.3f);' % t)
    if 11.4 <= t < 17.0: bj.append('tl.fromTo("#cardR", {scale: 1.03}, {scale: 1, duration: 0.3, ease: "power2.out", immediateRender: false}, %.3f);' % t)
    if 18.0 <= t < 20.8: bj.append('tl.fromTo("#grid", {scale: 1.015}, {scale: 1, duration: 0.3, ease: "power2.out", immediateRender: false}, %.3f);' % t)
    if 22.6 <= t < D: bj.append('tl.fromTo("#url", {scale: 1.03}, {scale: 1, duration: 0.3, ease: "power2.out", immediateRender: false}, %.3f);' % t)
LOOKS = ['none', 'saturate(1.6) contrast(1.1)', 'grayscale(1) contrast(1.3)', 'sepia(.55) saturate(1.3)', 'hue-rotate(-25deg) saturate(1.4)', 'contrast(1.35) brightness(.9)',
         'saturate(.6) brightness(1.1)', 'hue-rotate(200deg) saturate(.8)', 'brightness(1.15) contrast(.9) saturate(1.2)', 'sepia(.25) hue-rotate(-12deg) contrast(1.2)']
tiles = ''.join('<div class="tile" id="t%d" style="left:%dpx; top:%dpx"><img src="assets/tiles/t%d.jpg" style="filter:%s" alt=""><b>#%d</b></div>' % (i, (i % 6) * 164, (i // 6) * 290, (i * 7) % 30, LOOKS[i % 10], i + 1) for i in range(30))
random.seed(3); order = [i for i in range(30) if i != 14]; random.shuffle(order)
tj = ['tl.fromTo("#t%d", {opacity: 0, z: 1100, rotationY: %d, rotationX: %d}, {opacity: 1, z: 0, rotationY: 0, rotationX: 0, duration: 0.45, ease: "power3.out"}, %.3f);' % (i, random.choice([-70, 70]), random.choice([-40, 40]), 17.3 + n * 0.035) for n, i in enumerate(order)]
random.seed(7)
def snow(n, sizes, op): return ''.join('<i style="left:%dpx; top:%dpx; width:%dpx; height:%dpx; opacity:%.2f"></i>' % (random.randint(0, 1070), random.randint(0, 2500), s, s, random.uniform(*op)) for s in [random.choice(sizes) for _ in range(n)])
h = open('template5.tpl', encoding='utf-8').read()
for k, v in (('{{CAPS}}', '\n'.join(ch)), ('{{CAPJS}}', '\n'.join(cj)), ('{{POSES}}', ph), ('{{MASCJS}}', '\n'.join(mj)), ('{{BEATJS}}', '\n'.join(bj)),
             ('{{TILES}}', tiles), ('{{TILEJS}}', '\n'.join(tj)), ('{{SNOWF}}', snow(90, [4, 6, 8], (0.3, 0.8))), ('{{SNOWN}}', snow(14, [22, 30, 40], (0.5, 0.9))), ('{{D}}', str(D))):
    h = h.replace(k, v)
open('index.html', 'w', encoding='utf-8').write(h); print(len(h))
