# « In this town » (30.2 s): layered ice city, camera push, one word at a time, mascot. python3 gen.py
import json, random
T = json.load(open('timing.json')); D = 30.2
W = T['words']
def wt(word, n=1, after=0.0):
    k = 0
    for c, t, w in W:
        if w.strip('.,?!…').upper() == word.upper() and t >= after:
            k += 1
            if k == n: return t
    raise KeyError(word)
YEL = {'FLOPS…', 'ME.', "DON'T", '300', 'VIEWS.', 'SWIPE.', 'ONE', 'CARD.', 'STALAK,', 'BOOM.', 'BEAT.', '30', 'HAND.', 'SIGNAL.', 'FRIDAY,'}
# ---- one word at a time
ch, cj = [], []
for i, (c, t, w) in enumerate(W):
    end = W[i + 1][1] if i + 1 < len(W) and W[i + 1][1] - t < 0.9 else min(t + 0.7, D - 0.1)
    ch.append('<div class="wd%s" id="w%d">%s</div>' % (' y' if w in YEL else '', i, w))
    if i == 0: cj.append('tl.set("#w0", {opacity: 1}, 0);')
    else:
        cj.append('tl.set("#w%d", {opacity: 1}, %.3f);' % (i, t))
        cj.append('tl.fromTo("#w%d", {scale: 1.25}, {scale: 1, duration: 0.1, ease: "power2.out", immediateRender: false}, %.3f);' % (i, t))
    cj.append('tl.set("#w%d", {opacity: 0}, %.3f);' % (i, end))
cj.append('tl.set("#w0", {opacity: 1, scale: 1}, %.3f);' % (D - 0.1))
# ---- mascot
POSES = ['surpris', 'clin', 'pointe', 'fier', 'rire', 'jongle', 'deuxmains']
PS = [('surpris', 4.0), ('pointe', wt("DON'T")), ('fier', 7.53), ('surpris', wt('300')), ('pointe', 11.49), ('fier', wt('TIKTOK')), ('surpris', wt('ONE', 1, 15)), ('clin', 17.07),
      ('pointe', 18.33), ('rire', wt('BOOM')), ('fier', wt('LYRICS')), ('jongle', 25.0), ('deuxmains', wt('NOW')), ('clin', 28.98)]
BIG = (195, 1210, 690)
PL = [(4.05, 195, 1210, 690), (7.53, 380, 1230, 670), (11.49, 20, 1230, 670), (wt('TIKTOK'), 390, 1250, 650), (17.07, 195, 1210, 690),
      (18.33, 30, 1290, 600), (wt('BOOM'), 450, 1290, 600), (25.0, 195, 1250, 650), (28.98, 195, 1130, 760)]
mj = ['tl.set("#masc", {x: 195, y: 2100, scale: %.4f, opacity: 0}, 0);' % (690 / 600)]
for p, t in PS: mj.append('tl.set(".pose", {opacity: 0}, %.3f); tl.set("#p-%s", {opacity: 1}, %.3f);' % (t, p, t))
for k, (t, x, y, s) in enumerate(PL):
    if k == 0:
        mj.append('tl.set("#masc", {opacity: 1}, %.3f);' % (t - 0.12))
        mj.append('tl.to("#masc", {x: %d, y: %d, scale: %.4f, duration: 0.4, ease: "expo.out"}, %.3f);' % (x, y, s / 600, t - 0.12))
    else: mj.append('tl.to("#masc", {x: %d, y: %d, scale: %.4f, duration: 0.4, ease: "power3.inOut"}, %.3f);' % (x, y, s / 600, t - 0.1))
mj.append('tl.set("#masc", {opacity: 0}, %.3f);' % (D - 0.1))
mj.append('tl.set(".mo", {opacity: 0}, 0); tl.set(".mc", {opacity: 1}, 0);')
for t, op in T['flips']: mj.append('tl.set(".mo", {opacity: %d}, %.3f); tl.set(".mc", {opacity: %d}, %.3f);' % (1 if op else 0, t, 0 if op else 1, t))
mj.append('tl.fromTo("#masc-in", {rotation: -2.5}, {rotation: 2.5, duration: 0.45, ease: "sine.inOut", yoyo: true, repeat: %d}, 4.0);' % int((D - 4) / 0.45))
ph = ''.join('<div class="pose" id="p-%s"><img class="mc" src="assets/mascot/%s-ferme.png" alt=""><img class="mo" src="assets/mascot/%s-ouvert.png" alt=""></div>' % (p, p, p) for p in POSES)
# ---- rappers in the street (street coordinates)
RAP = [('r3', 470, 1290, 150), ('r2', 610, 1300, 170), ('r4', 160, 1330, 330), ('r1', 700, 1330, 360)]
rap = ''
for n, x, y, h in RAP:
    fs = max(22, h // 9)
    rap += '<img class="rap" src="assets/layers/%s.png" style="left:%dpx; top:%dpx; height:%dpx" alt=""><div class="tag" style="left:%dpx; top:%dpx; font-size:%dpx">300 views</div>' % (n, x, y, h, x - 10, y - int(fs * 2.1), fs)
random.seed(5)
def snow(n, sizes, op): return ''.join('<i style="left:%dpx; top:%dpx; width:%dpx; height:%dpx; opacity:%.2f"></i>' % (random.randint(0, 1070), random.randint(0, 2500), s, s, random.uniform(*op)) for s in [random.choice(sizes) for _ in range(n)])
fan = ''.join('<div class="fc" id="f%d"><img src="assets/tiles/t%d.jpg" alt=""></div>' % (i, i * 3) for i in range(9))
C = dict(mix=wt('MIX'), master=wt('MASTER'), cover=wt('COVER'), v300=wt('300'), notsong=wt('SONG', 1, 11.5), tiktok=wt('TIKTOK'), end=wt('END'), signal=wt('SIGNAL'), one=wt('ONE', 1, 15),
         swipe=wt('SWIPE'), card=wt('CARD'), drop=wt('DROP', 1, 18), pick=wt('PICK'), film=wt('FILM'), boom=wt('BOOM'), lyrics=wt('LYRICS'), filters=wt('FILTERS'), pace=wt('PACE'),
         get=wt('GET'), n30=wt('30'), month=wt('MONTH'), now=wt('NOW'), hand=wt('HAND'), exc=wt('EXCEPT'), every=wt('EVERY'))
h = open('template.tpl', encoding='utf-8').read()
for k, v in (('{{WORDS}}', '\n'.join(ch)), ('{{WORDJS}}', '\n'.join(cj)), ('{{POSES}}', ph), ('{{MASCJS}}', '\n'.join(mj)), ('{{RAP}}', rap), ('{{FAN}}', fan),
             ('{{SNOWF}}', snow(110, [4, 6, 8], (0.4, 0.9))), ('{{SNOWN}}', snow(16, [20, 28, 38], (0.5, 0.9))), ('{{D}}', str(D))): h = h.replace(k, v)
for k, v in C.items(): h = h.replace('@' + k + '@', '%.3f' % v)
assert '@' not in h.split('<script>')[-1].replace('@font', ''), [x for x in h.split('@')[1::2] if len(x) < 12][:5]
open('index.html', 'w', encoding='utf-8').write(h); print(len(h), C)
