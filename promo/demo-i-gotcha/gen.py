# Builds index.html of the demo « I gotcha » v2 (17.6 s, fast) from timing.json. python3 gen.py
import json, random
T = json.load(open('timing.json')); D = 17.6
LINES = [('c1', 0.0, 2.85, 'MADE A SONG BUT TOO LAZY TO PROMO IT?', 'top'), ('c2', 2.85, 3.95, 'I GOTCHA.', 'big'), ('c3', 3.95, 5.2, 'THREE TAKES.', 'top'),
         ('c4', 5.35, 9.5, 'BOOM. YOUR SNIPPET, CUT ON THE BEAT.', 'card'), ('c5', 9.5, 10.26, 'DROP YOUR SONG.', 'top'), ('c6', 10.26, 11.09, 'FILM YOUR TAKES.', 'top'),
         ('c7', 11.09, 12.4, 'STALAK DOES THE EDIT.', 'top'), ('c8', 12.4, 14.1, 'EXPORT. POST. DONE.', 'top'), ('c9', 14.1, 17.2, 'GO PROMO THAT SONG.', 'end'),
         ('c10', 17.2, D, 'MADE A SONG BUT TOO LAZY TO PROMO IT?', 'top')]
ch, cj = [], []
for cid, a, b, text, kind in LINES:
    ws = text.split(' ')
    ch.append('<div class="cap %s" id="%s">%s</div>' % (kind, cid, ' '.join('<span class="w">%s</span>' % w for w in ws)))
    if cid in ('c1', 'c10'): cj.append('tl.set("#%s", {opacity: 1}, %.3f);' % (cid, a))
    else: cj.append('tl.fromTo("#%s", {opacity: 0, scale: 0.6, y: 40}, {opacity: 1, scale: 1, y: 0, duration: 0.2, ease: "back.out(2.6)"}, %.3f);' % (cid, a))
    if b < D: cj.append('tl.set("#%s", {opacity: 0}, %.3f);' % (cid, b))
    for i, t in enumerate(T['lines'].get(cid, [])):
        cj.append('tl.set("#%s .w:nth-child(%d)", {color: "#1f6fd6"}, %.3f);' % (cid, i + 1, t))
        cj.append('tl.fromTo("#%s .w:nth-child(%d)", {scale: 1.15}, {scale: 1, duration: 0.16, ease: "power2.out", immediateRender: false}, %.3f);' % (cid, i + 1, t))
POSES = [('surpris', 0.0), ('clin', 2.85), ('pointe', 3.95), ('fier', 5.2), ('pointe', 9.5), ('clin', 12.4), ('rire', 14.1), ('surpris', 17.2)]
# the mascot never stays put: (time, left, top, size)
MOVES = [(0.0, 30, 1180, 600), (1.4, 470, 1150, 600), (2.85, 210, 980, 680), (3.95, 10, 1330, 440), (5.2, 620, 1330, 420), (7.7, 20, 1330, 420),
         (9.5, 0, 1250, 470), (10.26, 610, 1250, 470), (11.09, 0, 1250, 470), (12.4, 600, 1230, 480), (14.1, 190, 960, 700), (17.2, 30, 1180, 600)]
mj = []
for p, a in POSES: mj.append('tl.set(".pose", {opacity: 0}, %.3f); tl.set("#p-%s", {opacity: 1}, %.3f);' % (a, p, a))
for t, l, tp, s in MOVES:
    v = '{x: %d, y: %d, scale: %.4f' % (l - 20, tp - 1120, s / 560)
    if t in (0.0, 17.2): mj.append('tl.set("#masc", %s}, %.3f);' % (v, t))
    else:
        mj.append('tl.to("#masc", %s, duration: 0.32, ease: "power3.out"}, %.3f);' % (v, t))
        mj.append('tl.fromTo("#masc-in", {y: 0}, {y: -150, duration: 0.16, ease: "power2.out", yoyo: true, repeat: 1, immediateRender: false}, %.3f);' % t)
        mj.append('tl.fromTo("#masc-in", {scaleY: 0.78, scaleX: 1.16}, {scaleY: 1, scaleX: 1, duration: 0.42, ease: "elastic.out(1.2, 0.4)", immediateRender: false}, %.3f);' % (t + 0.3))
mj.append('tl.fromTo("#masc-in", {scaleY: 0.8, scaleX: 1.15}, {scaleY: 1, scaleX: 1, duration: 0.4, ease: "elastic.out(1.2, 0.4)", immediateRender: false}, 0.02);')
mj.append('tl.set(".mo", {opacity: 0}, 0); tl.set(".mc", {opacity: 1}, 0);')
for t, op in T['flips']: mj.append('tl.set(".mo", {opacity: %d}, %.3f); tl.set(".mc", {opacity: %d}, %.3f);' % (1 if op else 0, t, 0 if op else 1, t))
mj.append('tl.fromTo("#masc-bob", {rotation: -5, y: 0}, {rotation: 5, y: -14, duration: 0.26, ease: "sine.inOut", yoyo: true, repeat: %d}, 0);' % int(D / 0.26))
ph = ''.join('<div class="pose" id="p-%s"><img class="mc" src="assets/mascot/%s-ferme.png" alt=""><img class="mo" src="assets/mascot/%s-ouvert.png" alt=""></div>' % (p, p, p) for p in ['surpris', 'pointe', 'fier', 'clin', 'rire'])
random.seed(7)
snow = ''.join('<i style="left:%dpx; top:%dpx; width:%dpx; height:%dpx; opacity:%.2f"></i>' % (random.randint(0, 1070), random.randint(-300, 1900), s, s, random.uniform(0.35, 0.9)) for s in [random.choice([6, 8, 10, 12, 16]) for _ in range(80)])
h = open('template.tpl', encoding='utf-8').read()
for k, v in (('{{CAPS}}', '\n'.join(ch)), ('{{CAPJS}}', '\n'.join(cj)), ('{{POSES}}', ph), ('{{MASCJS}}', '\n'.join(mj)), ('{{SNOW}}', snow), ('{{D}}', str(D))): h = h.replace(k, v)
open('index.html', 'w', encoding='utf-8').write(h); print(len(h))
