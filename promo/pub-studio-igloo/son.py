"""Le son des deux pubs : python3 promo/pub-studio-igloo/son.py 1|2|3 <voix> <sous-l-eau.mp3> <dossier de sortie>

Voix devant, « Sous l'eau » loin derrière, bruitages calculés sur les mots. Le mélange est celui de promo/questions-rap/son-a.py."""
import json, sys
from pathlib import Path
import numpy as np

ICI = Path(__file__).resolve().parent
sys.path.insert(0, str(ICI.parent / 'questions-rap'))
from son_bandlab import A, B, G as G12, H, Piste, SR, choc, eclats, froisse, papier, plop, souffle, tic, ting  # noqa: E402

# Pour le n° 2, allonger d'abord la voix d'une seconde et demie de silence (ffmpeg -af apad=pad_dur=1.5).
# Pour le n° 14, ajouter 0,4 s de silence à la voix (apad=pad_dur=0.4) : elle doit durer plus longtemps que le moment où la musique revient, sinon le mélange s'arrête en erreur.
BPM = 60 / 135        # la durée d'un temps : « Emotions », son choix du 29/12, est à 135 temps par minute


def bulle(p, t, db=-15, grave=False):
    p.pose(t, plop(330 if grave else 620, .12), db)
    p.pose(t + .06, plop(440 if grave else 880, .1), db - 2)


def etiquette(p, t, db=-9):
    """Une étiquette qui claque : le bruit part un peu avant, le coup tombe avec elle."""
    p.S(t, -23, d=.2, de=400, vers=2600, sommet=.9)
    p.coup(t, db)
    p.pose(t + .02, eclats(9, .3), -27)


def attente(p, a, b, db=-27):
    """La question reste ouverte : un petit battement."""
    t, i = a, 0
    while t < b - .1:
        p.pose(t, tic(1500 if i % 2 else 1900), db)
        t, i = t + BPM / 2, i + 1


def film1(p, w):
    for t in (3.9, w("So", 1) - .1, w("What") - .1, w("So", 2) - .12, w("It", 3) - .12, w("So", 3) - .12, w("It's", 2) - .1, w("And", 6) - .1, w("Congratulations") - .12, 111.75 * BPM):
        p.S(t, -19, d=.26, de=350, vers=2600, sommet=.5)
    p.pose(w('cover') - .02, plop(520, .14), -15); p.pose(w('cover') + .02, papier(.2), -22)
    p.S(w('internet') + .3, -17, d=.75, de=400, vers=4200, sommet=.7); p.pose(w('internet') + .6, eclats(10, .5), -25)
    for t in (4.12, 4.54): p.pose(t, ting(1000, .1), -23)                               # l'appareil qui suit le cœur du morceau
    s = np.sin(2 * np.pi * 1000 * np.arange(int(.75 * SR)) / SR) * np.interp(np.arange(int(.75 * SR)) / SR, [0, .01, .6, .75], [0, 1, 1, 0]); p.pose(4.93, s, -31)
    p.compte(w('Three'), w('views') - .05); etiquette(p, w('views') + .05, -11)
    p.compte(w('two'), w('of') + .05, 1300, 2300, 16, -32); etiquette(p, w('you', 1) + .04, -15)
    for i in range(5): p.pose(w('you', 1) + .05 * i, plop(500 + 90 * i, .08), -29)
    [p.pose(w('So', 1) + .25 + .05 * i, tic(1700 + 70 * (i % 3)), -26) for i in range(0, 27, 2)]; bulle(p, w('Bro') + .3); p.pose(w('He', 1) - .1, tic(1200), -22)
    for i in range(4): p.pose(w('He', 1) + .12 + .22 * i, plop(300 + 40 * (i % 3), .07), -27)
    bulle(p, w('What') - .04, -14, True); p.pose(w("he's"), froisse(.2, 14), -30)
    p.pose(w('Nobody') - .06, plop(470, .13), -16); p.air(w('Nobody'), w('secret'), -31); p.pose(w('saw'), tic(1700), -20)
    attente(p, w("That's", 1), w('secret')); etiquette(p, w('secret') + .06, -7); p.lourd(w('secret') + .06, -13)
    p.pose(w('pay') - .04, plop(380, .14), -16); p.lourd(w('editor', 1) + .1, -11, .3); etiquette(p, w('hundred', 3) + .06, -11)
    p.pose(w('dollars') + .3, A.caisse(), -17); p.S(w('dollars') + .26, -23, d=.3, de=700, vers=2600)
    bulle(p, w('Friday') - .04, -13)
    for i in range(4): p.pose(w('Friday') + .25 + .16 * i, choc(120, 60, .08, .4), -19, .3 + .15 * i)
    for i in range(6): p.pose(w('It', 3) + .1 + .27 * i, papier(.16), -17 - i)
    p.air(w('It', 3), w('donation'), -29); p.lourd(w('comes'), -15, .4)
    attente(p, w("That's", 2), w('donation')); etiquette(p, w('donation') + .06, -7); p.lourd(w('donation') + .06, -13)
    p.pose(w('So', 3), plop(520, .14), -16); p.S(w('stalak') - .06, -21, d=.32, de=500, vers=2400, sommet=.85); p.pose(w('stalak'), choc(150, 46, .3, .3), -10); p.pose(w('stalak') + .04, ting(2093, .6), -24)
    for i in range(10): p.pose(w('stalak') + .07 * i, tic(2000 + 60 * i), -28)
    prises(p, [w('three', 2) - .06, w('three', 2) + .16, w('takes', 1) + .04]); cale(p, w('syncs'), w('lips'))
    coupes(p, w('cuts') + .02, w('beat') - .1); debut(p, 84 * BPM)
    etiquette(p, w('done') + .04, -9); p.pose(w('done') + .08, ting(2637, .5), -24)
    bulle(p, w('before') + .35, -17); p.lourd(w('editor', 2), -17, .4)
    for i, t in enumerate((w('And', 6) - .05, w('tomorrow'))): p.pose(t, papier(.18), -21); p.pose(t + .02, plop(420 + 90 * i, .1), -18)
    for i in range(3): p.pose(w('Same') - .04 + .1 * i, plop(500 + 60 * i, .1), -18)
    melange(p, w('shuffle') + .06, w('new', 2)); etiquette(p, w('edit') + .04, -10)
    for i in range(3): p.pose(w('Congratulations') + .22 + .16 * i, plop(523 * [1, 1.26, 1.5][i], .13), -16, -.5 + .5 * i)
    attente(p, w('a', 5) - .1, w('rollout')); etiquette(p, w('rollout') + .06, -6); p.lourd(w('rollout') + .06, -12)
    p.pose(w('rollout') + .08, eclats(60, 1.1), -20); p.pose(w('rollout') + .1, A.foule(1.5, 30), -27)


