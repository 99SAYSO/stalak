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
    cw = int(h * 0.62); P_ = 'M4 6 L26 20 L42 13 L64 40 L94 54'
    rap += ('<svg class="crv" viewBox="0 0 100 60" style="left:%dpx; top:%dpx; width:%dpx; height:%dpx">'
            '<path class="ln" d="%s" fill="none" stroke="#0a0d14" stroke-width="13" stroke-linecap="round" stroke-linejoin="round" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100"/>'
            '<path class="ln" d="%s" fill="none" stroke="#ff3b3b" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100"/>'
            '<path class="hd" d="M94 54 L76 53 M94 54 L88 37" fill="none" stroke="#ff3b3b" stroke-width="7" stroke-linecap="round"/></svg>') % (x + int(h * 0.02), y - int(fs * 2.1) - int(cw * 0.66), cw, int(cw * 0.6), P_, P_)
random.seed(5)
def snow(n, sizes, op): return ''.join('<i style="left:%dpx; top:%dpx; width:%dpx; height:%dpx; opacity:%.2f"></i>' % (random.randint(0, 1070), random.randint(0, 2500), s, s, random.uniform(*op)) for s in [random.choice(sizes) for _ in range(n)])
fan = ''.join('<div class="fc" id="f%d"><img src="assets/tiles/t%d.jpg" alt=""></div>' % (i, i * 3) for i in range(9))
# ---- the one shape above the mascot
NOTE = '<svg viewBox="0 0 64 64" width="250" height="250"><path d="M24 46a9 9 0 1 1-6-8.5V10l30-6v34a9 9 0 1 1-6-8.5V14l-18 3.6z" fill="#1f6fd6" stroke="#0a0d14" stroke-width="4" stroke-linejoin="round"/></svg>'
strip = lambda i, ds: '<div class="win"><div class="strip" id="%s">%s</div></div>' % (i, ''.join('<i>%s</i>' % c for c in ds))
K = {}
K['k_dot'] = ''
K['k_cal'] = '<div class="hd">DROP DAY</div><div class="dw"><div id="calS"><b>THU</b><b style="color:#1f6fd6">FRI</b></div></div>'
K['k_post'] = '<div class="ln" style="top:70px;width:150px"></div><div class="ln" style="top:120px;width:200px"></div><div class="ln" style="top:170px;width:110px"></div><div class="btn">POST</div>'
K['k_x'] = '✕'
K['k_play'] = '<svg viewBox="0 0 100 100" width="190" height="190"><path d="M30 14 L86 50 L30 86 Z" fill="#fff" stroke="#0a0d14" stroke-width="7" stroke-linejoin="round"/></svg>'
K['k_bills'] = '<div>MIX<small>$$</small></div><div>MASTER<small>$$</small></div><div>COVER<small>$$</small></div>'
K['k_odo'] = '<div class="odo"><div class="wins">' + strip('od1', '8152973') + strip('od2', '49618350') + strip('od3', '271936840') + '</div><div class="vw">VIEWS</div></div>'
K['k_note'] = NOTE + '<div id="okb2">✓</div>'
K['k_bar'] = '<div id="barf2"></div><span>WATCHED TO THE END</span>'
K['k_sig'] = 'STRONG SIGNAL'
K['k_still'] = '<img id="stillI" src="assets/layers/r1.png" alt="">'
K['k_card'] = '<img id="cardI" src="assets/tiles/t4.jpg" alt="">'
K['k_app'] = '<img id="s-song" src="assets/scr/song.jpg" alt=""><img id="s-tempo" src="assets/scr/tempo.jpg" alt=""><img id="s-takes" src="assets/scr/takes.jpg" alt="">'
K['k_cmp'] = ('<div class="vb" id="vbL"><video id="dL" class="clip" src="assets/media/take1.mp4" data-start="%.3f" data-duration="%.3f" data-media-start="15.089" data-track-index="9" muted playsinline></video><div class="vl" style="color:#c9d1de">RAW TAKE</div><div class="vs" style="background:#3c4250;color:#c9d1de">1 angle, no cuts</div></div>'
              '<div class="vb" id="vbR"><video id="dR" class="clip" src="assets/media/snip.mp4" data-start="%.3f" data-duration="%.3f" data-media-start="15.163" data-track-index="10" muted playsinline></video><div class="vl" style="color:#ffd23f">STALAK EDIT</div><div class="vs" style="background:#ffd23f;color:#0a0d14">Cut on every beat</div></div>') % (TC, CE - TC + 0.03, TC, CE - TC + 0.03)
