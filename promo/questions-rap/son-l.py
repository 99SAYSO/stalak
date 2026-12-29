"""Le son du reel BandLab n° 4, « R.I.P. BandLab ».

    python3 promo/questions-rap/son-l.py <voix-entiere.mp3> <sous-l-eau.mp3> <dossier de sortie>

Une cloche au début et à la fin, comme à un enterrement. La musique se tait quand le couvercle bouge et avant « CLEAR! », s'ouvre en grand au clap,
porte la fête, et se coupe pour la main qui sort de terre. Les huit derniers temps, sans basse, ramènent au premier : la vidéo tourne en boucle.
"""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from son_bandlab import *

F = Film('l', 1002, 87, 44,
         [(0, 32), (9, 32), (15, 88), (22, 32), (30, 88), (38, 88), (44, 96), (53, 88), (60, 96), (67, 32), (74, 88), (79, 88)],
         [(19.4, 19.7), (22.6, 25.2), (38.2, 39), (43.6, 44), (50.9, 51.4), (66.6, 69.2), (78.4, 79)], 48, pause=(7, 'beat…'))
w, PLANS, TEMPS, FIN = F.w, F.PLANS, F.TEMPS, F.FIN


def cloche(f=196, d=1.6):
    return H.metal([(f, 1, 2.2), (f * 2.01, .6, 3), (f * 2.97, .4, 4), (f * 4.1, .22, 6)], d)


def bruitages(p):
    pose, S, coup, lourd = p.pose, p.S, p.coup, p.lourd

    def saut(t, i, db=-20):                                # un son qui danse
        pose(t, plop(392 * [1, 1.26, 1.5, 2][i % 4], .12), db, .5 * (-1) ** i)
    # 1. La cloche.
    pose(0, cloche(), -13)
    pose(0, choc(140, 42, .34, .2), -13)
    coup(w(1, 1), -11)
    # 2. Le livre ; la pierre tombe.
    pose(PLANS[1], papier(.16), -21)
    S(w(2, 4) - .05, -24, d=.2, de=500, vers=2400)
    lourd(w(2, 4) + .16, -6)
    pose(w(2, 4) + .18, froisse(.4, 80), -20)
    # 3. Lil Puddle pleure au micro.
    S(PLANS[2], -24, d=.24, de=400, vers=2200)
    coup(w(3, 1), -12, -.2)
    coup(w(3, 7), -13)
    for i in range(5):
        pose(PLANS[2] + .25 + .36 * i, plop(880 - 60 * (i % 3), .1), -25, .5 * (-1) ** i)
    # 4. Sur quoi, maintenant ? La calculatrice.
    S(PLANS[3], -23, d=.22, de=500, vers=2600)
    coup(w(4, 5), -13)
    coup(w(4, 7), -8)
    S(w(4, 8) - .06, -23, d=.2, de=500, vers=2600)
    for i in range(7):
        pose(w(4, 8) + .02 + .15 * i, ting([1318, 988, 1318, 1568, 1318, 988, 1976][i], .1), -22, .3)
        pose(w(4, 8) + .02 + .15 * i, tic(2600), -20, .3)
    coup(w(4, 9), -10)
    # 5. Ça bouge dans le cercueil ; il s'ouvre ; c'est pas BandLab.
    for i in range(6):
        pose(PLANS[4] + .05 + .17 * i, choc(200, 90, .1, .7), -15 + (i % 2) * 2)
    coup(w(5, 2), -13)
    pose(w(5, 4) - .1, glisse(180, 420, .4), -20)
    lourd(w(5, 4) + .1, -8)
    for i in range(6):
        pose(w(5, 4) + .08 + .07 * i, ting(1047 * [1, 1.26, 1.5, 2, 2.52, 3][i], .5), -25, .4 * np.sin(i))
    S(w(5, 5) - .05, -24, d=.2, de=500, vers=2400)
    coup(w(5, 7), -11, -.2)
    coup(w(5, 8), -10, .2)
    # 6. Ses sons dorment ; cent douze.
    S(PLANS[5], -24, d=.24, de=300, vers=1400)
    coup(w(6, 2), -11)
    for i in range(3):
        pose(PLANS[5] + .3 + .7 * i, glisse(210, 130, .4), -26, .3)
    p.compte(w(6, 3) - .05, w(6, 6) + .25, 1300, 3000, 26, -29)
    coup(w(6, 6) + .25, -9)
    coup(w(6, 8), -8)
    # 7. CLEAR! ; trois prises ; le clap ; il est vivant.
    pose(PLANS[6] - .3, glisse(300, 1700, .45), -21)
    lourd(PLANS[6] + .2, -5)
    pose(PLANS[6] + .2, choc(900, 120, .16, 1.0), -13)
    p.prises([w(7, 1) - .06, w(7, 1) + .18, w(7, 2) + .18], F.CLAC, TEMPS, w(7, 3) + .02)
    S(w(7, 11) - .06, -24, d=.2, de=400, vers=1800)
    lourd(w(7, 12), -7)
    pose(w(7, 12) + .02, eclats(10, .5, f=[2093, 2637, 3136, 4186]), -21, .2)
    # 8. Un autre se lève, puis un autre.
    S(PLANS[7], -23, d=.24, de=500, vers=2600)
    coup(w(8, 1) + .1, -12)
    for i in range(3):
        saut(PLANS[7] + .4 + TEMPS * i, i)
    pose(w(8, 5) - .28, glisse(300, 1000, .34), -23)
    coup(w(8, 5) + .1, -10, .3)
    S(w(8, 6) - .05, -23, d=.2, de=500, vers=2600)
    coup(w(8, 7), -9)
    pose(w(8, 7) + .03, eclats(8, .4, f=[2093, 2637, 3136, 4186]), -24, .3)
    # 9. Mamie danse.
    S(PLANS[8], -23, d=.24, de=500, vers=2600)
    coup(w(9, 1), -11)
    S(w(9, 2) + .15, -24, d=.4, de=300, vers=1800)
    coup(w(9, 3), -11, -.2)
    coup(w(9, 4), -11, .2)
    lourd(w(9, 5), -7)
    # 10. La main sort de terre, la facture.
    S(PLANS[9], -25, d=.24, de=300, vers=1400)
    for i in range(5):
        pose(w(10, 2) + .1 * i, choc(120, 60, .08, .8), -19 + i)
    coup(w(10, 2), -12)
    lourd(w(10, 4), -5)
    pose(w(10, 4) + .02, froisse(.5, 90), -16)
    pose(w(10, 8) - .1, papier(.2), -17, .2)
    pose(w(10, 8) + .1, caisse(), -15, .2)
    # 11. Le dernier son se rendort.
    pose(PLANS[10], B.vent(2.3, 200, 500) * .5, -30)
    for i in (5, 6, 7):
        coup(w(11, i), -15)
    pose(w(11, 5) + .1, glisse(260, 120, .6), -25)
    # 12. Un autre cercueil ; la cloche ; la phrase revient.
    S(PLANS[11], -24, d=.22, de=400, vers=2000)
    for i in range(4):
        pose(PLANS[11] + .15 + .26 * i, G.pas(.12), -18, .8 - .22 * i)
    coup(w(12, 2), -12)
    lourd(PLANS[11] + 1.2, -12)
    pose(w(12, 4), papier(.16), -21)
    for i in range(2):
        pose(FIN - .42 + .16 * i, choc(150 + 14 * i, 48, .24, .3), -14 + i)


F.lance(bruitages, sys.argv[1:4] if __name__ == '__main__' else None)