def prises(p, temps):
    for i, t in enumerate(temps): p.pose(t, choc(150 + 14 * i, 48, .2, .4), -15); p.pose(t + .03, tic(2400 + 250 * i), -21)


def cale(p, a, b):
    for i in range(3): p.S(a + .1 + .09 * i, -25, d=.18, de=500, vers=2400); p.pose(b + .08 + .07 * i, plop([523, 659, 784][i], .14), -17)


def coupes(p, a, b, baisse=0):
    for i in range(8): p.pose(a + i * (b - a) / 7, choc(700 + 40 * i, 300, .05, .9), -20 - baisse, .5 * np.sin(i * 2)); p.pose(a + i * (b - a) / 7, tic(2600), -28 - baisse)


def debut(p, t):
    p.S(t, -19, d=.3, de=400, vers=3400, sommet=.92); p.pose(t, choc(120, 36, .4, .5), -10)


def melange(p, clic, fin):
    p.pose(clic, tic(1500), -12); p.pose(clic, plop(300, .08), -14)
    for i in range(9): p.pose(clic + .08 + i * (fin - clic - .08) / 9, papier(.07), -21)
    p.S(fin, -19, d=.3, de=500, vers=3200, sommet=.9)


def film2(p, w):
    p.pose(w('Two') + .02, choc(150, 48, .2, .4), -15, -.4); p.pose(w('rappers'), choc(180, 54, .2, .4), -15, .4)
    p.S(w('Rapper', 1) + .4, -18, d=.6, de=300, vers=2400, sommet=.8); p.pose(w('Rapper', 1), choc(300, 60, .12, .7), -17)
    p.pose(w('cover') - .06, plop(330, .15), -16); p.compte(w('cover') + .3, w('prays') + .2, 1300, 2000, 14, -32)
    for i in range(3): p.S(w('prays') + .1 + .35 * i, -29, d=.25, de=500, vers=1500)
    p.pose(w('views'), plop(220, .2), -15); p.pose(w('views') + .12, plop(165, .25), -16)   # 97, et ça ne bouge plus
    p.pose(w('Rapper', 2), choc(180, 50, .25, .8), -11); p.S(w('Rapper', 2) + .42, -16, d=.6, de=400, vers=3600, sommet=.8)
    prises(p, [w('three') - .06, w('three') + .12, w('takes') + .02])
    for i in range(3): p.S(w('drops') + .3 + .1 * i, -23, d=.25, de=600, vers=2600)
    p.pose(w('Stalak') + .04, choc(150, 44, .3, .3), -10); p.pose(w('Stalak') + .1, ting(2093, .6), -23)
    cale(p, w('sync'), w('lips')); coupes(p, w('cut') + .02, w('beat') + .02, 4); p.pose(w('beat') + .04, choc(130, 40, .3, .5), -12)
    melange(p, w('shuffle') + .06, w('brand') + .1); etiquette(p, w('new') + .04, -10); p.pose(w('same', 2) - .08, ting(1568, .4), -23)
    p.S(w('posts', 2), -22, d=.3, de=400, vers=2400)
    for i, t in enumerate([w('posts', 2) + .12, w('tomorrow') + .02] + [w('tomorrow') + .2 + .075 * k for k in range(5)]): p.pose(t, plop(440 * 1.122 ** i, .12), -17, -.5 + i / 6)
    p.S(w('Comment'), -17, d=.45, de=2600, vers=500, sommet=.4); bulle(p, w('Comment') - .06, -15)
    for i in range(7): p.pose(w('SNIPPET') + .062 * i, tic(1700 + 70 * (i % 3)), -19)
    p.pose(w('website') + .05, plop(700, .1), -14); p.pose(w('website') + .1, ting(2637, .5), -24)


def film3(p, w):
    """Deuxième version du n° 1 : un seul lieu, la caméra voyage. Un grand souffle à chaque voyage."""
    for t in (w('But') - .33, w('So', 1) + .19, w('So', 4) + .13, w('Now') + .08, w('And', 6) + .12, w('Congratulations') + .15):
        p.S(t, -14, d=.55, de=260, vers=3000, sommet=.55); p.pose(t + .27, choc(130, 48, .2, .3), -17)
    p.S(w('cover') + .75, -20, d=.9, de=1800, vers=350, sommet=.4); p.S(w('You', 6) + .16, -19, d=.42, de=350, vers=2400, sommet=.6); p.S(w('And', 3) + .15, -21, d=.35, de=1800, vers=500)
    bulle(p, w('song') - .08, -14); p.pose(w('cover') - .45, plop(520, .14), -17); p.S(w('cover') + .2, -20, d=.7, de=500, vers=3600, sommet=.6)
    for i in range(4): p.pose(2.62 + .045 * i, tic(900 + 90 * i), -19)                # le panneau s'allume
    p.pose(2.8, choc(140, 60, .2, .5), -14); p.pose(2.8, ting(1568, .5), -23)
    p.compte(w('But') + .1, w('views') - .05); etiquette(p, w('views') + .03, -10); p.lourd(w('views') + .03, -15, .4)
    p.pose(w('And', 2) - .02, papier(.14), -19); p.pose(w('two') - .06, plop(700, .1), -22); attente(p, w('two') + .3, w('you', 1)); etiquette(p, w('you', 1) - .02, -10)
    p.lourd(w('So', 1) + .5, -17, .3)
    for k in ((w('Bro')), w('you', 3), w('heard'), w('my'), w('new'), w('song', 3)): p.pose(k - .03, tic(1700), -18)
    bulle(p, w('Bro') - .04, -17)
    for i in range(4): p.pose(w('He', 1) + .14 + .2 * i, plop(300 + 40 * (i % 3), .07), -25)
    bulle(p, w('What') - .03, -13, True); p.pose(w('And', 3), plop(300, .16), -18); p.pose(w('And', 3) + .06, plop(480, .12), -17)
    p.pose(w('Nobody') - .06, papier(.22), -15); attente(p, w("That's", 1), w('secret')); etiquette(p, w('secret') - .02, -7); p.lourd(w('secret') - .02, -13)
    p.pose(w('So', 2) - .1, plop(260, .14), -18); p.lourd(w('promo') - .1, -11, .3); etiquette(p, w('hundred', 3) - .04, -12)
    for i in range(4): p.pose(w('dollars') - .2 + .09 * i, ting(1760 + 190 * i, .22), -23); p.pose(w('dollars') + .16 + .09 * i, plop(600 + 80 * i, .07), -24)
    p.pose(w('dollars') + .14, A.caisse(), -17); p.pose(w('push') - .04, papier(.18), -15); p.pose(w('push'), plop(420, .12), -17)
    bulle(p, w('trash') - .04, -14, True); p.lourd(w('trash') - .02, -14, .4)
    for i, t in enumerate((w('everybody') + .02, w('everybody') + .24, w('swipes') - .02, w('swipes') + .16, w('swipes') + .34)): p.S(t - .02, -19, d=.16, de=700 + 120 * i, vers=3200, sommet=.4); p.pose(t + .1, plop(420 - 35 * i, .08), -19)
    p.pose(w('swipes') + .5, choc(120, 45, .2, .4), -15)
    attente(p, w("That's", 2), w('donation')); etiquette(p, w('donation') - .02, -7); p.lourd(w('donation') - .02, -13)
    p.S(w('stalak') - .05, -20, d=.6, de=500, vers=3000, sommet=.85); p.pose(w('stalak'), choc(150, 46, .3, .3), -10); p.pose(w('stalak') + .04, ting(2093, .6), -23)
    prises(p, [w('three', 2) - .06, w('three', 2) + .14, w('takes', 1) - .02]); cale(p, w('syncs'), w('lips')); p.S(w('cuts') - .24, -20, d=.4, de=500, vers=2400)
    coupes(p, w('cuts') + .02, w('beat')); p.pose(w('beat') + .02, choc(130, 40, .3, .5), -15)
    etiquette(p, w('worth') - .02, -9); p.pose(w('worth') + .04, ting(2637, .5), -24); bulle(p, w('snippet', 3) + .2, -17)
    p.pose(w('tomorrow') - .02, plop(620, .12), -16)
    for i in range(3): p.pose(w('Same') - .02 + .09 * i, plop(500 + 60 * i, .1), -18)
    melange(p, w('shuffle') + .06, w('new', 2) - .06); etiquette(p, w('edit') - .02, -9)
    for i in range(3): p.pose(w('Congratulations') + .5 + .12 * i, plop(523 * [1, 1.26, 1.5][i], .13), -16, -.5 + .5 * i)
    attente(p, w('a', 7) - .1, w('rollout')); etiquette(p, w('rollout') - .02, -6); p.lourd(w('rollout'), -12)
    for i in range(7): p.pose(w('rollout') + .1 + .07 * i, plop(440 * 1.122 ** i, .1), -18, -.5 + i / 6)
    p.pose(w('rollout') + .08, eclats(40, 1.1), -22); p.pose(w('rollout') + .2, A.foule(1.4, 30), -27)


