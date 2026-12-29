"""Le son du reel « R.I.P. BandLab », version 2 : l'enquête en trois indices.

    python3 promo/questions-rap/son-s.py <voix-entiere.mp3> <emotions-che-type-beat.mp3> <dossier de sortie>

Une cloche au début et à la fin ; chaque indice tombe avec un grand coup ; on tape dans le cercueil ; silence avant « YOU ».
"""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from son_bandlab import *

F = Film('s', 860, 74, 44,
         [(0, 8), (4, 32), (8, 96), (14, 32), (22, 8), (28, 96), (36, 32), (44, 96), (52, 8), (56, 88), (60, 32), (64, 8), (70, 96), (72, 6)],
         [(4.4, 5), (12.6, 13.3), (23.6, 24.4), (43.3, 44), (57, 58), (68.2, 70)], 2, pause=(7, 'beat…'), couverts=[17.28, 4.27, 9.52, 10.01, 17.43, 17.79, 21.55])
w, PLANS, TEMPS, FIN = F.w, F.PLANS, F.TEMPS, F.FIN


def bruitages(p):
    pose, S, coup, lourd = p.pose, p.S, p.coup, p.lourd

    def indice(t, n):
        S(t - .3, -22, d=.24, de=400, vers=2600)
        lourd(t - .03, -11)
        for i in range(3):
            pose(t + .06 * i, plop(392 * 1.122 ** (n - 1) * [1, 1.5, 2][i], .13), -25, .3 * (i - 1))

    def toc(t, db=-13):                                    # on tape dans le couvercle
        pose(t, choc(260, 120, .12, .8), db)
        pose(t + .005, plop(180, .1), db - 4)

    # 1. Le glas, un mot, un coup.
    pose(0, ting(523, 1.6), -20)
    lourd(w(1, 0) + .02, -11)
    lourd(w(1, 1), -8)
    # 2. Le cercueil bouge ; ce n'est pas BandLab.
    toc(PLANS[1] + .02, -15)
    S(w(2, 1) - .05, -23, d=.2, de=400, vers=2200)
    S(w(2, 2) - .05, -23, d=.2, de=400, vers=2200)
    coup(w(2, 3), -10, -.2)
    coup(w(2, 4), -13, .2)
    for i in range(3):
        pose(w(2, 5) + .16 * i, plop(330 * 1.26 ** i, .14), -23, .4 * (i - 1))
    # 3. Trois indices ; ta poche.
    S(PLANS[2] - .04, -23, d=.2, de=500, vers=2600)
    coup(PLANS[2] + .04, -12)
    coup(w(3, 1), -12)
    for i in range(3):
        pose(w(3, 2) + .07 * i, plop(440 * 1.2 ** i, .12), -24, .4 * (i - 1))
    lourd(w(3, 7), -6)
    # 4. Un : vivant, puis les factures.
    indice(w(4, 1), 1)
    S(w(4, 2) - .05, -24, d=.18, de=300, vers=1600)
    lourd(w(4, 3), -7)
    pose(w(4, 3), froisse(.25, 60), -17, .3)
    for i in range(9):
        pose(w(4, 4) - .01 + .13 * i, papier(.1), -20, .5 * (-1) ** i)
    coup(w(4, 8), -11)
    pose(w(4, 8) + .03, ting(2093, .6), -24, .2)
    # 5. Deux : chut ; on tape.
    indice(w(5, 1), 2)
    p.air(w(5, 2), w(5, 3), -28, 160, 500)
    toc(w(5, 3) + .05, -17)
    for i, d in enumerate((-.02, .24, .5)):
        toc(w(5, 4) + d, -11 - i)
    # 6. Le couvercle ; cent douze.
    S(PLANS[5], -22, d=.2, de=300, vers=2400)
    lourd(w(6, 1), -7)
    a, b = w(6, 2) - .05, w(6, 5) + .1
    for i in range(18):
        pose(a + (b - a) * i / 18, plop(392 * 2 ** (i / 14), .1), -27, .5 * (-1) ** i)
    coup(b, -10)
    for i in range(4):
        pose(w(6, 6) - .03 + .13 * i, plop(300 * 1.19 ** i, .14), -22, .5 * (-1) ** i)
    coup(w(6, 10), -13, -.2)
    coup(w(6, 11), -9, .2)
    # 7. On en sauve un ; trois prises, le clap, le montage ; il est vivant.
    p.air(PLANS[6], w(7, 1), -27, 300, 2400)
    coup(w(7, 1), -13)
    pose(w(7, 2), eclats(9, .3, f=[1568, 2093, 3136]), -21)
    lourd(w(7, 2) + .02, -10)
    p.prises([w(7, 3) + .16, w(7, 3) + .44, w(7, 3) + .72], F.CLAC, F.TM, w(7, 6) - .03, versions=(2, 4))
    S(w(7, 14) - .05, -22, d=.2, de=400, vers=2600)
    lourd(w(7, 15), -7)
    pose(w(7, 15) + .02, eclats(9, .5, f=[2093, 2637, 3136, 4186]), -22)
    # 8. Qui a tué les autres ? Il ne le sait pas.
    coup(w(8, 2), -12, -.2)
    lourd(w(8, 4), -8)
    S(w(8, 5) - .04, -23, d=.2, de=500, vers=2400)
    coup(w(8, 8), -10)
    S(w(8, 9) - .05, -24, d=.2, de=300, vers=1400)
    lourd(w(8, 10), -11)
    pose(w(8, 13), plop(220, .2), -17)
    indice(w(8, 15), 3)
    # 9. Ton téléphone.
    S(PLANS[8], -23, d=.2, de=400, vers=2400)
    lourd(w(9, 2), -9)
    a = w(9, 2)
    for i in range(14):
        pose(a + .09 * i, tic(1300 + 40 * i), -28)
    coup(w(9, 4), -11)
    # 10. Toi. Un autre cercueil glisse jusqu'à nous ; le glas.
    coup(w(10, 1), -17)
    lourd(w(10, 3), -4)
    pose(w(10, 3), choc(110, 30, .5, .8), -12)
    pose(w(10, 4) - .06, froisse(.5, 30), -21, .4)
    toc(w(10, 4) + .5, -15)
    pose(FIN - .02, ting(523, .3), -30)


F.lance(bruitages, sys.argv[1:4] if __name__ == '__main__' else None)
