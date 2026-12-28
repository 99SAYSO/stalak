"""Le son du reel « The $0 setup to blow up in 2027 », version 2.

    python3 promo/questions-rap/son-o.py <voix-entiere.mp3> <sous-l-eau.mp3> <dossier de sortie>

La musique se coupe juste avant chaque réponse (le téléphone qui tombe, le nom, la ligne cachée), et repart avec elle : l'oreille attend la suite.
Les huit derniers temps, sans basse, ramènent au premier : la vidéo tourne en boucle.
"""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from son_bandlab import *

F = Film('o', 1247, 108, 78,
         [(0, 32), (15, 88), (23, 96), (34, 32), (41, 88), (51, 32), (58, 96), (64, 88), (70, 32), (78, 96), (82, 88), (96, 96), (102, 88)],
         [(7.4, 8), (31, 34), (45, 46), (56.8, 58), (70.7, 72), (77.6, 78), (94.2, 96), (101.4, 102)], 80, pause=(9, 'beat.'))
w, PLANS, TEMPS, FIN = F.w, F.PLANS, F.TEMPS, F.FIN


def bruitages(p):
    pose, S, coup, lourd = p.pose, p.S, p.coup, p.lourd

    def ligne(t, db=-15):                                  # une ligne du ticket : le papier, puis la caisse
        pose(t - .05, papier(.16), db - 5)
        pose(t, caisse(), db, .1)
        pose(t, choc(150, 46, .26, .4), db + 2)

    def faux(t, db=-11):                                   # la croix rouge
        pose(t, choc(210, 60, .22, .8), db)
        pose(t + .02, plop(196, .2), db - 5)

    def suspens(a, b, db=-27):                             # la question reste ouverte : un tic qui accélère
        p.compte(a, b, 900, 2200, max(4, int((b - a) * 11)), db)
    # 1. La question ; elle claque la touche, le tiroir s'ouvre.
    pose(0, choc(140, 42, .34, .2), -12)
    t0 = w(1, 1) + .12
    pose(t0, choc(170, 60, .2, .8), -10, .2)
    pose(t0 + .03, caisse(), -16, .3)
    coup(w(1, 3), -13)
    coup(w(1, 6), -12)
    # 2. Une chose va te coûter : le ticket se déroule, la ligne cachée vire au rouge.
    coup(PLANS[1] + .06, -9)
    S(w(2, 2) - .06, -23, d=.2, de=500, vers=2600)
    for i in range(8):
        pose(w(2, 2) - .04 + .055 * i, tic(1300 + 60 * i), -24)
    coup(w(2, 2), -11, -.2)
    coup(w(2, 3), -11, .2)
    tC = w(2, 9)
    pose(tC, choc(300, 110, .3, .6), -10)
    for i in range(3):
        pose(tC + .02 + .17 * i, plop(233, .13), -17, .3 * (-1) ** i)
    # 3. Le gamin ; trois croix ; les deux milliards.
    S(PLANS[2] - .02, -21, d=.22, de=400, vers=2400)
    lourd(PLANS[2] + .1, -9)
    for i in range(3):
        a = w(3, 4 + 2 * i) - .05
        S(a, -24, d=.16, de=700, vers=3000)
        faux(w(3, 5 + 2 * i) + .06, -11 + i)
    a, tB = w(3, 10) - .05, w(3, 15)
    S(a, -23, d=.2, de=500, vers=2600)
    p.compte(a, tB, 1400, 3400, 24, -29)
    coup(w(3, 14), -11)
    lourd(tB, -5)
    pose(tB, caisse(), -14)
    for i in range(14):
        pose(tB + .06 + .075 * i, ting(2093 * [1, 1.26, 1.5, 2][i * 3 % 4], .3), -28, .7 * np.sin(i * 2.1))
    # 4. Sur quoi ? Le silence, l'ombre, puis le téléphone écrase le comptoir.
    S(PLANS[3], -24, d=.2, de=500, vers=2400)
    tT = w(4, 6)
    suspens(w(4, 0) + .1, tT - .3)
    pose(tT - .3, glisse(1500, 320, .28), -24)
    lourd(tT, -4)
    pose(tT, choc(110, 30, .5, .8), -9)
    pose(tT + .02, B.glace(), -11, .2)
    pose(tT + .1, froisse(.6, 130), -17)
    # 5. La pastille saute : c'est lui. Il chante dans le téléphone.
    tN = w(5, 1)
    pose(tN - .06, plop(784, .16), -13)
    coup(tN, -8, -.2)
    coup(w(5, 2), -9, .2)
    pose(tN + .05, eclats(8, .4, f=[2093, 2637, 3136, 4186]), -23, .3)
    S(w(5, 3) - .06, -23, d=.2, de=500, vers=2600)
    ligne(w(5, 3) + .06, -18)
    for i in range(6):
        pose(w(5, 3) + .16 * i, plop(587 * [1, 1.26, 1.5, 1.26, 1.68, 2][i], .12), -26, .6 * (-1) ** i)
    # 6. L'appli hors de prix ; non ; GarageBand.
    S(PLANS[5], -23, d=.2, de=500, vers=2400)
    coup(PLANS[5] + .1, -12)
    for i in range(7):
        pose(w(6, 2) + .16 * i, ting(1760 * [1, 1.26, 1.5][i % 3], .25), -27, .6 * np.sin(i * 2))
    tN = w(6, 8)
    faux(tN, -7)
    lourd(tN, -8)
    S(w(6, 9) - .06, -23, d=.2, de=400, vers=2600)
    for i in range(6):
        pose(w(6, 9) + i / 8, plop(392 * [1, 1.125, 1.25, 1.5, 1.68, 2][i], .13), -20, .4 * (-1) ** i)
    ligne(w(6, 10), -13)
    # 7. Puddle n'y croit pas : les PROS écrasent le téléphone. Puis Kendrick.
    S(PLANS[6], -23, d=.2, de=500, vers=2400)
    coup(PLANS[6] + .06, -13)
    coup(w(7, 3), -12)
    tP = w(7, 9)
    pose(tP - .2, glisse(1200, 300, .19), -26, .3)
    lourd(tP, -5, .3)
    pose(tP + .02, froisse(.3, 90), -17, .3)
    S(w(7, 10) - .06, -21, d=.22, de=400, vers=2600)
    coup(w(7, 10), -13)
    tK = w(7, 13)
    lourd(tK, -4)
    pose(tK + .03, eclats(10, .5, f=[1568, 2093, 2637, 3136]), -21)
    S(w(7, 14) - .05, -22, d=.2, de=500, vers=2800)
    coup(w(7, 17), -11, -.2)
    coup(w(7, 19), -7, .2)
    # 8. Et toi ? Zéro vue : le disque s'arrête.
    S(PLANS[7], -23, d=.2, de=500, vers=2400)
    coup(PLANS[7] + .05, -15, -.2)
    coup(w(8, 2), -13)
    lourd(w(8, 6), -6)
    S(w(8, 7) - .06, -23, d=.2, de=400, vers=2200)
    ligne(w(8, 7) + .04, -18)
    coup(w(8, 11), -11)
    pose(w(8, 12), glisse(620, 150, .45), -17)
    pose(w(8, 12), plop(165, .3), -14)
    # 9. Trois prises, le clap, le montage.
    p.prises([PLANS[8], w(9, 1) - .02, w(9, 2) + .02], F.CLAC, TEMPS, w(9, 4) - .05)
    # 10. Trois zéros, puis la ligne cachée tremble.
    S(PLANS[9], -23, d=.2, de=500, vers=2400)
    for i in range(3):
        ligne(w(10, 1 + 2 * i) - .3, -14 + i)
        pose(w(10, 1 + 2 * i), choc(170, 60, .2, .8), -13, .2)
    a, b = w(10, 6) - .06, PLANS[10]
    S(a, -22, d=.25, de=300, vers=1400)
    suspens(a + .1, b, -25)
    p.air(a, b, -27, 200, 900)
    for i, k in enumerate((8, 9, 10)):
        coup(w(10, k), -13 + i, .2 * (i - 1))
    # 11. Le cache s'arrache ; POST ; le cœur bat.
    tR = w(11, 0) + .04
    pose(tR - .02, froisse(.35, 160), -12)
    lourd(tR, -6)
    lourd(w(11, 1), -6)
    S(w(11, 2) - .06, -24, d=.2, de=400, vers=2000)
    for i in range(4):
        t = w(11, 2) + .1 + .42 * i
        pose(t, choc(95, 40, .16, .2), -13)
        pose(t + .13, choc(80, 36, .14, .2), -16)
    coup(w(11, 5), -14, -.2)
    coup(w(11, 6), -13, .2)
    # 12. Payé ; à toi : il appuie ; on recommence.
    S(PLANS[11], -23, d=.2, de=500, vers=2600)
    coup(w(12, 0) + .03, -12, -.2)
    coup(w(12, 1), -12, .2)
    ligne(w(12, 2), -14)
    S(w(12, 4) - .05, -23, d=.18, de=600, vers=2800)
    lourd(w(12, 5), -9)
    for i in range(5):
        pose(w(12, 5) + .04 + .06 * i, plop(523 * [1, 1.26, 1.5, 2, 2.52][i], .12), -20)
    S(w(12, 6) - .05, -24, d=.18, de=500, vers=2400)
    for i in range(3):
        pose(FIN - .5 + .13 * i, choc(150 + 14 * i, 48, .24, .3), -15 + i)
    pose(FIN - .39, choc(130, 60, .16, .7), -14, .3)


F.lance(bruitages, sys.argv[1:4] if __name__ == '__main__' else None)