def duel(p, w, objet, trois, tombe, clic, fin, snip=1, chez_b=None):
    """Ce que les reels « A contre B » (film-4 à film-13) ont en commun ; chaque histoire ajoute ses bruits. clic None : pas de bouton Remix. chez_b : quand la caméra entre dans l'écran de B."""
    p.pose(w('Two') + .02, choc(150, 48, .2, .4), -15, -.4); p.pose(w('rappers'), choc(180, 54, .2, .4), -15, .4)
    for d in (-.4, .4): p.pose(objet + (.05 if d > 0 else 0), plop(420 + 200 * (d > 0), .13), -15, d)
    p.S(w('Rapper', 1) + .4, -18, d=.6, de=300, vers=2400, sommet=.8); p.pose(w('Rapper', 1), choc(300, 60, .12, .7), -17)
    p.pose(w('Rapper', 2), choc(180, 50, .25, .8), -11); p.S(chez_b or w('Rapper', 2) + .42, -16, d=.6, de=400, vers=3600, sommet=.8)
    prises(p, trois)
    for i in range(3): p.S(tombe + .25 + .08 * i, -23, d=.25, de=600, vers=2600)
    p.pose(w('Stalak') + .04, choc(150, 44, .3, .3), -10); p.pose(w('Stalak') + .1, ting(2093, .6), -23)
    cale(p, w('sync'), w('lips')); coupes(p, w('cut') + .02, w('beat') + .02, 4); p.pose(w('beat') + .04, choc(130, 40, .3, .5), -12)
    if clic is not None: melange(p, clic + .04, clic + .34); etiquette(p, clic + .4, -13)
    p.S(fin, -21, d=.3, de=400, vers=2400)
    p.S(w('Comment'), -17, d=.45, de=2600, vers=500, sommet=.4); bulle(p, w('Comment') - .06, -15)
    for i in range(7): p.pose(w('SNIPPET', snip) + .055 * i, tic(1700 + 70 * (i % 3)), -19)
    p.pose(w('website') + .05, plop(700, .1), -14); p.pose(w('website') + .1, ting(2637, .5), -24)


def monte(p, temps, db=-18, base=440):
    """Des images qui se posent l'une après l'autre : la note monte."""
    for i, t in enumerate(temps): p.pose(t, plop(base * 1.06 ** (i % 14), .1), db, -.5 + (i % 7) / 6)


def suite_t(a, b, n): return [a + (b - a) * i / n for i in range(n)]


def film4(p, w):
    duel(p, w, w('hundred', 1) - .03, [w('three') - .06, w('three') + .12, w('takes') + .02], w('drops'), w('remix'), w('posts') + .1)
    p.S(w('promo'), -20, d=.35, de=500, vers=2600); p.pose(w('promo') + .16, A.caisse(), -17); t = w('Ten')
    while t < w('swipe') + .4: p.S(t + .15, -20, d=.18, de=600, vers=3000, sommet=.5); t += .2
    p.compte(w('Ten'), w('people', 1) + .1, 1300, 2300, 12, -31); etiquette(p, w('swipe') + .06, -9); p.lourd(w('swipe') + .06, -15)
    p.pose(w('keeps') - .1, papier(.2), -17); etiquette(p, w('hundred', 2) + .06, -12); monte(p, [w('posts') + .1, w('posts') + .23, w('posts') + .36], -15)
    p.compte(w('watch'), w('end'), 1200, 2400, 14, -28); etiquette(p, w('end') + .1, -9); p.pose(w('end') + .12, ting(2093, .6), -21); p.S(w('gets') + .05, -20, d=.4, de=400, vers=2600); p.pose(w('hundred', 3) + .02, A.caisse(), -15)


def film5(p, w):
    duel(p, w, w('spent') - .08, [w('three') - .06, w('three') + .12, w('takes') + .02], w('drops'), w('remix'), w('every', 2) + .05)
    for t in suite_t(w('six', 1), w('song', 1), 6): p.pose(t, papier(.1), -18)
    p.compte(w('promotes') + .1, w('minutes'), 1500, 2500, 20, -27); p.pose(w('minutes') + .04, choc(200, 60, .25, .5), -11); etiquette(p, w('minutes') + .3, -11)
    monte(p, [w('every', 2) + .07] + suite_t(w('morning'), w('morning') + .36, 6), -17); p.S(w('month'), -19, d=.4, de=1800, vers=400); p.pose(w('later'), plop(220, .2), -16)
    bulle(p, w('nobody') + .1, -16, True); bulle(p, w('song', 2) - .1, -16, True); monte(p, suite_t(w('month'), w('his', 2), 23), -25); etiquette(p, w('promoting') + .04, -9)


