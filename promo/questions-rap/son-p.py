"""Le son du reel « The $0 setup to blow up in 2027 », version 3.

    python3 promo/questions-rap/son-p.py <voix-entiere.mp3> <le-rebond.mp3> <dossier de sortie>

La musique se coupe juste avant chaque réponse (le téléphone qui tombe, le nom, la ligne cachée), et repart avec elle : l'oreille attend la suite.
Les six derniers temps, sans basse, ramènent au premier : la vidéo tourne en boucle.
"""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from son_bandlab import *

F = Film('p', 1062, 92, 68,
         [(0, 32), (15, 88), (22, 96), (28, 32), (32, 88), (39, 32), (46, 96), (52, 88), (57, 32), (68, 96), (72, 88), (79, 96), (86, 88)],
         [(3.7, 4.3), (13.9, 14.6), (27, 28), (31.4, 31.9), (45, 46), (53.4, 54.5), (67.6, 68), (76.4, 77.7), (85.4, 86)], 70, pause=(9, 'beat.'), couverts=[3.88, 9.26, 18.5, 30.04])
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
    def etape(t, n):                                       # « STEP 2 » : le chiffre tombe, un ton plus haut à chaque fois
        S(t - .3, -22, d=.24, de=400, vers=2600)
        lourd(t - .03, -11)
        for i in range(3):
            pose(t + .06 * i, plop(392 * 1.122 ** (n - 1) * [1, 1.5, 2][i], .13), -25, .3 * (i - 1))
    # 1. Un mot, un coup ; elle claque la touche ; la caisse gonfle puis explose sur « UP ».
    T1 = [.12, w(1, 1) + .1, w(1, 2), w(1, 3), w(1, 4), w(1, 5), w(1, 6), w(1, 7) + .06]
    pose(0, choc(140, 42, .34, .2), -12)
    for i, t in enumerate(T1):
        if i not in (1, 5):
            coup(t, (-13, 0, -11, -15, -9, 0, -15, -8)[i], .25 * (-1) ** i)
    pose(T1[1], choc(170, 60, .2, .8), -9, .2)
    pose(T1[1] + .03, caisse(), -15, .3)
    p.compte(T1[4] - .05, T1[5] - .02, 700, 2600, 9, -24)
    lourd(T1[5], -4)
    pose(T1[5], choc(110, 30, .5, .8), -10)
    pose(T1[5] + .02, caisse(), -15, .2)
    for i in range(12):
        pose(T1[5] + .06 + .07 * i, ting(2093 * [1, 1.26, 1.5, 2][i * 3 % 4], .3), -27, .7 * np.sin(i * 2.1))
    # 2. Quatre étapes ; le ticket se déroule, la ligne cachée vire au rouge.
    coup(w(2, 0) + .02, -8, -.2)
    coup(w(2, 1), -9, .2)
    S(w(2, 2) - .06, -23, d=.2, de=500, vers=2600)
    for i in range(8):
        pose(w(2, 2) - .04 + .055 * i, tic(1300 + 60 * i), -24)
    coup(w(2, 5), -12, -.2)
    coup(w(2, 6), -11, .2)
    tC = w(2, 8)
    pose(tC, choc(300, 110, .3, .6), -10)
    for i in range(3):
        pose(tC + .02 + .17 * i, plop(233, .13), -17, .3 * (-1) ** i)
    # 3. Étape 1 : trois croix ; les deux milliards.
    etape(w(3, 1), 1)
    for i in range(3):
        a = w(3, 2 + 2 * i) - .05
        S(a, -24, d=.16, de=700, vers=3000)
        faux(w(3, 3 + 2 * i) + .06, -11 + i)
    a, tB = w(3, 8) - .05, w(3, 12)
    S(a, -23, d=.2, de=500, vers=2600)
    p.compte(a, tB, 1400, 3400, 14, -29)
    coup(w(3, 11), -11)
    lourd(tB, -5)
    pose(tB, caisse(), -14)
    for i in range(10):
        pose(tB + .06 + .075 * i, ting(2093 * [1, 1.26, 1.5, 2][i * 3 % 4], .3), -28, .7 * np.sin(i * 2.1))
    # 4. Avec ÇA : le téléphone écrase le comptoir.
    tT = w(4, 1)
    pose(tT - .28, glisse(1500, 320, .26), -23)
    lourd(tT, -4)
    pose(tT, choc(110, 30, .5, .8), -9)
    pose(tT + .02, B.glace(), -11, .2)
    pose(tT + .1, froisse(.5, 130), -18)
    # 5. La pastille saute : c'est lui.
    tN = w(5, 1)
    pose(tN - .06, plop(784, .16), -13)
    coup(tN, -8, -.2)
    coup(w(5, 2), -9, .2)
    pose(tN + .05, eclats(8, .4, f=[2093, 2637, 3136, 4186]), -23, .3)
    ligne(w(5, 2) + .2, -17)
    # 6. Étape 2 : quelle appli ? GarageBand.
    etape(w(6, 1), 2)
    S(w(6, 2) - .06, -23, d=.2, de=500, vers=2400)
    coup(w(6, 3), -12)
    p.compte(w(6, 3), w(6, 6) - .1, 900, 2200, 7, -26)
    S(w(6, 6) - .06, -23, d=.2, de=400, vers=2600)
    coup(w(6, 6), -9)
    for i in range(6):
        pose(w(6, 6) + i / 10, plop(392 * [1, 1.125, 1.25, 1.5, 1.68, 2][i], .13), -20, .4 * (-1) ** i)
    ligne(w(6, 7), -13)
    # 7. Puddle n'y croit pas : les PROS écrasent le téléphone. Puis Kendrick.
    S(PLANS[6], -23, d=.2, de=500, vers=2400)
    coup(w(7, 2), -12)
    tP = w(7, 8)
    pose(tP - .2, glisse(1200, 300, .19), -26, .3)
    lourd(tP, -5, .3)
    pose(tP + .02, froisse(.3, 90), -17, .3)
    S(w(7, 9) - .06, -21, d=.22, de=400, vers=2600)
    coup(w(7, 9), -13)
    tK = w(7, 12)
    lourd(tK, -4)
    pose(tK + .03, eclats(10, .5, f=[1568, 2093, 2637, 3136]), -21)
    S(w(7, 13) - .05, -22, d=.2, de=500, vers=2800)
    coup(w(7, 16), -11, -.2)
    coup(w(7, 18), -7, .2)
    # 8. Et toi ? Zéro vue. Étape 3 : personne ne l'a vu.
    S(PLANS[7], -23, d=.2, de=500, vers=2400)
    coup(w(8, 1), -14, -.2)
    lourd(w(8, 3), -9)
    pose(w(8, 6), choc(210, 60, .3, .6), -13)
    pose(w(8, 6), glisse(620, 150, .45), -23)
    pose(w(8, 7), plop(165, .3), -14)
    etape(w(8, 9), 3)
    S(w(8, 10) - .06, -23, d=.2, de=400, vers=2200)
    coup(w(8, 10), -13, -.2)
    lourd(w(8, 11), -8)
    coup(w(8, 12), -14, .2)
    # 9. Trois prises, le clap, le montage.
    p.prises([PLANS[8], PLANS[8] + .42, w(9, 3) + .02], F.CLAC, TEMPS, w(9, 4) - .05)
    # 10. La ligne cachée tremble. Étape 4.
    S(PLANS[9], -23, d=.2, de=500, vers=2400)
    a, b = PLANS[9], w(10, 6) - .06
    suspens(a + .1, b, -25)
    p.air(a, b, -27, 200, 900)
    for i, k in enumerate((2, 3, 5)):
        coup(w(10, k), -14 + i, .2 * (i - 1))
    etape(w(10, 7), 4)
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
    lourd(w(12, 5), -12)
    for i in range(5):
        pose(w(12, 5) + .04 + .06 * i, plop(523 * [1, 1.26, 1.5, 2, 2.52][i], .12), -25)
    S(w(12, 6) - .05, -24, d=.18, de=500, vers=2400)
    for i in range(3):
        pose(FIN - .5 + .13 * i, choc(150 + 14 * i, 48, .24, .3), -15 + i)
    pose(FIN - .39, choc(130, 60, .16, .7), -14, .3)


F.lance(bruitages, sys.argv[1:4] if __name__ == '__main__' else None)
