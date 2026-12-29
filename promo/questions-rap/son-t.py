"""Le son du reel « Luh Tyler made his hit songs on his PHONE », version 2.

    python3 promo/questions-rap/son-t.py <voix-entiere.mp3> <emotions-che-type-beat.mp3> <dossier de sortie>

La porte d'Atlantic tremble au début et ne s'ouvre qu'à la fin ; la musique se coupe avant le « 33 000 000 », avant « MOM » et avant la porte.
"""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from son_bandlab import *

F = Film('t', 972, 84, 55,
         [(0, 32), (6, 96), (11, 88), (16, 32), (25, 96), (32, 88), (37, 96), (43, 32), (48, 88), (55, 96), (62, 32), (68, 96), (76, 88), (77, 96), (82, 88)],
         [(15.4, 16), (36.2, 37), (42.2, 43), (54.4, 55), (66.8, 68), (75.9, 77)], 3, pause=(8, 'beat.'), couverts=[15.25])
w, PLANS, TEMPS, FIN = F.w, F.PLANS, F.TEMPS, F.FIN


def bruitages(p):
    pose, S, coup, lourd = p.pose, p.S, p.coup, p.lourd

    def passe(t):
        S(t, -23, d=.2, de=450, vers=2400)

    # 1. Un mot, un coup ; le téléphone.
    pose(0, choc(140, 42, .34, .2), -13)
    for i, k in enumerate((0, 1, 2, 4, 6)):
        coup(w(1, k) + .02, -16, .2 * (i % 3 - 1))
    passe(w(1, 2) - .05)                                   # sa photo se range à droite
    lourd(w(1, 8), -7)
    pose(w(1, 8) + .02, ting(1568, .5), -23)
    # 2. Lui.
    passe(PLANS[1] - .05)
    coup(w(2, 2), -13, -.2)
    coup(w(2, 4), -10, .2)
    coup(w(2, 8), -12)
    # 3. La porte fermée : on la secoue.
    passe(PLANS[2] - .05)
    coup(w(3, 1), -13)
    lourd(w(3, 7), -9)
    for i in range(3):
        pose(w(3, 7) + .1 * i, choc(150, 70, .12, .5), -17)
    lourd(w(3, 9), -7)
    # 4. Ses potes, l'appli secrète.
    passe(PLANS[3] - .05)
    T4B = w(4, 6) - .05
    passe(T4B)
    coup(T4B + .06, -12, -.2)
    coup(w(4, 7), -13, .2)
    coup(w(4, 8), -10)
    pose(w(4, 8) + .02, plop(784, .16), -20)
    # 5. BandLab ; un beat ; pour rire.
    pose(PLANS[4] - .04, glisse(500, 1500, .24), -23)
    lourd(PLANS[4] + .12, -9)
    pose(w(5, 1), ting(2093, .6), -21)
    passe(w(5, 2) - .05)
    pose(w(5, 3) + .1, tic(1900), -15)
    coup(w(5, 5), -13)
    passe(w(5, 8) - .05)
    for i in (8, 9, 10):
        coup(w(5, i), -15 + (i == 10) * 3, .2 * (i - 9))
    # 6. Celui qui explose ; une série policière.
    p.compte(PLANS[5], w(6, 4), 700, 2200, 8, -28)
    lourd(w(6, 4), -7)
    pose(w(6, 4) + .02, eclats(9, .45, f=[1568, 2093, 2637, 3136]), -23)
    passe(w(6, 6) - .05)
    coup(w(6, 6), -14)
    lourd(w(6, 9), -7)
    for i in range(5):                                     # la sirène, au loin
        pose(w(6, 9) + .1 + .24 * i, glisse([620, 880][i % 2], [880, 620][i % 2], .22), -30, .3 * (-1) ** i)
    # 7. Law & Order, puis le compteur.
    coup(PLANS[6] + .04, -10, -.2)
    coup(w(7, 3), -12, .2)
    T7B, tM = w(7, 5) - .05, w(7, 6) + .2
    p.compte(T7B, tM, 600, 3000, 14, -29)
    lourd(tM, -5)
    pose(tM + .02, caisse(), -17, .2)
    coup(w(7, 7), -13)
    # 8. Le même téléphone ; trois prises, le clap, le montage.
    passe(PLANS[7] - .05)
    coup(PLANS[7] + .05, -14)
    coup(w(8, 3), -10, .2)
    p.prises([w(8, 5) + .02, w(8, 5) + .26, w(8, 5) + .5], F.CLAC, F.TM, w(8, 7) - .03, versions=(2, 4))
    # 9. Les labels ; à qui il demande ? Sa mère.
    lourd(PLANS[8] + .1, -9)
    coup(w(9, 3), -13)
    passe(w(9, 6) - .05)
    coup(w(9, 7), -13, -.2)
    coup(w(9, 10), -12, .2)
    passe(w(9, 11) - .05)
    lourd(w(9, 12), -5)
    pose(w(9, 12) + .02, ting(1568, .8), -20)
    # 10. Celui-là ; puis chacun.
    passe(PLANS[9] - .05)
    coup(w(10, 4), -12, -.2)
    pose(w(10, 4) + .02, plop(880, .16), -18)
    tE = w(10, 7)
    for i, t in enumerate((w(10, 6) - .05, tE, tE + .28, w(10, 8), w(10, 8) + .22)):
        coup(t + .03, -14, .3 * (i % 3 - 1))
        pose(t + .04, plop(659 * 1.12 ** i, .13), -20, .3 * (i % 3 - 1))
    # 11. La porte s'ouvre ; le téléphone retombe dans la neige.
    tA = w(11, 2)
    p.compte(PLANS[10], tA, 900, 2400, 5, -28)
    pose(tA - .04, H.porte_coffre(), -12)
    lourd(tA, -6)
    pose(tA + .03, eclats(9, .5, f=[1568, 2093, 2637, 3136]), -22)
    coup(w(11, 3), -9, -.2)
    coup(w(11, 3) + .3, -12, .2)
    T11C = w(11, 4) - .06
    pose(T11C, glisse(1400, 400, .38), -25)
    lourd(T11C + .42, -11, .3)
    for i in (5, 6, 7):
        coup(w(11, i), -15 + (i == 7), .2 * (i - 6))


F.lance(bruitages, sys.argv[1:4] if __name__ == '__main__' else None)