def film6(p, w):
    duel(p, w, w('release', 1) - .05, [w('drops') - .06, w('drops') + .12, w('three') + .06], w('into'), w('remix'), w('every', 2) + .06)
    etiquette(p, w('out') + .06, -9); p.pose(w('out') + .1, eclats(12, .5), -26); bulle(p, w('Nobody') - .02, -15, True); bulle(p, w('song') - .1, -16, True)
    for t in suite_t(w('starts'), w('early'), 14): p.pose(t, tic(1900), -22)
    p.pose(w('early') + .05, ting(1568, .4), -21); p.S(w('just'), -21, d=.35, de=500, vers=2400); etiquette(p, w('hook') + .08, -11)
    monte(p, suite_t(w('every', 2) + .08, w('release', 2), 14), -18); etiquette(p, w('On', 2) + .1, -12)
    for i, t in enumerate((w('comments') - .08, w('comments') + .32, w('know') - .04)): bulle(p, t, -14 + (i == 2))


def film7(p, w):
    duel(p, w, w('song', 1) - .03, [w('drops') - .06, w('drops') + .12, w('three', 1) + .06], w('into'), w('remix'), w('posts') + .06)
    for i in range(4): p.pose(w('saves') + .3 + .28 * i, ting(1760 + 120 * i, .3), -19); p.pose(w('saves') + .3 + .28 * i, plop(500, .08), -22)
    p.S(w('leans') + .1, -21, d=.35, de=400, vers=2000); p.pose(w('phone') + .12, choc(420, 140, .14, .6), -13); p.pose(w('phone') + .13, ting(620, .3), -20); etiquette(p, w('trash') + .1, -11)
    p.pose(w('tonight') + .04, plop(620, .12), -15); etiquette(p, w('tonight') + .24, -10); p.S(w('Three', 2), -19, d=.4, de=1800, vers=400); p.compte(w('Three', 2), w('money'), 1100, 2500, 22, -27)
    p.pose(w('money') + .02, A.caisse(), -17); etiquette(p, w('money') + .06, -12)
    for t in (w('B', 2) - .06, w('fans') + .04, w('asking') + .06): bulle(p, t, -14)


def film8(p, w):
    duel(p, w, w('seven', 1) - .09, [w('Three') - .06, w('Three') + .14, w('takes') + .06], w('dropped'), w('remix'), w('every', 2) + .05)
    for i in range(7): p.pose(w('seven', 1) + .09 * i, papier(.08), -19)
    p.compte(w('once'), w('refreshes') + .2, 1300, 2000, 12, -31)
    for i in range(3): p.S(w('refreshes') + .1 + .33 * i, -26, d=.25, de=500, vers=1500)
    etiquette(p, w('films') + .1, -14); etiquette(p, w('one', 1) + .08, -11); monte(p, [w('every', 2) + .08] + suite_t(w('morning'), w('morning') + .6, 6), -16)
    p.S(w('By'), -19, d=.4, de=1800, vers=400); etiquette(p, w('shot') + .02, -10); p.lourd(w('shot') + .02, -15); p.pose(w('B', 2) - .04, plop(620, .12), -16); etiquette(p, w('seven', 2) - .02, -7); p.pose(w('seven', 2), eclats(24, .7), -23)


def film9(p, w):
    duel(p, w, w('Saturday', 1) - .05, [w('three', 1) - .06, w('three', 1) + .12, w('takes') + .02], w('drops'), w('remix'), w('One', 2))
    p.pose(w('films', 1) + .02, tic(1000), -17); etiquette(p, w('perfect') + .1, -12); p.pose(w('Posted') - .02, plop(620, .12), -15); p.compte(w('Posted') + .05, w('Sunday') + .3, 1300, 2000, 12, -30)
    etiquette(p, w('Forgotten') + .12, -8); p.lourd(w('Forgotten') + .12, -13); p.pose(w('Monday') + .04, plop(220, .2), -16)
    monte(p, [w('One', 2) + .05, w('three', 2), w('days', 1) + .06], -18); monte(p, suite_t(w('Twenty-seven') - .05, w('edits') + .1, 27), -26)
    p.compte(w('Saturday', 2) - .05, w('eighty-one') + .1, 1100, 2700, 30, -27); etiquette(p, w('eighty-one') + .24, -7); p.pose(w('eighty-one') + .28, eclats(30, .9), -22); p.pose(w('eighty-one') + .26, ting(2093, .6), -21)


def ronfle(p, a, b, db=-25):
    """A dort : un souffle qui monte, un souffle qui descend."""
    t = a
    while t < b - .3: p.S(t + .16, db, d=.34, de=170, vers=520, sommet=.7); p.S(t + .52, db - 3, d=.3, de=620, vers=220, sommet=.3); t += .8


def film10(p, w):
    duel(p, w, w('January') - .08, [w('Three') - .06, w('Three') + .12, w('takes') + .02], w('dropped'), None, w('Done') - .02, 2)
    # « They say what you do today, you do all year » : les deux années s'ouvrent, la première case se remplit, une vague passe sur les autres
    p.S(w('They') + .22, -20, d=.45, de=400, vers=2600, sommet=.8); p.pose(w('They') - .06, papier(.2), -19)
    p.pose(w('today') + .05, plop(300, .16), -13, -.4); p.pose(w('today') + .08, plop(700, .13), -13, .4); p.pose(w('today') + .1, ting(1568, .4), -24)
    for i, t in enumerate(suite_t(w('all', 1) - .06, w('year', 1) + .08, 11)): p.pose(t, tic(1300 + 50 * i), -23, -.5 + i / 10)
    ronfle(p, w('sleeps', 1) - .1, w('Rapper', 2) - .1)
    for t in suite_t(w('sleeps', 1), w('four') + .1, 10): p.pose(t, tic(1900), -25)
    p.pose(w('four') + .1, ting(784, .5), -17); p.lourd(w('four') + .1, -16)
    etiquette(p, w('Rapper', 2) + .42, -14); etiquette(p, w('posts', 1) + .06, -10); p.pose(w('posts', 1) + .1, ting(2093, .5), -23)
    etiquette(p, w('Done') + .06, -8); p.pose(w('Done') + .1, ting(2637, .5), -23); p.pose(w('Done') + .08, eclats(14, .5), -25)
    p.pose(w('wakes') - .02, plop(330, .1), -13); p.pose(w('wakes') + .05, plop(700, .12), -13); etiquette(p, w('wakes') + .08, -11); p.pose(w('wakes') + .34, choc(140, 60, .16, .4), -15)
    for i, t in enumerate(suite_t(w('sleeps', 2) - .04, w('year', 2) - .08, 12)[1:]): p.pose(t, plop(420 * .955 ** i, .1), -20, -.5 + (i % 4) / 3)
    etiquette(p, w('year', 2) + .04, -8); p.lourd(w('year', 2) + .04, -13)
    monte(p, suite_t(w('posts', 2) - .1, w('all', 3) - .06, 12)[1:], -17, 520); etiquette(p, w('all', 3) + .08, -6); p.pose(w('all', 3) + .1, eclats(26, .8), -22); p.pose(w('all', 3) + .1, ting(2093, .6), -21)


