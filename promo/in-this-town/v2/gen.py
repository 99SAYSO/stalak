# « In this town » v2: slower voice, mascot higher, 3D objects above her, left/right comparison, stalak.app. python3 build_audio.py && python3 gen.py
import json, random
T = json.load(open('timing.json')); MK = json.load(open('marks.json')); D = T['D']; W = T['words']; SP = T['spans']
TC, CE = MK['TC'], MK['CE']
def wt(word, n=1, after=0.0):
    k = 0
    for c, t, w in W:
        if w.strip('.,?!…').upper() == word.upper() and t >= after:
            k += 1
            if k == n: return t
    raise KeyError(word)
YEL = {'FLOPS…', 'ME.', "DON'T", '300', 'VIEWS.', 'SWIPE.', 'ONE', 'CARD.', 'STALAK,', 'BOOM.', 'BEAT.', '30', 'HAND.', 'SIGNAL.', 'FRIDAY,', 'STALAK', '.APP', 'MINUTES.', 'HEY!', 'NOT', 'ANYTHING', 'WATCH', 'THIS', 'VIDEO!'}
ch, cj = [], []
for i, (c, t, w) in enumerate(W):
    end = W[i + 1][1] if i + 1 < len(W) and W[i + 1][1] - t < 0.9 else min(t + 0.75, D - 0.1)
    ch.append('<div class="wd%s%s%s" id="w%d">%s</div>' % ('' if c == 'N' else ' m', ' y' if w in YEL else '', ' hey' if c == 'MH' else (' big' if c == 'M1' and w in YEL else ''), i, w))
    if c == 'MH': cj.append('tl.fromTo("#w%d", {x: -22, rotation: -7}, {x: 22, rotation: -4, duration: 0.05, ease: "none", yoyo: true, repeat: 13}, %.3f);' % (i, t)); end = 4.88
    if i == 0: cj.append('tl.set("#w0", {opacity: 1}, 0);')
    else:
        cj.append('tl.set("#w%d", {opacity: 1}, %.3f);' % (i, t))
        cj.append('tl.fromTo("#w%d", {scale: 1.25}, {scale: 1, duration: 0.1, ease: "power2.out", immediateRender: false}, %.3f);' % (i, t))
    cj.append('tl.set("#w%d", {opacity: 0}, %.3f);' % (i, end))
cj.append('tl.set("#w0", {opacity: 1, scale: 1}, %.3f);' % (D - 0.1))
# ---- mascot: higher in the frame (feet around y = 1500, above TikTok's caption zone)
POSES = ['surpris', 'clin', 'pointe', 'fier', 'rire', 'jongle', 'deuxmains']
m = lambda k: SP[k][0]
PS = [('surpris', 4.0), ('pointe', wt('NOT')), ('fier', m('M2')), ('surpris', wt('300')), ('pointe', m('M3')), ('fier', wt('TIKTOK')), ('surpris', wt('ONE', 1, 17)), ('clin', m('M4')),
      ('pointe', m('M5')), ('rire', TC), ('fier', SP['M5'][1] + 0.1), ('jongle', m('M5b')), ('pointe', m('M6')), ('deuxmains', wt('NOW')), ('fier', m('MS')), ('clin', m('M7'))]
PL = [(4.05, 230, 880, 620), (m('M2'), 320, 890, 610), (m('M3'), 110, 890, 610), (wt('TIKTOK'), 320, 890, 610), (m('M4'), 220, 860, 640), (m('M5'), 110, 890, 610),
      (TC, 350, 1075, 380), (CE - 0.05, 230, 880, 620), (m('M6'), 320, 890, 610), (wt('NOW'), 220, 870, 630), (m('MS'), 220, 860, 640)]
mj = ['tl.set("#masc", {x: 230, y: 2100, scale: %.4f, opacity: 0}, 0);' % (620 / 600)]
for p, t in PS: mj.append('tl.set(".pose", {opacity: 0}, %.3f); tl.set("#p-%s", {opacity: 1}, %.3f);' % (t, p, t))
for k, (t, x, y, s) in enumerate(PL):
    if k == 0:
        mj.append('tl.set("#masc", {opacity: 1}, %.3f);' % (t - 0.12))
        mj.append('tl.to("#masc", {x: %d, y: %d, scale: %.4f, duration: 0.4, ease: "expo.out"}, %.3f);' % (x, y, s / 600, t - 0.12))
    else: mj.append('tl.to("#masc", {x: %d, y: %d, scale: %.4f, duration: 0.4, ease: "power3.inOut"}, %.3f);' % (x, y, s / 600, t - 0.1))