K['k_chips'] = ''.join('<div class="cp" id="cp%d"><b>%s</b><span>%s</span></div>' % (i, a_, b_) for i, (a_, b_) in enumerate((('Aa', 'LYRICS'), ('FX', 'FILTERS'), ('&gt;&gt;', 'PACE'))))
K['k_ok'] = '✓'
K['k_grid'] = ''.join('<div class="gc">%d<img src="assets/tiles/t%d.jpg" alt=""></div>' % (i + 1, i) for i in range(30))
K['k_fan'] = '<img src="assets/tiles/t12.jpg" alt="">'
K['k_logo'] = '<img src="assets/brand/logo-s.png" alt="">'
K['k_url'] = '<img src="assets/brand/logo-s.png" alt="">STALAK.APP'
FILL = {'k_still', 'k_card', 'k_app', 'k_cmp', 'k_fan', 'k_logo'}
MO = ''.join('<div class="k%s" id="%s">%s</div>' % (' fill' if k in FILL else '', k, v) for k, v in K.items())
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
C['if'] = wt('IF'); C['not'] = wt('NOT')
# states of the shape: (time, width, height, radius, colour, y, rotation, content)
ST = [(C['if'], 340, 340, 46, '#f6faff', 0, 0, 'k_cal'), (C['dont'] - 0.34, 280, 470, 52, '#12306b', 0, 0, 'k_post'), (C['not'] + 0.12, 320, 320, 160, '#ff4d4d', 0, 0, 'k_x'),
      (C['watch'] - 0.05, 320, 320, 160, '#1f6fd6', 0, 0, 'k_play'), (C['mix'] - 0.1, 520, 150, 32, '#f6faff', 0, 0, 'k_bills'), (C['master'] - 0.1, 520, 300, 36, '#f6faff', 0, 0, 'k_bills'),
      (C['cover'] - 0.1, 520, 450, 40, '#f6faff', 0, 0, 'k_bills'), (C['video'] - 0.1, 520, 260, 38, '#3c4250', 0, 0, 'k_odo'), (C['its'], 320, 320, 160, '#f6faff', 0, 0, 'k_note'),
      (C['tiktok'], 860, 120, 60, '#0a2a63', 0, 0, 'k_bar'), (C['strong'], 680, 140, 44, '#ffd23f', 0, 0, 'k_sig'), (C['one'], 300, 540, 46, '#12306b', 0, 0, 'k_still'),
      (C['you4'] + 0.1, 310, 540, 32, '#0a0d14', 0, -5, 'k_card'), (C['drop'], 320, 660, 56, '#0a0d14', 20, 0, 'k_app'), (TC, 930, 800, 46, '#0a0d14', 150, 0, 'k_cmp'),
      (CE - 0.12, 800, 220, 46, '#f6faff', 0, 0, 'k_chips'), (C['done'], 300, 300, 150, '#2ecc71', 0, 0, 'k_ok'), (C['too'], 730, 620, 36, '#f6faff', 0, 0, 'k_grid'),
      (C['now'] - 0.05, 216, 372, 28, '#0a0d14', -12, 0, 'k_fan'), (C['stalak2'] - 0.08, 340, 340, 84, '#1f6fd6', -60, 0, 'k_logo'), (C['app'] - 0.1, 740, 190, 56, '#f6faff', 0, 0, 'k_url')]
J = ['tl.set("#mo", {xPercent: -50, yPercent: -50}, 0); tl.set(".k:not(.fill):not(#k_bills):not(#k_bar):not(#k_dot)", {xPercent: -50, yPercent: -50}, 0); tl.set("#k_bills", {xPercent: -50}, 0);',
     'tl.set("#mo", {opacity: 1}, 4.72); tl.fromTo("#mo", {scale: 0.01}, {scale: 1, duration: 0.3, ease: "back.out(2)"}, 4.72); tl.set("#k_dot", {opacity: 1}, 4.72);',
     'tl.fromTo("#moW", {y: -10, rotation: -1.5}, {y: 10, rotation: 1.5, duration: 0.9, ease: "sine.inOut", yoyo: true, repeat: %d}, 4.72);' % int((D - 4.8) / 0.9)]