def film11(p, w):
    duel(p, w, w('2027') - .06, [w('Three') - .06, w('Three') + .14, w('takes') + .02], w('dropped'), None, w('B', 2) - .06, 2)
    for t, f in ((w('Rapper', 1) + .5, 520), (w('last') - .02, 440), (w('too') - .06, 370)): p.pose(t, plop(f, .13), -14); p.pose(t, papier(.1), -22)
    p.pose(w('By') - .06, papier(.2), -16); p.pose(w('second') - .06, papier(.22), -14); p.pose(w('second') - .02, choc(170, 60, .16, .4), -16)
    for t in (w('already'), w('already') + .14): p.S(t + .06, -15, d=.16, de=700, vers=2600, sommet=.4)
    etiquette(p, w('messed') + .1, -8); p.lourd(w('messed') + .1, -13)
    p.pose(w('2028') - .28, papier(.16), -17); p.S(w('2028') + .12, -15, d=.24, de=500, vers=2800, sommet=.5); p.pose(w('2028') + .34, plop(523, .14), -14)
    p.S(w('Rapper', 2) + .12, -14, d=.45, de=500, vers=3200, sommet=.35); p.pose(w('Rapper', 2) + .42, choc(220, 80, .12, .6), -19)
    etiquette(p, w('Rapper', 2) + .4, -14); etiquette(p, w("doesn't") + .06, -10); p.pose(w("doesn't") + .1, tic(1000), -15); etiquette(p, w('beat') + .08, -12)
    bulle(p, w('has', 1) - .04, -13, True); etiquette(p, w('excuse') + .12, -10); p.lourd(w('excuse') + .12, -15)
    p.pose(w('has', 2) + .02, plop(620, .13), -14); etiquette(p, w('new', 2) + .06, -7); p.pose(w('new', 2) + .08, eclats(24, .7), -22); p.pose(w('new', 2) + .1, ting(2093, .6), -21)


def film13(p, w):
    duel(p, w, w('BandLab') - .06, [w('Three') + .01, w('takes') - .01, w('takes') + .16], w('dropped'), None, w("B's") - .06, 2, w('month') + .32)
    # l'étiquette de prix tombe sur l'icône, A jette tout et change de logiciel
    p.S(w('charging'), -18, d=.26, de=2800, vers=420, sommet=.85); p.coup(w('charging') + .02, -10); p.pose(w('charging') + .05, A.caisse(), -16)
    p.S(w('Rapper', 1) + .2, -17, d=.32, de=500, vers=1900, sommet=.45); p.pose(w('Rapper', 1) + .36, plop(392, .12), -19)
    p.S(w('switches') + .24, -17, d=.42, de=1800, vers=420, sommet=.5); p.S(w('FL') - .04, -18, d=.26, de=500, vers=2800, sommet=.85); etiquette(p, w('FL') + .06, -11); p.pose(w('FL') + .1, ting(2093, .6), -22)
    monte(p, [w('He') - .06 + .07 * i for i in range(3)], -16); p.pose(w('cheap') - .02, tic(1300), -11); p.pose(w('cheap'), plop(587, .12), -13); p.pose(w('cheap') + .1, ting(1568, .4), -20)
    # il rappe pour rien
    p.S(w('It') - .14, -18, d=.5, de=2800, vers=420, sommet=.4); etiquette(p, w('vocals') + .04, -10); p.lourd(w('vocals') + .04, -16); p.pose(w('vocals') + .05, choc(118, 96, .34, .9), -18)
    # B sort son téléphone, paie, se filme
    p.S(w('stays') - .5, -20, d=.28, de=500, vers=2200, sommet=.6); p.pose(w('stays') - .4, plop(440, .13), -15); p.pose(w('stays') + .02, choc(170, 60, .16, .4), -16)
    for i in (0, 1): t = w('Fifteen') + .08 + .18 * i; p.S(t - .02, -22, d=.16, de=700, vers=2400); p.pose(t, papier(.15), -13, [-.35, .35][i]); p.pose(t + .01, choc(190, 70, .1, .4), -16)
    etiquette(p, w('bucks') + .08, -12); p.pose(w('bucks') + .1, A.caisse(), -17); p.pose(w('month') - .08, ting(1000, .12), -17)
    # le mur se retourne, bloc après bloc
    a = w("A's"); p.S(a + .62, -19, d=1.05, de=180, vers=1500, sommet=.7)
    for i, t in enumerate(suite_t(a + .12, a + .98, 17)): p.pose(t, choc(300 + 34 * (i % 5), 120, .07, .8), -19, -.7 + 1.4 * i / 16); p.pose(t + .02, tic(1500 + 90 * (i % 4)), -24, -.7 + 1.4 * i / 16)
    for i in range(5): p.pose(a + .46 + .11 * i, ting([880, 1175, 988, 1319, 1047][i], .16), -25, [-.5, .4, 0, .6, -.3][i])
    bulle(p, w('looking') - .02, -14, True)
    # huit, puis le neuvième
    b, n = w("B's") - .02, w('nine') - .29; monte(p, suite_t(b, n, 8), -17); etiquette(p, w('nine') + .01, -11); p.pose(w('nine') + .03, eclats(24, .7), -25); p.pose(w('nine') + .03, ting(2093, .6), -23)
    p.S(w('Comment') + .4, -20, d=.55, de=2400, vers=420, sommet=.4)
    for i, t in enumerate(suite_t(A.FIN - .66, A.FIN - .16, 9)): p.pose(t, choc(300 + 34 * (i % 5), 120, .06, .8), -25, -.6 + 1.2 * i / 8)


def banque(p, n, t, db, cote=0.):
    """Un bruitage de sa banque du 30/12 (/mnt/project-files/banque-sons) : son moment le plus fort tombe sur t."""
    d = Path('/mnt/project-files/banque-sons'); c = json.loads((d / 'catalogue.json').read_text()); q = next(s for s in (c if isinstance(c, list) else c['sons']) if s['fichier'].startswith(f'{n:02d}-'))
    p.pose(t - q['pic_s'], A.lire(d / 'wav' / q['fichier']) * [np.sqrt(1 - cote), np.sqrt(1 + cote)], db)


