"""Le son du reel « Do NOT use the Carti method » (29/12/2026).

    python3 promo/questions-rap/son-carti.py <voix-entiere-D.mp3> <emotions-che-type-beat.mp3> <dossier de sortie>

La musique se coupe avant la vraie méthode, avant « NINE million views » et avant les trente montages, puis repart en grand pendant qu'on les regarde.
"""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from son_bandlab import *

F = Film('carti', 1080, 81, 70.2,
         [(0, 32), (12, 96), (16, 88), (25, 96), (35, 32), (41, 96), (45, 32), (59, 96), (61, 88), (70.5, 96), (73, 32), (77, 96)],
         [(11.3, 12), (24.5, 25), (70.1, 70.5)], .3, pause=(9, 'different.'), couverts=[12.03, 18.3, 19.19])
w, PLANS, TEMPS, FIN = F.w, F.PLANS, F.TEMPS, F.FIN


def bruitages(p):
    pose, S, coup, lourd = p.pose, p.S, p.coup, p.lourd

    def passe(t):
        S(t, -25, d=.24, de=400, vers=2000)

    def touche(t):                                      # un doigt sur l'écran
        pose(t, tic(2200), -20)
        pose(t + .01, plop(784, .12), -25)

    # 1 et 2. Le hook, puis « mysterious ».
    pose(0, choc(140, 42, .34, .2), -14)
    lourd(w(1, 1) + .02, -11)
    coup(w(1, 7) + .02, -15)
    pose(w(2, 3) + .05, glisse(420, 220, .4), -27)
    # 3 à 5. Tommy : la photo tombe, puis les chiffres.
    passe(PLANS[2] - .05)
    pose(PLANS[2], papier(.2), -23, -.3)
    coup(w(3, 2) + .02, -15, .2)
    coup(w(3, 3) + .02, -13, .2)
    p.compte(PLANS[4] - .3, w(5, 0), 900, 2600, 10, -31)
    lourd(w(5, 0) + .02, -10, .2)
    pose(w(5, 0) + .04, ting(1568, .6), -22, .2)
    coup(w(5, 11) + .02, -11, .2)
    pose(w(5, 11) + .04, ting(1760, .5), -23, .2)
    # 6. Trente.
    passe(PLANS[5] - .05)
    lourd(w(6, 10) + .02, -10)
    for i in range(6):
        pose(w(6, 11) + .06 * i, plop([523, 587, 659, 784, 880, 988][i], .1), -26, .5 * (i % 3 - 1))
    # 7 à 9. La démonstration.
    passe(PLANS[6] - .05)
    pose(w(7, 5), plop(880, .16), -21)
    touche(w(7, 9))
    passe(PLANS[7] - .05)
    for i in (1, 3, 4):
        touche(w(8, i))
    S(w(8, 10), -24, d=.2, de=600, vers=3000)
    pose(w(8, 10), tic(2600), -20)
    pose(w(9, 1), plop(659, .14), -21)
    touche(w(9, 4))
    lourd(w(9, 7) + .0, -11)
    for i in range(3):
        pose(w(9, 7) + .07 * i, plop([659, 784, 988][i], .15), -22, .5 * [0, -1, 1][i])
    # 10. Un mois : les cases se remplissent.
    passe(PLANS[9] - .05)
    for i in range(0, 30, 2):
        pose(PLANS[9] + .045 * i + .04, tic(1500 + 40 * i), -29 + .1 * i, .5 * np.sin(i))
    coup(w(10, 7) + .02, -13)
    # 11. « SNIPPET » s'écrit.
    passe(PLANS[10] - .05)
    for i in range(7):
        pose(w(11, 1) - .1 + .086 * i, tic(1900 + 90 * (i % 3)), -23)
    coup(w(11, 4) + .02, -15)


F.lance(bruitages, sys.argv[1:4] if __name__ == '__main__' else None)
