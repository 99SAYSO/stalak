"""Le son du reel « Steal Lil Uzi Vert's method » (29/12/2026).

    python3 promo/questions-rap/son-uzi.py <voix-entiere-D.mp3> <emotions-che-type-beat.mp3> <dossier de sortie>

La musique se coupe juste avant que le coffre s'ouvre, puis repart en grand pendant le vrai montage.
"""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from son_bandlab import *

F = Film('uzi', 920, 69, 49.6,
         [(0, 32), (6.5, 96), (17.2, 32), (19.9, 96), (25.65, 32), (31.6, 88), (33.7, 96), (41.2, 32), (53.6, 32), (57.4, 88), (60.2, 96), (65.2, 32)],
         [(33.1, 33.7), (59.6, 60.2)], .3, pause=(7, 'beat.'), couverts=[5.9, 14.98, 15.8])
w, PLANS, TEMPS, FIN = F.w, F.PLANS, F.TEMPS, F.FIN


def bruitages(p):
    pose, S, coup, lourd = p.pose, p.S, p.coup, p.lourd

    def passe(t):
        S(t, -25, d=.24, de=400, vers=2000)

    # 1. La mascotte file avec le coffre.
    pose(0, choc(140, 42, .34, .2), -14)
    for i in range(7):
        pose(.3 + .21 * i, choc(300, 140, .07, .4), -25, -.3 * (-1) ** i)
        pose(.4 + .21 * i, tic(1200), -29, -.4)
    # 2. Uzi danse devant le téléphone ; le son n'est pas sorti.
    passe(PLANS[1] - .05)
    pose(w(2, 5), tic(2300), -22)
    coup(w(2, 11), -13)
    # 3. Les téléphones poussent.
    passe(PLANS[2] - .05)
    a, b = w(3, 5) - .35, w(3, 11) + .1
    for i in range(16):
        pose(a + (b - a) * i / 16, plop([523, 587, 659, 784, 880, 988, 1175, 1319][i % 8], .11), -28, .6 * np.sin(i * 2))
    coup(w(3, 5), -13)
    # 4. Les jours passent devant la porte fermée.
    passe(PLANS[3] - .05)
    a, b = w(4, 2), w(4, 8) + .1
    for i in range(15):
        pose(a + (b - a) * i / 15, tic(1700 + 200 * (i % 2)), -26, .3 * (-1) ** i)
    lourd(b, -12)
    # 5. Le coffre s'ouvre.
    passe(PLANS[4] - .05)
    for i in range(6):
        pose(PLANS[4] + .1 + .09 * i, tic(1100 + 70 * i), -25, .3)
    pose(w(5, 5) - .6, glisse(160, 320, .45), -25, .3)
    coup(w(5, 5) - .3, -12)
    pose(w(5, 5) - .28, ting(1568, .6), -22, .2)
    pose(w(5, 7), ting(1976, .4), -25, .2)
    # 6. La fenêtre glisse, le passage se rejoue.
    passe(PLANS[5] - .05)
    pose(PLANS[5] + .1, glisse(400, 900, .4), -29, .3)
    pose(w(6, 2) + .1, tic(2400), -21, .3)
    S(w(6, 5) - .1, -26, d=.35, de=2200, vers=500)
    # 7. Les prises entrent dans l'appli, le montage part.
    for i in range(3):
        S(PLANS[6] + .1 + .3 * i, -27, d=.18, de=600, vers=2600)
        pose(PLANS[6] + .38 + .3 * i, plop([523, 659, 784][i], .13), -23, .4)
    coup(w(7, 9) - .02, -13)
    # 8. La question s'écrit, les réponses éclatent.
    passe(PLANS[7] - .05)
    for i in range(9):
        pose(w(8, 3) - .05 + .055 * i, tic(1900 + 90 * (i % 3)), -26, .3)
    for i in range(6):
        pose(w(8, 5) - .05 + .1 * i, plop([523, 659, 784, 988, 1175, 1568][i], .13), -23, .6 * (-1) ** i)
    # 9. La porte s'ouvre, le bloc monte, le titre arrive.
    passe(PLANS[8] - .05)
    pose(w(9, 2) - .15, glisse(150, 300, .5), -24)
    S(w(9, 2), -27, d=.4, de=400, vers=2400)
    pose(w(9, 4) - .1, glisse(260, 1200, .75), -26)
    lourd(w(9, 5) + .4, -11)
    pose(w(9, 5) + .44, ting(1568, .6), -22, .2)
    pose(w(9, 10), ting(1976, .7), -23, .2)
    # 10. « SNIPPET » s'écrit, le lien part.
    passe(PLANS[9] - .05)
    for i in range(7):
        pose(w(10, 1) - .1 + .086 * i, tic(1900 + 90 * (i % 3)), -23)
    S(w(10, 4), -24, d=.3, de=500, vers=2600)
    coup(w(10, 4) + .4, -14)


F.lance(bruitages, sys.argv[1:4] if __name__ == '__main__' else None)