mj.append('tl.set("#masc", {opacity: 0}, %.3f);' % (D - 0.1))
mj.append('tl.set(".mo", {opacity: 0}, 0); tl.set(".mc", {opacity: 1}, 0);')
for t, op in T['flips']: mj.append('tl.set(".mo", {opacity: %d}, %.3f); tl.set(".mc", {opacity: %d}, %.3f);' % (1 if op else 0, t, 0 if op else 1, t))
mj.append('tl.fromTo("#masc-in", {scale: 2.3}, {scale: 1, duration: 0.55, ease: "elastic.out(1, 0.45)"}, 3.93);')
mj.append('tl.fromTo("#masc-in", {rotation: -2.5}, {rotation: 2.5, duration: 0.5, ease: "sine.inOut", yoyo: true, repeat: %d}, 4.0);' % int((D - 4) / 0.5))
ph = ''.join('<div class="pose" id="p-%s"><img class="mc" src="assets/mascot/%s-ferme.png" alt=""><img class="mo" src="assets/mascot/%s-ouvert.png" alt=""></div>' % (p, p, p) for p in POSES)
RAP = [('r3', 470, 1290, 150), ('r2', 610, 1300, 170), ('r4', 160, 1330, 330), ('r1', 700, 1330, 360)]
rap = ''
for n, x, y, h in RAP:
    fs = max(22, h // 9)
    rap += '<img class="rap" src="assets/layers/%s.png" style="left:%dpx; top:%dpx; height:%dpx" alt=""><div class="tag" style="left:%dpx; top:%dpx; font-size:%dpx">300 views</div>' % (n, x, y, h, x - 10, y - int(fs * 2.1), fs)
random.seed(5)
def snow(n, sizes, op): return ''.join('<i style="left:%dpx; top:%dpx; width:%dpx; height:%dpx; opacity:%.2f"></i>' % (random.randint(0, 1070), random.randint(0, 2500), s, s, random.uniform(*op)) for s in [random.choice(sizes) for _ in range(n)])
fan = ''.join('<div class="fc" id="f%d"><img src="assets/tiles/t%d.jpg" alt=""></div>' % (i, i * 3) for i in range(9))
# ---- 3D objects
def cub(i, x, y, w, h, d, front='', top='', back='', cls='', st='', inner='', vis=True):
    F = lambda c, fw, fh, tr, html: '<div class="f %s" style="width:%dpx;height:%dpx;margin:%dpx 0 0 %dpx;transform:%s">%s</div>' % (c, fw, fh, -fh // 2, -fw // 2, tr, html)
    return ('<div class="o3 %s %s" id="%s" style="left:%dpx;top:%dpx;%s">' % ('top3' if vis else '', cls, i, x, y, st)
            + F('fr', w, h, 'translateZ(%dpx)' % (d // 2), front) + F('bk', w, h, 'rotateY(180deg) translateZ(%dpx)' % (d // 2), back)
            + F('rt', d, h, 'rotateY(90deg) translateZ(%dpx)' % (w // 2), '') + F('lf', d, h, 'rotateY(-90deg) translateZ(%dpx)' % (w // 2), '')
            + F('tp', w, d, 'rotateX(90deg) translateZ(%dpx)' % (h // 2), top) + F('bt', w, d, 'rotateX(-90deg) translateZ(%dpx)' % (h // 2), '') + inner + '</div>')
def ext(i, x, y, size, col, dark, html, n=7, step=7, z0=0, st=''):
    L = ''.join('<div class="lay" style="width:%dpx;height:%dpx;margin:%dpx 0 0 %dpx;background:%s;transform:translateZ(%dpx);%s">%s</div>' % (size, size, -size // 2, -size // 2, col if k == 0 else dark, z0 - k * step, st, html if k == 0 else '') for k in range(n - 1, -1, -1))
    return '<div class="o3 top3" id="%s" style="left:%dpx;top:%dpx">%s</div>' % (i, x, y, L)
NOTE = '<svg viewBox="0 0 64 64" width="210" height="210"><path d="M24 46a9 9 0 1 1-6-8.5V10l30-6v34a9 9 0 1 1-6-8.5V14l-18 3.6z" fill="#1f6fd6" stroke="#0a0d14" stroke-width="4" stroke-linejoin="round"/></svg>'
strip = lambda i, ds: '<div class="win"><div class="strip" id="%s">%s</div></div>' % (i, ''.join('<i>%s</i>' % c for c in ds))
P = []
P.append(cub('cal', 540, 500, 340, 340, 340, '<div class="hd">TODAY</div><b>THU</b>', '<div class="hd">DROP DAY</div><b style="color:#1f6fd6">FRI</b>', cls='cal'))
P.append(cub('slab', 775, 500, 280, 480, 40, '<div class="scrn"></div><div class="ln" style="top:70px;width:150px"></div><div class="ln" style="top:120px;width:200px"></div><div class="ln" style="top:170px;width:110px"></div><div class="btn">POST</div>', cls='r24', st='--cs:#2c3039;--ct:#5b6170;--c:#1b1e25'))
P.append(ext('xs', 775, 480, 230, '#ff4d4d', '#8f1d1d', '<span style="font-size:170px;color:#fff;line-height:1;margin-top:10px">✕</span>', z0=90))
P.append(ext('play', 540, 500, 340, '#1f6fd6', '#0e3f8f', '<svg viewBox="0 0 100 100" width="190" height="190"><path d="M30 14 L86 50 L30 86 Z" fill="#fff" stroke="#0a0d14" stroke-width="7" stroke-linejoin="round"/></svg>', n=9, step=8))
bl = lambda i, y, t: cub(i, 0, y, 500, 150, 230, '<div class="row"><b>%s</b><small>$$</small></div>' % t, cls='bill')
P.append('<div class="o3 top3" id="tow" style="left:540px;top:530px">' + bl('b1', 162, 'MIX') + bl('b2', 0, 'MASTER') + bl('b3', -162, 'COVER') + '</div>')
P.append(cub('odo', 745, 500, 500, 260, 90, '<div class="wins">' + strip('od1', '8152973') + strip('od2', '49618350') + strip('od3', '271936840') + '</div><div class="vw">VIEWS</div>', cls='odo', st='--c:#3c4250;--ct:#565d6e;--cs:#2a2f3a'))
P.append(cub('note', 540, 480, 330, 330, 110, NOTE, back=NOTE))
P.append(ext('okb', 690, 630, 160, '#2ecc71', '#17703d', '<span style="font-size:110px;color:#fff;line-height:1">✓</span>', z0=120, n=5))
P.append('<div class="o3 top3" id="railg" style="left:540px;top:480px"><div class="ttl" style="top:-190px">WATCHED TO THE END</div>'
         + cub('rail', 0, 0, 820, 84, 84, st='--c:#0a2a63;--ct:#12408f;--cs:#071d47', vis=False)
         + '<div class="o3" id="fillw" style="left:-410px;top:0">' + cub('fill', 410, 0, 820, 94, 94, st='--c:#3fb8ff;--ct:#9be6ff;--cs:#1f6fd6', vis=False) + '</div></div>')
P.append(cub('sig', 540, 700, 640, 130, 60, '<span style="font-size:68px">STRONG SIGNAL</span>', st='--c:#ffd23f;--ct:#ffe98a;--cs:#d9a514'))
P.append(cub('still', 540, 500, 320, 570, 44, '<div class="scrn"></div><img src="assets/layers/r1.png" alt="" style="position:absolute;left:50px;top:110px;height:430px">', cls='r24', st='--cs:#2c3039;--ct:#5b6170;--c:#1b1e25'))
P.append(ext('thumb', 650, 690, 110, 'rgba(255,255,255,.94)', '#9aa3b5', '', n=2, z0=60))
P.append(cub('onec', 540, 500, 310, 540, 16, '<img class="cardimg" src="assets/tiles/t4.jpg" alt="">', back='<span style="font-size:260px;color:#fff">S</span>', cls='r24 onec'))
for k, (ic, lb) in enumerate((('Aa', 'LYRICS'), ('FX', 'FILTERS'), ('&gt;&gt;', 'PACE'))):
    P.append(cub('t%d' % (k + 1), 255 + 285 * k, 490, 250, 250, 250, '<b>%s</b><span>%s</span>' % (ic, lb), '✓', cls='tile', st='--ct:#2ecc71'))
g = ''
for k in range(30):
    c, r = k % 6, k // 6
    g += ('<div class="o3 g" style="left:%dpx;top:%dpx"><div class="f fr" style="width:120px;height:120px;margin:-60px 0 0 -60px;transform:translateZ(1px)">%d</div>'
          '<div class="f bk" style="width:120px;height:120px;margin:-60px 0 0 -60px;transform:rotateY(180deg) translateZ(1px)"><img src="assets/tiles/t%d.jpg" alt=""></div></div>') % (int((c - 2.5) * 134), int((r - 2) * 134), k + 1, k)
P.append('<div class="o3 top3" id="grid" style="left:540px;top:505px">%s</div>' % g)
P.append('<div class="o3 top3" id="logo" style="left:540px;top:400px">' + ''.join('<img src="assets/brand/logo-s.png" alt="" style="position:absolute;width:360px;height:360px;margin:-180px 0 0 -180px;transform:translateZ(%dpx);%s">' % (-k * 6, 'filter:brightness(.25)' if k else '') for k in range(8, -1, -1)) + '</div>')
P.append(cub('plate', 540, 720, 640, 140, 60, '<span class="plate">STALAK.APP</span>'))
# ---- background events
random.seed(11)
fx = '<div id="fxAlarm"></div>'
fx += '<div id="fxBills">' + ''.join('<div class="bl" style="left:%dpx">$</div>' % (30 + (i * 173) % 930) for i in range(14)) + '</div>'
fx += '<div id="fxWall"><div id="wall">' + ''.join('<div class="wt"><i></i>300 views</div>' for i in range(40)) + '</div></div>'
fx += '<div id="fxNotes">' + ''.join('<div class="nt" style="left:%dpx">%s</div>' % (40 + i * 170, '♪♫'[i % 2]) for i in range(6)) + '</div>'
fx += '<div id="fxTun">' + ''.join('<div class="tn"><img src="assets/tiles/t%d.jpg" alt=""></div>' % (i % 30) for i in range(18)) + '</div>'
fx += '<div id="fxSpot"><div id="cone"></div></div>'
fx += '<div id="fxGrid"><div id="floor"></div>' + ''.join('<div class="ic" style="left:%dpx;top:%dpx;width:%dpx;height:%dpx"></div>' % (random.randint(0, 1000), random.randint(1700, 2900), s, s) for s in [random.choice([60, 90, 130]) for _ in range(12)]) + '</div>'
fx += '<div id="fxSun"><div id="tint"></div><div id="wheel"><div id="sun"></div><div id="moon"></div></div></div>'
fx += '<div id="fxRays"><div id="rays"></div></div>'
C = dict(every=wt('EVERY'), exc=wt('EXCEPT'), friday=wt('FRIDAY'), dont=wt('NOT'), watch=wt('WATCH'), paid=m('M2'), mix=wt('MIX'), master=wt('MASTER'), cover=wt('COVER'), video=wt('VIDEO', 1, 10.2), caps=wt('CAPS'),
         v300=wt('300'), views=wt('VIEWS'), its=m('M3'), song2=wt('SONG', 1, 13), tiktok=wt('TIKTOK'), end=wt('END'), strong=wt('STRONG'), one=wt('ONE', 1, 17), swipe=wt('SWIPE'), you4=m('M4'), card=wt('CARD'),
         drop=m('M5'), pick=wt('PICK'), film=wt('FILM'), boom=TC, lyrics=wt('LYRICS'), filters=wt('FILTERS'), pace=wt('PACE'), done=wt('DONE'), too=m('M6'), get=wt('GET'), n30=wt('30'), now=wt('NOW'), hand=wt('HAND'),
         stalak2=m('MS'), app=wt('APP'), thats=m('M7'))
C['if'] = wt('IF'); C['and'] = wt('AND', 1, 10)
CUTS = [4.0, C['friday'], C['dont'], C['watch'], C['paid'], C['cover'], C['video'], C['its'], C['tiktok'], C['strong'], C['one'], C['you4'], C['drop'], C['film'], CE, C['done'], C['too'], C['get'], C['now'], C['stalak2'], C['thats']]
HUES = [(4.0, 0, 1, 1), (C['dont'], -20, 1.2, 1), (C['paid'], 35, 1.1, -1), (C['its'], -45, 1.2, 1), (C['tiktok'], 20, 1, -1), (C['swipe'] + 0.02, 60, 1.25, -1), (C['drop'], 0, 1, 1), (CE, 0, 1.3, -1), (C['too'], 0, 1, 1), (C['now'], 40, 1.2, -1), (C['stalak2'], 0, 1.1, 1)]
BEATS = [TC + (0.10 + n * 60 / 116.0 - 15.089) for n in range(200)]; BEATS = [b for b in BEATS if TC + 0.7 < b < CE - 0.35]
h = open('template.tpl', encoding='utf-8').read()
for k, v in (('{{WORDS}}', '\n'.join(ch)), ('{{WORDJS}}', '\n'.join(cj)), ('{{POSES}}', ph), ('{{MASCJS}}', '\n'.join(mj)), ('{{RAP}}', rap), ('{{FAN}}', fan), ('{{P3}}', '\n'.join(P)), ('{{FX}}', fx), ('{{HUES}}', ', '.join('[%.3f, %d, %.2f, %d]' % x for x in HUES)),
             ('{{SNOWF}}', snow(110, [4, 6, 8], (0.4, 0.9))), ('{{SNOWN}}', snow(16, [20, 28, 38], (0.5, 0.9))), ('{{D}}', str(D)), ('{{CE}}', '%.3f' % CE), ('{{CD}}', '%.3f' % (CE - TC + 0.03)),
             ('{{CUTS}}', ', '.join('%.3f' % c for c in CUTS)), ('{{BEATS}}', ', '.join('%.3f' % b for b in BEATS))): h = h.replace(k, v)
for k in sorted(C, key=len, reverse=True): h = h.replace('@' + k + '@', '%.3f' % C[k])
import re
left = re.findall(r'@[a-z0-9]+@', h); assert not left, left
open('index.html', 'w', encoding='utf-8').write(h); print(len(h), D, {k: round(v, 2) for k, v in C.items()})
