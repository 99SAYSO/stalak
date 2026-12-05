# Builds index.html of the 25.5 s demo « I gotcha » from timing.json (voice words + mouth flips). python3 gen.py
import json
T = json.load(open('timing.json'))
D = 25.5

# --- the caption lines: (id, start, end, words shown, style) ; the words light up as they are said
SAID = {w[3].lower().strip('.,?!'): None for w in T['words']}
words = [[w[1], w[2], w[3]] for w in T['words']]
# fixes: whisper put « done » with « post »; « Stalak » heard as « stalact »
for w in words:
    if w[2] == 'stalact': w[2] = 'Stalak'
for w in words:
    if w[2] == 'post': w[0], w[1] = 18.63, 18.95
    if w[2] == 'done': w[0], w[1] = 19.13, 19.42
    if w[2] == 'Export': w[1] = 18.55

def times(seq, t0, t1):
    """times of the words of seq (display words) taken in order among the spoken words between t0 and t1"""
    sp = [w for w in words if t0 - 0.05 <= w[0] < t1]
    out = []
    for i, s in enumerate(seq):
        out.append(sp[i][0] if i < len(sp) else None)
    return out

LINES = [
    ('c1', 0.0, 3.55, 'MADE A SONG BUT TOO LAZY TO PROMO IT?', 'top'),
    ('c2', 3.55, 4.95, 'I GOTCHA.', 'big'),
    ('c3', 4.95, 7.6, 'THREE TAKES.', 'top'),
    ('c4', 7.85, 14.1, 'BOOM. YOUR SNIPPET, CUT ON THE BEAT.', 'card'),
    ('c5', 14.0, 15.45, 'DROP YOUR SONG.', 'top'),
    ('c6', 15.45, 16.3, 'FILM YOUR TAKES.', 'top'),
    ('c7', 16.3, 17.8, 'STALAK DOES THE EDIT.', 'top'),
    ('c8', 17.8, 20.2, 'EXPORT. POST. DONE.', 'top'),
    ('c9', 20.2, 25.0, 'GO PROMO THAT SONG.', 'end'),
    ('c10', 25.0, D, 'MADE A SONG BUT TOO LAZY TO PROMO IT?', 'top'),
]
cap_html, cap_js = [], []
for cid, a, b, text, kind in LINES:
    ws = text.split(' ')
    if cid == 'c10':
        tt = [None] * len(ws)
    elif cid == 'c9':
        tt = times(ws, 21.85, 23.5)
    else:
        tt = times(ws, a, b)
    spans = ''.join('<span class="w">%s</span> ' % w for w in ws)
    cap_html.append('<div class="cap %s" id="%s">%s</div>' % (kind, cid, spans.strip()))
    # in: a pop (no pop for the very first frame and for the loop, they must be there at once)
    if cid in ('c1', 'c10'):
        cap_js.append('tl.set("#%s", {opacity: 1}, %.3f);' % (cid, a))
    else:
        cap_js.append('tl.fromTo("#%s", {opacity: 0, scale: 0.7, y: 30}, {opacity: 1, scale: 1, y: 0, duration: 0.26, ease: "back.out(2.2)"}, %.3f);' % (cid, a))
    if b < D:
        cap_js.append('tl.set("#%s", {opacity: 0}, %.3f);' % (cid, b))
    for i, t in enumerate(tt):
        if t is None: continue
        cap_js.append('tl.set("#%s .w:nth-child(%d)", {color: "#1f6fd6"}, %.3f);' % (cid, i + 1, t))
        cap_js.append('tl.fromTo("#%s .w:nth-child(%d)", {scale: 1.18}, {scale: 1, duration: 0.18, ease: "power2.out", immediateRender: false}, %.3f);' % (cid, i + 1, t))

# --- the mascot: pose per stretch of time, mouth open while the voice is loud
POSES = [('surpris', 0.0, 3.55), ('clin', 3.55, 4.95), ('pointe', 4.95, 7.8), ('fier', 7.8, 14.0),
         ('pointe', 14.0, 17.8), ('clin', 17.8, 20.2), ('rire', 20.2, 25.0), ('surpris', 25.0, D)]
# where the mascot stands: (left, top, size)
PLACE = {0.0: (20, 1120, 560), 7.8: (10, 1330, 400), 14.0: (0, 1240, 470), 20.2: (190, 960, 700), 25.0: (20, 1120, 560)}
m_js = []
for i, (p, a, b) in enumerate(POSES):
    m_js.append('tl.set(".pose", {opacity: 0}, %.3f); tl.set("#p-%s", {opacity: 1}, %.3f);' % (a, p, a))
    if i > 0 and a < 25.0:
        # the change of face: a small squash and bounce
        m_js.append('tl.fromTo("#masc-in", {scaleY: 0.82, scaleX: 1.12}, {scaleY: 1, scaleX: 1, duration: 0.4, ease: "elastic.out(1.1, 0.45)", immediateRender: false}, %.3f);' % a)
        m_js.append('tl.fromTo("#masc-in", {y: 0}, {y: -46, duration: 0.14, ease: "power2.out", yoyo: true, repeat: 1, immediateRender: false}, %.3f);' % a)
for t, (l, tp, s) in PLACE.items():
    x, y, sc = l - 20, tp - 1120, s / 560
    if t == 0.0:
        m_js.append('tl.set("#masc", {x: %d, y: %d, scale: %.4f}, 0);' % (x, y, sc))
    elif t == 25.0:
        m_js.append('tl.set("#masc", {x: %d, y: %d, scale: %.4f}, %.3f);' % (x, y, sc, t))
    else:
        m_js.append('tl.to("#masc", {x: %d, y: %d, scale: %.4f, duration: 0.35, ease: "back.out(1.4)"}, %.3f);' % (x, y, sc, t - 0.05))
# mouth: closed by default, open between the flips
m_js.append('tl.set(".mo", {opacity: 0}, 0); tl.set(".mc", {opacity: 1}, 0);')
for t, op in T['flips']:
    m_js.append('tl.set(".mo", {opacity: %d}, %.3f); tl.set(".mc", {opacity: %d}, %.3f);' % (1 if op else 0, t, 0 if op else 1, t))
# a little idle bob so it never freezes
m_js.append('tl.fromTo("#masc-bob", {y: 0}, {y: -10, duration: 0.517, ease: "sine.inOut", yoyo: true, repeat: %d}, 0);' % int(D / 0.517))

pose_html = ''.join('<div class="pose" id="p-%s"><img class="mc" src="assets/mascot/%s-ferme.png" alt=""><img class="mo" src="assets/mascot/%s-ouvert.png" alt=""></div>' % (p, p, p)
                    for p in ['surpris', 'pointe', 'fier', 'clin', 'rire'])

# --- snow
import random
random.seed(7)
snow = ''.join('<i style="left:%dpx; top:%dpx; width:%dpx; height:%dpx; opacity:%.2f"></i>' % (random.randint(0, 1070), random.randint(-200, 1900), s, s, random.uniform(0.35, 0.9))
               for s in [random.choice([6, 8, 10, 12, 16]) for _ in range(70)])

html = open('template.tpl', encoding='utf-8').read()
html = html.replace('{{CAPS}}', '\n        '.join(cap_html)).replace('{{CAPJS}}', '\n        '.join(cap_js))
html = html.replace('{{POSES}}', pose_html).replace('{{MASCJS}}', '\n        '.join(m_js)).replace('{{SNOW}}', snow).replace('{{D}}', str(D))
open('index.html', 'w', encoding='utf-8').write(html)
print('index.html', len(html))