def film14(p, w):
    duel(p, w, w('song', 1) - .03, [w('three') - .06, w('three') + .12, w('takes') + .02], w('drops'), w('remix'), w('posts', 2) - .06)
    # la même pochette qui retombe, et le compteur qui reste à 41
    a, sort = w('again', 1), w('and', 1) - .07; p.pose(w('Rapper', 1) + .58, plop(440, .12), -18)
    banque(p, 14, a - .06, -9); p.pose(a, choc(170, 60, .26, .6), -8); p.pose(a + .01, papier(.12), -13); p.compte(a + .06, a + .38, 1300, 1900, 9, -20); p.pose(a + .4, plop(220, .2), -16); p.pose(a + .5, plop(165, .25), -17)
    # la caméra ressort, le grand chiffre bascule de 97 à 41
    p.S(sort + .16, -20, d=.42, de=2400, vers=420, sommet=.4); [p.pose(sort + t, choc(620, 240, .06, .8), -17, c) for t, c in ((.3, -.4), (.42, -.2))]; p.lourd(sort + .42, -17, -.3)
    # les bougies : deux, puis toutes les autres, chacune un peu plus haut ; à « harder » les flammes grandissent d'un coup
    allume = [w('prays') + .02, w('prays') + .13] + [w('harder') + .02 + .052 * i for i in range(10)]
    for i, t in enumerate(allume): c = .6 * (-1) ** i; p.S(t + .2, -25, d=.15, de=900, vers=4200, sommet=.35); p.pose(t + .1, plop(392 * 1.06 ** i, .08), -18, c)
    banque(p, 17, w('harder') + .34, -14); p.air(w('harder') + .3, w('films'), -33, 300, 900)
    # il fond : quelques gouttes, la tête qui coule, les deux yeux qui ressortent
    for i, t in enumerate((6.62, 7.52, 8.38, 9.32, 10.42)): p.pose(t, plop(1180 + 140 * (i % 3), .06), -21, [.3, -.3][i % 2])
    for i in range(5): p.pose(13.34 + .13 * i, plop(330 - 38 * i, .13), -21 - i, .2)
    p.pose(13.98, plop(494, .12), -17, -.2); p.pose(14.12, plop(622, .12), -17, .2)
    p.pose(w('same', 2) - .08, ting(1568, .4), -25)
    for i, t in enumerate([w('posts', 2) + .12, w('tomorrow') + .02] + [w('tomorrow') + .2 + .075 * k for k in range(5)]): p.pose(t, plop(440 * 1.122 ** i, .12), -17, -.5 + i / 6)
    # tout revient au début, pour la boucle
    r = A.FIN - .5; p.S(r + .3, -15, d=.42, de=260, vers=4000, sommet=.85); [p.pose(r + t, choc(620, 240, .06, .8), -18, c) for t, c in ((.16, -.2), (.28, -.4))]


# « Le beat tombe à minuit » (film-12) : la musique joue ce que dit la voix. Elle part quand la mascotte tape sur le bouton, monte sans basse, tombe pile sur « midnight »,
# s'arrête net (« But you're a rapper »), repart avec « yours », se tait une seconde, et tombe à minuit, au temps 37 du film.
MINUIT, STOP12, REPRISE12, SILENCE12 = 37 * BPM, 5.50, 22 * BPM, 15.47
# Version 2 (30/12 au soir) : le bouton éjecte Travis Scott (TAP12), ses ailes couvrent l'écran (PLEIN12), « YOU » se pose (POSE12). « 12v » : la même vidéo sans aucune musique
# avant l'éjection, pour qu'il ajoute lui-même le vrai « goosebumps » avec la bibliothèque d'Instagram ; « 12 » : notre beat partout.
TAP12, PLEIN12, POSE12 = STOP12 + .24, STOP12 + .60, STOP12 + .84
# « 12g » (30/12, 22 h 17) : jusqu'à l'éjection, le remake instrumental de « goosebumps » qu'il a envoyé (130 temps par minute, il tombe à 44,3705 s du fichier), puis notre beat.
REMAKE, TG12, TOMBE_REMAKE, FORCE_REMAKE = '/mnt/project-files/videos-explicatives/musique/originaux/goosebumps-remake-instrumental.mp3', 60 / 130, 44.3705, (6.0, 1.9)


def remake12(w, n):
    """Le début du morceau sur « Goosebumps » (six temps), puis sa dernière mesure avant le drop : l'heure du téléphone saute, la chanson aussi (même accord des deux côtés), et tout tombe sur « midnight »."""
    s, piste, tombe, (avant, fort) = A.lire(REMAKE), np.zeros((n, 2)), w('midnight'), FORCE_REMAKE
    for t0, t1, b, force, sort in ((tombe - 10 * TG12, tombe - 4 * TG12 + .14, 0, avant, .14), (tombe - 4 * TG12, tombe, 12, avant, .001), (tombe, STOP12, 16, fort, 0)):
        i, j = round(t0 * SR), round(t1 * SR); k = round((TOMBE_REMAKE + (b - 16) * TG12) * SR); q = s[k:k + j - i].copy() * force; e, f = 48 if b == 16 else 192, round(sort * SR)
        q[:e] *= np.linspace(0, 1, e)[:, None]; piste[i:j] += q * (np.interp(np.arange(j - i), [j - i - f, j - i], [1, 0])[:, None] if f else 1)          # le drop ne s'efface pas : le frein le prolonge au même point
    d = .38; u = np.arange(int(d * SR)) / (d * SR); pos = (TOMBE_REMAKE + STOP12 - tombe) * SR + d * SR * (u - u ** 2 / 2); a = pos.astype(int); x = (pos - a)[:, None]      # le disque qui freine
    i = round(STOP12 * SR); piste[i:i + len(u)] += (s[a] * (1 - x) + s[a + 1] * x) * fort * ((1 - u) ** .7)[:, None]
    return piste


def boing(d=.42, f=150):
    """Le gros ressort du siège : une note de métal qui tremble et s'éteint."""
    t = np.arange(int(d * SR)) / SR
    g = f * (1 + .9 * np.exp(-t * 16)) * (1 + .16 * np.sin(2 * np.pi * 21 * t) * np.exp(-t * 5)); q = 2 * np.pi * np.cumsum(g) / SR
    s = (np.sin(q) + .45 * np.sin(2.76 * q) * np.exp(-t * 9) + .25 * np.sin(5.4 * q) * np.exp(-t * 16)) * np.exp(-t * 7.5)
    s[:96] *= np.linspace(0, 1, 96); s[-960:] *= np.linspace(1, 0, 960)
    return s / np.abs(s).max()


