"""Le son du reel « He made a hit in 15 minutes », version 2.

    python3 promo/questions-rap/son-u.py <voix-entiere.mp3> <emotions-che-type-beat.mp3> <dossier de sortie>

Le chronomètre avance et sonne ; le cadeau tombe au début et ne s'ouvre qu'à la fin, après un silence.
"""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from son_bandlab import *

F = Film('u', 952, 83, 42,
         [(0, 32), (5, 88), (10, 96), (16, 32), (21, 88), (25, 96), (30, 8), (36, 96), (42, 96), (48, 32), (54, 96), (59, 88), (63, 96), (66, 32), (71, 8), (73, 96), (79, 88)],
         [(8.6, 9.3), (29.2, 30.2), (34.8, 36.5), (41.4, 42), (62.2, 63), (71.6, 72.6)], 3, pause=(6, 'beat.'), couverts=[3.2, 8.47, 16.2, 17.14, 28.73])
w, PLANS, TEMPS, FIN = F.w, F.PLANS, F.TEMPS, F.FIN


def bruitages(p):
    pose, S, coup, lourd = p.pose, p.S, p.coup, p.lourd

    def passe(t):
        S(t, -23, d=.2, de=450, vers=2400)

    def dring(t, db=-19):                                  # le chronomètre sonne
        for i in range(4):
            pose(t + .075 * i, ting([2093, 2637][i % 2], .35), db - i, .2 * (-1) ** i)

    # 1. Un mot, un coup ; le chronomètre.
    pose(0, choc(140, 42, .34, .2), -13)
    p.tictac(F.TM / 2, w(1, 6) - .05, F.TM / 2, -25)
    for i, k in enumerate((0, 1, 2, 4)):
        coup(w(1, k) + .02, -16, .2 * (i % 3 - 1))
    lourd(w(1, 5), -10)
    lourd(w(1, 6), -6)
    # 2. Le diplôme ; le cadeau tombe.
    passe(PLANS[1] - .05)
    coup(w(2, 1), -14, -.2)
    coup(w(2, 4), -11, .2)
    a, b = w(2, 5) - .05, w(2, 8)
    pose(a, glisse(1500, 320, b - a), -31)
    lourd(b, -4)
    pose(b + .03, eclats(7, .4, f=[1568, 2093, 2637]), -23)
    # 3. Lui, sa chambre, pas de texte, il y va.
    lourd(PLANS[2] + .08, -7)
    passe(w(3, 1) - .05)
    coup(w(3, 3) - .1, -13, .2)
    pose(w(3, 4) - .05, papier(.25), -17)
    coup(w(3, 5), -11, -.2)
    passe(w(3, 6) - .05)
    pose(w(3, 8), tic(1900), -15)
    for i in range(6):
        pose(w(3, 9) + .1 * i, plop(440 * [1, 1.12, 1.26, 1.5, 1.68, 2][i], .11), -25, .4 * (-1) ** i)
    coup(w(3, 11) - .1, -8)
    # 4. 00:00 ; fini ; ça explose, non ?
    passe(PLANS[3] - .05)
    p.tictac(PLANS[3] + .05, w(4, 1), F.TM / 4, -33)
    coup(w(4, 1), -13)
    dring(w(4, 1) + .1)
    coup(w(4, 2) + .04, -12, -.2)
    lourd(w(4, 5), -9)
    passe(w(4, 6) - .05)
    p.compte(w(4, 6), w(4, 10), 700, 2600, 12, -29)
    coup(w(4, 8), -12, -.2)
    coup(w(4, 10), -12, .2)
    # 5. Pas encore.
    coup(w(5, 0) + .02, -12, -.2)
    coup(w(5, 1), -10, .2)
    passe(w(5, 2) - .05)
    pose(w(5, 2) + .02, plop(523, .16), -20)
    coup(w(5, 6), -14)
    lourd(w(5, 9), -7)
    coup(w(5, 10), -11, .2)
    # 6. Le snippet ; trois prises, le clap, le montage.
    passe(PLANS[5] - .05)
    lourd(w(6, 1), -5)
    p.prises([w(6, 2) + .02, w(6, 2) + .24, w(6, 3) + .14], F.CLAC, F.TM, w(6, 4) - .03, versions=(2, 4))
    # 7. La danse, puis le compteur.
    passe(PLANS[6] - .05)
    coup(w(7, 2), -14)
    coup(w(7, 6), -15, -.2)
    lourd(w(7, 7), -8)
    T7B, tT = w(7, 8) - .05, w(7, 10) + .2
    p.compte(T7B, tT, 700, 2900, 12, -29)
    lourd(tT, -7)
    coup(w(7, 11), -13)
    # 8. Un casque tombe sur le terrain.
    pose(PLANS[7] - .05, glisse(1300, 380, .22), -23)
    lourd(PLANS[7] + .14, -9)
    coup(w(8, 1), -14)
    coup(w(8, 6), -11, -.2)
    coup(w(8, 7), -11, .2)
    # 9. Lui.
    passe(PLANS[8] - .05)
    coup(w(9, 0) + .03, -11, -.2)
    lourd(w(9, 1), -5)
    # 10. La remise ; le diplôme ; le cadeau tremble, puis s'ouvre.
    passe(PLANS[9] - .05)
    coup(w(10, 1), -10)
    passe(w(10, 5) - .05)
    coup(w(10, 6), -13)
    a, b = w(10, 7) - .05, w(10, 9)
    for i in range(6):
        pose(a + (b - a) * i / 6, choc(170 + 20 * i, 80, .1, .5), -20 + i, .3 * (-1) ** i)
    lourd(b, -3)
    pose(b, glisse(500, 2400, .25), -21)
    pose(b + .03, eclats(14, .8, f=[1568, 2093, 2637, 3136, 4186]), -19)
    coup(w(10, 10), -13)
    # 11. Et toi ?
    coup(PLANS[10] + .03, -11, -.2)
    coup(w(11, 1), -12, .2)
    passe(w(11, 2) - .05)
    coup(w(11, 3) - .06, -12)
    lourd(w(11, 7), -7)
    a = w(11, 8) - .06
    passe(a)
    p.tictac(a + .1, FIN - .08, F.TM / 2, -25)
    coup(w(11, 9), -13)


F.lance(bruitages, sys.argv[1:4] if __name__ == '__main__' else None)
