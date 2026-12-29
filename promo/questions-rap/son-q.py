"""Le son du reel « You have until January 22 », version 3.

    python3 promo/questions-rap/son-q.py <voix-entiere.mp3> <emotions-che-type-beat.mp3> <dossier de sortie>

La musique se coupe juste avant chaque choc (le réveil, le bloc de glace, le 23) et repart avec lui.
"""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from son_bandlab import *

F = Film('q', 814, 70, 43,
         [(0, 32), (3, 96), (7, 32), (11, 96), (16, 32), (24, 96), (31, 32), (38, 88), (43, 96), (49, 88), (54, 32), (60, 88), (63, 96), (65, 88)],
         [(2.5, 3), (10.4, 11), (42.6, 43), (48.2, 49), (52.6, 53.1), (58.9, 60), (62.6, 63)], 2, pause=(6, 'beat.'), couverts=[2.14, 16.9, 19.53, 25.34])
w, PLANS, TEMPS, FIN = F.w, F.PLANS, F.TEMPS, F.FIN


def bruitages(p):
    pose, S, coup, lourd = p.pose, p.S, p.coup, p.lourd

    def etape(t, n):                                       # « THING 2 » : le chiffre tombe, un ton plus haut à chaque fois
        S(t - .3, -22, d=.24, de=400, vers=2600)
        lourd(t - .03, -11)
        for i in range(3):
            pose(t + .06 * i, plop(392 * 1.122 ** (n - 1) * [1, 1.5, 2][i], .13), -25, .3 * (i - 1))

    def coche(t, i=0):                                     # une case cochée
        pose(t, tic(2200), -17)
        pose(t + .02, plop(659 * 1.26 ** i, .16), -17, -.3 + .3 * i)

    def glace(t, db=-4):                                   # le bloc de glace tombe et se referme
        pose(t - .2, glisse(1500, 300, .19), -25)
        lourd(t, db)
        pose(t + .01, B.glace(), db - 5, .2)
        pose(t + .05, eclats(9, .45, f=[1568, 2093, 2637, 3136]), -22)

    # 1. Un mot, un coup ; le réveil bondit et s'écrase.
    pose(0, choc(140, 42, .34, .2), -13)
    p.tictac(F.TM / 2, w(1, 3), F.TM / 2, -24)
    for i in range(3):
        coup(w(1, i) + .02, -16 + i, .2 * (i - 1))
    pose(w(1, 3) - .08, glisse(320, 1300, .3), -24, .3)
    coup(w(1, 3), -13, -.2)
    lourd(w(1, 4), -4, .2)
    pose(w(1, 4), choc(110, 30, .5, .8), -10)
    pose(w(1, 4) + .03, G.reveil(.42), -27, .3)
    for i in (5, 6, 7):
        coup(w(1, i), [-16, -13, -11][i - 5], .2 * (i - 6))
    # 2. Trois choses ; la dernière prend toute la place.
    coup(PLANS[1] + .03, -8, -.2)
    coup(w(2, 1), -11, .2)
    S(w(2, 4) - .05, -23, d=.2, de=500, vers=2600)
    for i in range(3):
        pose(w(2, 4) + .06 * i, plop(523 * [1, 1.26, 1.5][i], .13), -19, .4 * (i - 1))
    pose(w(2, 6) - .12, glisse(400, 1500, .14), -24)
    lourd(w(2, 6), -7)
    coup(w(2, 7), -13, .2)
    coup(w(2, 9), -10, -.2)
    lourd(w(2, 10) + .02, -5)
    pose(w(2, 10) + .02, choc(110, 32, .45, .6), -14)
    # 3. Une : on enregistre tout ; l'addition sort.
    etape(w(3, 1), 1)
    S(w(3, 2) - .06, -23, d=.2, de=500, vers=2600)
    coup(w(3, 2), -12, -.2)
    coup(w(3, 3), -8, .2)
    for i in range(8):
        pose(w(3, 2) + .1 * i, plop(440 * [1, 1.12, 1.26, 1.5, 1.68, 2, 2.24, 2.52][i], .11), -25, .5 * (-1) ** i)
    S(w(3, 4) - .06, -23, d=.2, de=400, vers=2200)
    a, b = w(3, 5), w(3, 10)
    for i in range(12):
        pose(a + (b - a) * i / 12, tic(1300 + 40 * i), -25)
    pose(a, papier(.2), -20)
    pose(b, caisse(), -14, .2)
    coup(b, -11)
    # 4. La course, onze sons ; il pose sur le tas.
    T4B = w(4, 8) - .06
    S(PLANS[3], -22, d=.24, de=500, vers=2800)
    for i in range(int((T4B - PLANS[3]) / .143)):
        pose(PLANS[3] + .143 * i, G.pas(.12), -18, .3 * (-1) ** i)
    pose(PLANS[3], G.reveil(T4B - PLANS[3] - .6), -36, .3)
    t0, tO = w(4, 2), w(4, 6)
    for i in range(11):
        pose(t0 + i * (tO - t0 - .4) / 11, plop(392 * 2 ** (i / 12), .11), -20, .5 * (-1) ** i)
    coup(tO, -10, -.2)
    coup(w(4, 7), -9, .2)
    lourd(T4B + .14, -10)
    pose(T4B + .16, froisse(.25, 60), -21)
    coup(w(4, 9), -13, .2)
    # 5. Deux : UN seul ; dix sons s'envolent.
    etape(w(5, 1), 2)
    S(w(5, 2) - .06, -23, d=.2, de=500, vers=2600)
    coup(w(5, 2), -12, -.2)
    coup(w(5, 3), -7, .2)
    pose(w(5, 3) + .02, ting(2637, .6), -22)
    S(w(5, 4) - .06, -24, d=.18, de=400, vers=2200)
    tF = w(5, 5)
    pas = (w(5, 8) + .12 - tF) / 10
    for i in range(10):
        pose(tF + i * pas, glisse(500 + 60 * i, 1300 + 90 * i, .13), -25, .6 * (-1) ** i)
        pose(tF + i * pas, papier(.08), -23, .5 * (-1) ** i)
    coup(tF + 9 * pas, -11)
    # 6. Trois prises, le clap, le montage.
    b = w(5, 8)
    p.prises([b + .46, b + .8, b + 1.13], F.CLAC, F.TM, w(6, 3) - .03, versions=(2, 4))
    # 7. Le bloc de glace revient, en silence ; la question.
    t = PLANS[6]
    p.air(t, w(7, 4), -27, 200, 700)
    coup(t + .06, -14)
    coche(w(7, 1))
    coche(w(7, 3), 1)
    S(w(7, 4) - .06, -24, d=.2, de=400, vers=2200)
    coup(w(7, 5), -13, -.2)
    lourd(w(7, 7), -7)
    pose(w(7, 7) + .02, B.glace(), -17, .2)
    for i in range(4):
        pose(w(7, 7) + .12 + .19 * i, choc(95, 40, .14, .2), -16)
    # 8. Trois : POST ; il retire son doigt.
    etape(w(8, 1), 3)
    S(w(8, 2) - .05, -23, d=.18, de=500, vers=2600)
    lourd(w(8, 2), -8)
    pose(w(8, 2) + .02, plop(784, .16), -18)
    p.compte(w(8, 4), w(8, 6) - .1, 900, 2000, 6, -26)
    pose(w(8, 6) - .1, glisse(900, 260, .22), -22, -.3)
    coup(w(8, 6), -10)
    # 9. La page s'arrache : le 23. Le rideau, puis la glace.
    coup(PLANS[8] + .04, -11)
    pose(w(9, 1) - .1, froisse(.35, 160), -14, -.3)
    p.compte(w(9, 1) + .2, w(9, 3), 1200, 2800, 8, -28)
    lourd(w(9, 3), -9)
    pose(w(9, 3), choc(110, 30, .5, .8), -15)
    T9B = w(9, 3) + .2
    pose(T9B + .14, H.porte_coffre(), -12)
    glace(T9B + .34, -8)
    # 10. Toi, tu as le temps ; le réveil retombe.
    S(PLANS[9], -23, d=.2, de=500, vers=2600)
    coup(PLANS[9] + .05, -11, -.2)
    coup(w(10, 3), -8, .2)
    T10B = w(10, 4) - .06
    S(T10B, -24, d=.18, de=500, vers=2400)
    lourd(T10B + .3, -10, .3)
    pose(T10B + .32, G.reveil(.2), -32, .3)
    for i in (5, 6, 7):
        coup(w(10, i), -15 + (i == 6), .2 * (i - 6))


F.lance(bruitages, sys.argv[1:4] if __name__ == '__main__' else None)