def musique12(w, vraie=False, remake=False):
    def musique(f, n):
        son, piste = A.lire(f), np.zeros((n, 2))
        tombe = w('midnight'); monte_ = tombe - 8 * BPM                    # le morceau tombe à son temps 352, après huit temps sans basse
        for t0, t1, m, force in ((w('play'), monte_, 320 - (monte_ - w('play')) / BPM, 1.), (monte_, STOP12, 344, 1.), (REPRISE12, SILENCE12, 339, 1.), (MINUIT, A.FIN, 96, 1.))[2 if vraie or remake else 0:]:
            i, j = round(t0 * SR), min(n, round(t1 * SR)); k = round((.092 + m * BPM) * SR); q = son[k:k + j - i].copy() * force
            q[:96] *= np.linspace(0, 1, 96)[:, None]; q[-480:] *= np.linspace(1, 0, 480)[:, None]; piste[i:j] += q
        # le disque qui freine : la même musique, de plus en plus lente, en 0,38 s
        d = .38; u = np.arange(int(d * SR)) / (d * SR); pos = (.092 + (344 + (STOP12 - monte_) / BPM) * BPM) * SR + d * SR * (u - u ** 2 / 2); i0 = pos.astype(int); fr = (pos - i0)[:, None]
        q = (son[i0] * (1 - fr) + son[i0 + 1] * fr) * ((1 - u) ** .7)[:, None]; i = round(STOP12 * SR); piste[i:i + len(q)] += q * (not (vraie or remake))
        if remake: piste += remake12(w, n)
        t = np.arange(n) / SR; piste *= np.interp(t, [MINUIT - .001, MINUIT, MINUIT + .9, MINUIT + 1.5], [1, 1.45, 1.45, 1])[:, None]      # à minuit, un peu plus fort
        basse = A.filtre(piste, 'lowpass', 150, 4)
        return piste - basse, basse
    return musique


def film12(p, w):
    M, FIN = MINUIT, A.FIN; bouton = lambda t, db: (p.pose(t, choc(160, 40, .34, .6), db), p.pose(t, plop(210, .12), db - 5), p.pose(t + .01, tic(1300), db - 6))
    # 1. le bouton ; sur « Goosebumps », la pochette bondit hors du téléphone, les ailes s'ouvrent, puis elle y retourne ; l'heure, l'horloge qui file, le beat qui tombe
    p.S(w('play'), -22, d=.22, de=500, vers=2600, sommet=.9); bouton(w('play'), -8)
    G = w('Goosebumps'); p.S(G + .06, -13, d=.26, de=420, vers=3600, sommet=.7); p.pose(G + .05, choc(120, 45, .2, .7), -13); p.pose(G + .08, papier(.16), -21); p.S(G + .24, -20, d=.2, de=1400, vers=300, sommet=.5)
    p.S(G + .6, -20, d=.2, de=2400, vers=600, sommet=.6); p.pose(G + .68, plop(392, .12), -17)
    for i, t in enumerate((1.10, 1.58, 2.29)): p.S(t, -25, d=.16, de=700, vers=2600); p.pose(t, plop([523, 659, 784][i], .14), -14, [-.3, 0, .3][i]); p.pose(t + .39, choc(240, 110, .08, .5), -19, [-.3, 0, .3][i])
    a, b = w('tonight') - .04, w('midnight'); u = np.linspace(0, 1, 4000); e = np.round(44 * u * u * (3 - 2 * u))
    for k in range(1, 45): t = a + (b - a) * u[np.argmax(e >= k)]; p.pose(t, tic(1500 + 26 * k), -27 + 3 * k / 44, .3 * np.sin(k))
    p.pose(w('drops') + .02, plop(880, .1), -19); p.S(b, -21, d=1.7, de=260, vers=4200, sommet=.97)
    p.pose(b, choc(110, 33, .5, .5), -9); p.pose(b + .02, eclats(12, .4), -24); [p.pose(b + .02 + .03 * i, plop(300 + 90 * i, .08), -21, [-.8, .8][i % 2]) for i in range(4)]
    # 2. « But you're a rapper » : le disque s'arrête, plus rien ; le bouton, le ressort, il part vers nous, ses ailes passent, « YOU » tombe à sa place, son chapeau dessus
    p.pose(STOP12, H.disque(.2), -10); p.pose(STOP12 + .01, tic(2400), -15); p.pose(STOP12 + .08, plop(880, .07), -21)
    bouton(TAP12, -7); p.lourd(TAP12 + .01, -13); p.pose(TAP12 + .03, boing(.5, 140), -13, .25); p.pose(TAP12 + .03, eclats(14, .3), -23)
    p.S(PLEIN12 - .02, -9, d=.46, de=260, vers=4600, sommet=.76); p.pose(PLEIN12 - .06, choc(75, 30, .34, .8), -9); [p.pose(PLEIN12 - .08 + .06 * i, papier(.12), -19 - i, [-.6, .5, -.2][i]) for i in range(3)]
    etiquette(p, w('rapper') + .14, -13); p.S(POSE12 - .02, -20, d=.2, de=2600, vers=500, sommet=.9); p.pose(POSE12, choc(130, 38, .34, .5), -11, .2); p.pose(POSE12 + .02, boing(.34, 210), -19, .25); p.pose(POSE12 + .02, eclats(16, .4), -23); p.pose(POSE12 + .24, plop(740, .1), -15, .25)
    # la vraie horloge : une seconde, un tic
    for k in range(11, 0, -1): t = M - k; p.pose(t, choc(1150 if k % 2 else 850, 480, .05, .9), -19 if STOP12 < t < REPRISE12 or t > SILENCE12 - .1 else -25, .15)
    # 3. sa chanson à lui, puis la tienne
    p.pose(w('why') + .04, plop(392, .14), -17); p.pose(w('2027'), choc(190, 70, .16, .5), -16); p.pose(w('2027') + .24, plop(587, .12), -18)
    # la pochette prend la place de « YOU », puis le même bouton l'éjecte
    k1, k2 = w('somebody') - .06, w('song', 1) - .03
    p.S(k1 + .14, -17, d=.28, de=500, vers=2800, sommet=.6); p.pose(k1 + .26, choc(150, 50, .22, .5), -13, .25); etiquette(p, w("else's") + .08, -8)
    bouton(k2 - .03, -9); p.pose(k2, boing(.4, 170), -14, .25); p.S(k2 + .16, -13, d=.36, de=380, vers=4200, sommet=.5); p.pose(k2 + .34, plop(620, .1), -20, .25)
    bouton(w('yours'), -7); etiquette(p, w('yours') + .12, -12); p.S(w('yours') + .3, -15, d=.46, de=350, vers=3200, sommet=.6)
    # 4. trois prises jetées dans le téléphone, Stalak, les lèvres, les coupes
    for i, t in enumerate((.02, .24, .46)): p.S(w('three') + t + .1, -21, d=.22, de=600, vers=2600)
    prises(p, [w('three') + t for t in (.28, .5, .72)])
    for i in range(3): p.S(w('dropped') + .34 + .05 * i, -24, d=.22, de=600, vers=2600)
    p.pose(w('stalak') + .04, choc(150, 44, .3, .3), -10); p.pose(w('stalak') + .1, ting(2093, .6), -23)
    cale(p, w('sync'), w('lips')); etiquette(p, w('lips') + .1, -14); coupes(p, w('cut') + .02, w('beat', 2) + .02, 4); etiquette(p, w('beat', 2) + .08, -12)
    # 5. le téléphone se recouche, la boule descend, tout monte, puis plus rien
    p.S(w('so') + .24, -17, d=.42, de=2600, vers=400, sommet=.5); p.pose(w('so') + .46, choc(150, 55, .16, .4), -16)
    p.pose(w('ball') - .1, ting(1568, .5), -22); p.S(SILENCE12 - .01, -17, d=1.1, de=280, vers=4600, sommet=.985)
    p.S(M - .01, -21, d=.62, de=240, vers=5200, sommet=.985)
    # 6. minuit
    bouton(M, -7); p.lourd(M, -4); p.pose(M, G12.explose(1.2), -10); p.pose(M + .01, B.glace(), -15, .3); p.pose(M + .03, eclats(34, .9), -21); p.pose(M + .1, A.foule(2.3, 60), -27)
    for i, d in enumerate((.22, .44, .67, .89, 1.33, 1.78, 2.22)): c = .7 * (-1) ** i; p.pose(M + d, choc(130, 45, .3, .5), -20 - i, c); p.pose(M + d + .08, G12.cliquetis(14, .35, 2200, 5200), -31 - i, c)
    p.S(M + BPM + .1, -17, d=.42, de=350, vers=3200, sommet=.6); etiquette(p, w('too') + .12, -9); p.pose(w('too') + .16, ting(2637, .5), -22)
    # 7. la fin, puis tout revient à la première image
    p.S(w('Comment'), -19, d=.4, de=2600, vers=500, sommet=.4); bulle(p, w('Comment') - .04, -15)
    for i in range(7): p.pose(w('SNIPPET') + .055 * i, tic(1700 + 70 * (i % 3)), -19)
    p.S(w('SNIPPET') + .22, -23, d=.3, de=400, vers=2000); p.pose(w('SNIPPET') + .38, choc(170, 60, .14, .5), -20)
    p.pose(w('website') + .05, plop(700, .1), -14); p.pose(w('website') + .1, ting(2637, .5), -24)
    p.S(FIN - .3, -11, d=.4, de=4200, vers=280, sommet=.55); p.pose(FIN - .34, choc(75, 30, .24, .8), -12); [p.pose(FIN - .36 + .06 * i, papier(.1), -21, [-.5, .4][i]) for i in range(2)]; p.pose(FIN - .075, choc(150, 48, .07, .5), -11, .2)