prev = 'k_dot'
for n_, (t_, w, h, r, bg, y, rot, k) in enumerate(ST):
    nx = ST[n_ + 1][0] if n_ + 1 < len(ST) else 99
    J.append('tl.to("#mo", {width: %d, height: %d, borderRadius: %d, backgroundColor: "%s", y: %d, rotation: %d, duration: 0.42, ease: "power3.inOut"}, %.3f);' % (w, h, r, bg, y, rot, t_ - 0.14))
    if k != prev:
        J.append('tl.to("#%s", {opacity: 0, scale: 0.6, duration: 0.16, ease: "power2.in"}, %.3f);' % (prev, t_ - 0.14))
        J.append('tl.fromTo("#%s", {opacity: 0, scale: 0.6}, {opacity: 1, scale: 1, duration: %.3f, ease: "power3.out"}, %.3f);' % (k, max(0.08, min(0.26, nx - 0.16 - t_ - 0.04)), t_ + 0.04))
        prev = k
c = lambda k: C[k]
J += [
 'tl.to("#calS", {y: -230, duration: 0.35, ease: "back.out(1.6)"}, %.3f);' % (c('friday') - 0.1),
 'tl.fromTo("#k_x", {rotation: -90}, {rotation: 0, duration: 0.3, ease: "back.out(2)", immediateRender: false}, %.3f);' % (c('not') + 0.16),
 'tl.to("#od1", {y: -840, duration: 0.55, ease: "power3.out"}, %.3f); tl.to("#od2", {y: -980, duration: 0.75, ease: "power3.out"}, %.3f); tl.to("#od3", {y: -1120, duration: 0.95, ease: "power3.out"}, %.3f);' % (c('caps'), c('caps'), c('caps')),
 'tl.fromTo("#okb2", {scale: 0}, {scale: 1, duration: 0.25, ease: "back.out(2.5)"}, %.3f);' % c('song2'),
 'tl.fromTo("#barf2", {scaleX: 0.04}, {scaleX: 1, duration: %.3f, ease: "power1.inOut"}, %.3f);' % (c('end') - c('tiktok') + 0.2, c('tiktok') + 0.15),
 'tl.to("#stillI", {y: -700, duration: 0.3, ease: "power3.in"}, %.3f);' % c('swipe'),
 'tl.fromTo("#cardI", {y: 620}, {y: 0, duration: 0.4, ease: "power3.out"}, %.3f);' % (c('you4') + 0.12),
 'tl.fromTo("#s-tempo", {opacity: 0, y: 80}, {opacity: 1, y: 0, duration: 0.22, ease: "power3.out"}, %.3f); tl.fromTo("#s-takes", {opacity: 0, y: 80}, {opacity: 1, y: 0, duration: 0.22, ease: "power3.out"}, %.3f);' % (c('pick'), c('film')),
 'tl.fromTo("#flash", {opacity: 0.5}, {opacity: 0, duration: 0.2, immediateRender: false}, %.3f); tl.to("#dim", {backgroundColor: "rgba(3,12,45,.72)", duration: 0.3}, %.3f); tl.to("#dim", {backgroundColor: "rgba(3,12,45,.4)", duration: 0.3}, %.3f);' % (TC, TC, CE - 0.1),
] + ['tl.fromTo("#vbR", {scale: 1.03}, {scale: 1, duration: 0.2, ease: "power3.out", immediateRender: false}, %.3f);' % b for b in [TC + (0.10 + n * 60 / 116.0 - 15.089) for n in range(200)] if TC + 0.7 < b < CE - 0.35] + [
 'tl.fromTo("#cp%d", {opacity: 0, y: 60, scale: 0.6}, {opacity: 1, y: 0, scale: 1, duration: 0.25, ease: "back.out(2)"}, %.3f);' % (i, c(k) - 0.02) for i, k in enumerate(('lyrics', 'filters', 'pace'))] + [
 'tl.fromTo("#k_ok", {rotation: -120}, {rotation: 0, duration: 0.35, ease: "back.out(2)", immediateRender: false}, %.3f);' % (c('done') + 0.04),
 'tl.fromTo(".gc", {scale: 0.3}, {scale: 1, duration: 0.2, ease: "back.out(2)", stagger: 0.012}, %.3f);' % (c('too') + 0.1),
 'tl.to(".gc img", {opacity: 1, duration: 0.12, stagger: 0.03}, %.3f);' % c('get'),
 'tl.set("#fanS", {opacity: 1}, %.3f); tl.set(".fc", {opacity: 1}, %.3f);' % (c('now') + 0.2, c('now') + 0.2),
] + ['tl.fromTo("#f%d", {rotation: 0}, {rotation: %d, duration: 0.5, ease: "back.out(1.6)"}, %.3f); tl.to("#f%d", {rotation: 0, duration: 0.2, ease: "power2.in"}, %.3f);' % (i, (i - 4) * 11, c('now') + 0.22 + abs(i - 4) * 0.02, i, c('stalak2') - 0.42) for i in range(9)] + [
 'tl.fromTo("#f0, #f1, #f2, #f3, #f5, #f6, #f7, #f8", {scale: 1.07}, {scale: 1, duration: 0.3, ease: "power3.out", immediateRender: false}, %.3f);' % c('hand'),
 'tl.set("#fanS", {opacity: 0}, %.3f);' % (c('stalak2') - 0.2),
 'tl.fromTo("#mo", {scale: 1.08}, {scale: 1, duration: 0.25, ease: "power3.out", immediateRender: false}, %.3f);' % c('thats'),
 'tl.set("#mo", {opacity: 0}, %.3f);' % (D - 0.1)]
