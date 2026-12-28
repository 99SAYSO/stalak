"""Le son du reel « I'm glad BandLab is charging », version 2.

    python3 promo/questions-rap/son-r.py <voix-entiere.mp3> <le-rebond.mp3> <dossier de sortie>

Les boules de neige se figent : la musique se fige avec elles. Chaque raison tombe avec un grand coup ; tout repart au lancer.
"""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from son_bandlab import *

F = Film('r', 924, 80, 57,
         [(0, 32), (4, 96), (10, 32), (12, 88), (20, 96), (23, 32), (35, 32), (37, 88), (44, 32), (50, 96), (57, 96), (63, 88), (68, 32), (73, 96), (76, 32)],
         [(3.8, 4.3), (8.8, 9.3), (20.6, 21), (22.4, 23), (46.8, 49.2), (56.6, 57), (66.2, 68), (71.6, 72.8)], 59, pause=(7, 'beat.'), couverts=[1.4, 8.51, 12.8, 15.3, 16.6, 17.15, 25.05, 27.08])
w, PLANS, TEMPS, FIN = F.w, F.PLANS, F.TEMPS, F.FIN


def bruitages(p):
    pose, S, coup, lourd = p.pose, p.S, p.coup, p.lourd

    def neige(t, db=-16, cote=0.):                         # une boule de neige qui s'écrase
        pose(t, choc(210, 80, .14, .9), db, cote)
        pose(t + .01, froisse(.16, 60), db - 8, cote)

    def raison(t, n):                                      # « REASON 2 » : le chiffre tombe, un ton plus haut à chaque fois
        S(t - .3, -22, d=.24, de=400, vers=2600)
        lourd(t - .03, -11)
        for i in range(3):
            pose(t + .06 * i, plop(392 * 1.122 ** (n - 1) * [1, 1.5, 2][i], .13), -25, .3 * (i - 1))

    def fige(t):                                           # tout s'arrête net en l'air
        pose(t - .3, glisse(500, 2400, .3), -22)
        pose(t, B.glace(), -13, .2)
        pose(t + .04, eclats(9, .5, f=[1568, 2093, 2637, 3136]), -23)

    # 1. Un mot, un coup ; la foule se retourne et prend ses boules de neige.
    pose(0, choc(140, 42, .34, .2), -13)
    lourd(w(1, 1), -9)
    for i in range(4):
        pose(w(1, 1) + .1 + .07 * i, froisse(.1, 40), -25, .5 * (-1) ** i)
    coup(w(1, 2), -14, -.2)
    coup(w(1, 4), -9, .2)
    pose(w(1, 4), glisse(300, 900, .4), -24, .4)
    # 2. Les boules se figent ; trois raisons ; la dernière, c'est toi.
    fige(PLANS[1] + .16)
    coup(w(2, 1), -13, .2)
    S(w(2, 2) - .05, -24, d=.2, de=400, vers=2200)
    for i in (3, 4, 5):
        coup(w(2, i), -16 + i - 3, .2 * (i - 4))
    lourd(w(2, 7), -6)
    # 3. Une : pas l'appli ; le gamin mystère ; le disque.
    raison(w(3, 1), 1)
    S(w(3, 2) - .05, -23, d=.2, de=500, vers=2600)
    coup(w(3, 3), -14, -.2)
    lourd(w(3, 5), -9)
    pose(w(3, 5) + .02, plop(220, .2), -18)
    S(w(3, 8) - .05, -23, d=.2, de=400, vers=2200)
    coup(w(3, 12), -12, .2)
    p.air(w(3, 14), w(3, 17) - .2, -26, 240, 1200)
    pose(w(3, 17) - .2, glisse(1500, 400, .19), -24)
    lourd(w(3, 17), -8)
    pose(w(3, 17) + .02, ting(2093, .9), -19, .2)
    # 4. Son nom ; pas de studio ; sa chambre ; quinze minutes.
    p.compte(PLANS[3], w(4, 1), 900, 2600, 5, -26)
    lourd(w(4, 1), -8)
    pose(w(4, 1) + .02, eclats(9, .5, f=[2093, 2637, 3136, 4186]), -22)
    S(w(4, 2) - .04, -23, d=.2, de=500, vers=2400)
    coup(w(4, 3), -14, -.2)
    lourd(w(4, 4), -8)
    S(w(4, 5) - .05, -24, d=.2, de=400, vers=2200)
    coup(w(4, 6), -11)
    a, b = w(4, 7), w(4, 8) + .12
    for i in range(12):
        pose(a + (b - a) * i / 12, tic(1500 + 60 * i), -26)
    pose(b, ting(2637, 1.0), -22)
    # 5. Deux : on commence, on ne finit pas.
    raison(w(5, 1), 2)
    S(w(5, 2) - .05, -23, d=.2, de=500, vers=2600)
    coup(w(5, 4), -11)
    a, b = w(5, 5), w(5, 9) + .1
    for i in range(18):
        pose(a + (b - a) * (i / 18) ** .6, plop(392 * 2 ** (i / 14), .1), -27, .5 * (-1) ** i)
    coup(b, -10)
    S(w(5, 10) - .05, -24, d=.18, de=400, vers=2000)
    for i in range(4):
        t = w(5, 11) + (w(5, 13) + .02 - w(5, 11)) * i / 3
        pose(t, plop(440 * 2 ** (-i / 6), .18), -18, .4)
        pose(t, papier(.1), -22, .4)
    # 6. Le téléphone déborde ; silence ; ZÉRO.
    S(PLANS[5], -23, d=.2, de=500, vers=2600)
    coup(w(6, 1), -12)
    for i in range(9):
        pose(PLANS[5] + .1 * i, papier(.09), -23, .6 * (-1) ** i)
    p.air(w(6, 6), w(6, 10), -26, 160, 700)
    coup(w(6, 7), -14)
    lourd(w(6, 10), -5)
    pose(w(6, 10), choc(110, 30, .5, .8), -13)
    # 7. UN seul ; trois prises, le clap, le montage.
    S(PLANS[6], -23, d=.2, de=500, vers=2600)
    coup(w(7, 2), -9, .2)
    p.prises([w(7, 2) + .2, w(7, 3) + .07, w(7, 3) + .37], F.CLAC, TEMPS, w(7, 5) - .03, versions=(2, 4))
    # 8. Les boules tremblent ; la troisième.
    t = PLANS[7]
    p.air(t, w(8, 5), -25, 200, 900)
    p.compte(t, w(8, 5), 1200, 2600, 10, -29)
    coup(w(8, 4), -11)
    raison(w(8, 6), 3)
    # 9. Le 22 janvier ; plus d'excuses.
    coup(PLANS[8] + .08, -13)
    lourd(w(9, 2) + .1, -11)
    S(w(9, 3) - .05, -23, d=.2, de=400, vers=2200)
    coup(w(9, 4), -13, -.2)
    lourd(w(9, 6), -7)
    # 10. Maintenant : tout repart, blanc, et on recommence.
    coup(w(10, 1), -9)
    pose(w(10, 4) + .1, glisse(280, 1500, .24), -21)
    for i in range(6):
        neige(w(10, 4) + .1 + .035 * i, -19, .6 * (-1) ** i)
    neige(w(10, 6) - .06, -7)
    lourd(w(10, 6) - .05, -10)


F.lance(bruitages, sys.argv[1:4] if __name__ == '__main__' else None)