# film : (temps du film, durée de la voix, temps où part le refrain)
DUELS = {'4': (42, 17.97, 12, film4), '5': (40, 17.10, 12, film5), '6': (41, 17.68, 12, film6), '7': (42, 17.97, 8, film7), '8': (40, 17.26, 12, film8), '9': (43, 18.55, 12, film9),
         '10': (42, 17.97, 10, film10), '11': (41, 17.80, 19, film11), '13': (41, 17.68, 16, film13), '14': (41, 17.77, 13, film14)}


def main(n, voix, morceau, sortie):
    vraie, remake, n = n == '12v', n == '12g', n.rstrip('vg')
    mots = json.loads((ICI / f'mots-{n}.json').read_text())
    A.TEMPS = BPM
    if n == '1':
        A.BATTEMENTS, A.T_PAUSE, A.PAUSE, A.CLAC, A.BEAT = 112, 32.42, 3 * BPM, 81 * BPM, 84 * BPM
        A.MORCEAUX, A.SANS_BASSE, dessine = [(0, 32), (56, 56), (84, 96)], [(12.5, 15), (36, 45.9), (59, 64.3)], film1
    elif n == '3':
        A.BATTEMENTS, A.T_PAUSE, A.PAUSE, A.CLAC, A.BEAT = 90, 38.78, 90 * BPM - 38.78, 87 * BPM, 87.2 * BPM
        A.MORCEAUX, A.SANS_BASSE, dessine = [(0, 64), (56, 96)], [], film3   # le refrain part sur « So you put your song on stalak »
    elif n == '12':
        A.BATTEMENTS, A.T_PAUSE, A.PAUSE, A.CLAC, A.BEAT = 44, 15.44, 1.02, 15.47, MINUIT      # la voix se tait une seconde avant minuit ; mots-12.json compte déjà ce silence
        dessine = film12
    elif n in DUELS:
        A.BATTEMENTS, A.T_PAUSE, refrain, dessine = DUELS[n]
        A.PAUSE, A.CLAC, A.BEAT = A.BATTEMENTS * BPM - A.T_PAUSE, A.T_PAUSE - .2, A.T_PAUSE - .05
        A.MORCEAUX, A.SANS_BASSE = [(0, 64 + -refrain % 4), (refrain, 96)], []          # le refrain part toujours au début d'une mesure
    else:
        A.BATTEMENTS, A.T_PAUSE, A.PAUSE, A.CLAC, A.BEAT = 45, 18.83, 45 * BPM - 18.83, 41.9 * BPM, 42.25 * BPM
        A.MORCEAUX, A.SANS_BASSE, dessine = [(0, 64), (12, 96)], [], film2      # le refrain part avec le rappeur B
    A.BPM, A.DEBUT = 135., .092
    A.FIN = A.BATTEMENTS * BPM
    decale = lambda v: v + A.PAUSE if v > A.T_PAUSE and n != '12' else v
    propre = lambda s: ''.join(c for c in s if c not in '“”.,?!:').lower()

    def w(mot, k=1):
        return [decale(a) for m, a, _ in mots if propre(m) == mot.lower()][k - 1]

    def bruitages(nb):
        p = Piste(nb)
        dessine(p, w)
        return p.son[:nb]
    if remake: A.MUSIQUE, A.MUSIQUE_EN_GRAND = A.MUSIQUE * 1.404, A.MUSIQUE_EN_GRAND * 1.404          # le remake est plus présent que notre beat au début : sans ceci, toute la suite baisserait de 3 dB
    A.musique, A.bruitages = musique12(w, vraie, remake) if n == '12' else B.musique_a, bruitages          # le morceau seul, sans les silences des autres films
    A.main(voix, morceau, sortie)


main(*sys.argv[1:5])