MOJS = '\n        '.join(J)
C['and'] = wt('AND', 1, 10)
CUTS = [4.0, C['friday'], C['dont'], C['watch'], C['paid'], C['cover'], C['video'], C['its'], C['tiktok'], C['strong'], C['one'], C['you4'], C['drop'], C['film'], CE, C['done'], C['too'], C['get'], C['now'], C['stalak2'], C['thats']]
HUES = [(4.0, 0, 1, 1), (C['dont'], -20, 1.2, 1), (C['paid'], 35, 1.1, -1), (C['its'], -45, 1.2, 1), (C['tiktok'], 20, 1, -1), (C['swipe'] + 0.02, 60, 1.25, -1), (C['drop'], 0, 1, 1), (CE, 0, 1.3, -1), (C['too'], 0, 1, 1), (C['now'], 40, 1.2, -1), (C['stalak2'], 0, 1.1, 1)]
BEATS = [TC + (0.10 + n * 60 / 116.0 - 15.089) for n in range(200)]; BEATS = [b for b in BEATS if TC + 0.7 < b < CE - 0.35]
h = open('template.tpl', encoding='utf-8').read()
for k, v in (('{{WORDS}}', '\n'.join(ch)), ('{{WORDJS}}', '\n'.join(cj)), ('{{POSES}}', ph), ('{{MASCJS}}', '\n'.join(mj)), ('{{RAP}}', rap), ('{{FAN}}', fan), ('{{MO}}', MO), ('{{MOJS}}', MOJS), ('{{FX}}', fx), ('{{HUES}}', ', '.join('[%.3f, %d, %.2f, %d]' % x for x in HUES)),
             ('{{SNOWF}}', snow(110, [4, 6, 8], (0.4, 0.9))), ('{{SNOWN}}', snow(16, [20, 28, 38], (0.5, 0.9))), ('{{D}}', str(D)), ('{{CE}}', '%.3f' % CE), ('{{CD}}', '%.3f' % (CE - TC + 0.03)),
             ('{{CUTS}}', ', '.join('%.3f' % c for c in CUTS)), ('{{BEATS}}', ', '.join('%.3f' % b for b in BEATS))): h = h.replace(k, v)
for k in sorted(C, key=len, reverse=True): h = h.replace('@' + k + '@', '%.3f' % C[k])
import re
left = re.findall(r'@[a-z0-9]+@', h); assert not left, left
open('index.html', 'w', encoding='utf-8').write(h); print(len(h), D, {k: round(v, 2) for k, v in C.items()})
