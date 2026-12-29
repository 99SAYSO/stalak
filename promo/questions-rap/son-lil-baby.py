"""Le son du reel « Lil Baby showed independent artists what NOT to do » (29/12/2026).

    python3 promo/questions-rap/son-lil-baby.py <voix-entiere-D.mp3> <emotions-che-type-beat.mp3> <dossier de sortie>

La musique se coupe avant les quinze secondes, puis repart en grand pendant le vrai montage.
"""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from son_bandlab import *

F = Film('lil-baby', 960, 72, 53.6,
         [(0, 32), (6.2, 96), (27, 32), (31.5, 88), (38, 32), (42, 96), (57.3, 32), (61.1, 96), (68.5, 32)],
         [(5.8, 6.2), (41.2, 41.8)], .3, pause=(9, 'beat.'), couverts=[6.97, 7.25, 7.5, 10.83, 11.72])
w, PLANS, TEMPS, FIN = F.w, F.PLANS, F.TEMPS, F.FIN


def bruitages(p):
    pose, S, coup, lourd = p.pose, p.S, p.coup, p.lourd

    def passe(t):
        S(t, -25, d=.24, de=400, vers=2000)

    # 1. Il glisse, puis tombe sur « NOT ».
    pose(0, choc(140, 42, .34, .2), -14)
    pose(.1, glisse(500, 900, 1.2), -31, .3)
    lourd(w(1, 6) + .06, -10, .2)
    # 2 et 3. La petite tour, puis la grande.
    passe(PLANS[1] - .05)
    pose(w(2, 4) - .15, glisse(260, 500, .4), -27)
    coup(w(2, 4) + .45, -13)
    passe(PLANS[2] - .05)
    pose(w(3, 4), glisse(260, 1300, 1.15), -26)
    p.compte(w(3, 4) + .05, w(3, 4) + 1.1, 900, 2600, 12, -31)
    coup(w(3, 4) + 1.2, -12)
    pose(w(3, 4) + 1.22, ting(1760, .5), -23, .2)
    # 4. Le tableau roule, dix-sept lignes s'écrivent.
    pose(PLANS[3], glisse(300, 180, .9), -27, .3)
    coup(w(4, 6) + .1, -16)
    for i in range(17):
        pose(w(4, 9) - .1 + (w(4, 11) + .45 - w(4, 9)) * i / 17, tic(1500 + 60 * (i % 5)), -27, .5 * np.sin(i))
    # 5. Il saute sur la deuxième place.
    passe(PLANS[4] - .05)
    pose(w(5, 6) - .38, glisse(400, 1000, .4), -28)
    lourd(w(5, 6) + .12, -10)
    pose(w(5, 6) + .16, ting(1568, .6), -22, .2)
    # 6. La salle se vide.
    passe(PLANS[5] - .05)
    pose(w(6, 6) + .05, glisse(500, 220, .7), -28)
    for i in range(6):
        pose(w(6, 6) + .1 + .12 * i, choc(260, 120, .08, .5), -29, .6 * (-1) ** i)
    # 7. Le tableau casse, le téléphone sort.
    passe(PLANS[6] - .05)
    S(w(7, 4) - .05, -26, d=.2, de=400, vers=1800)
    lourd(w(7, 4) + .1, -9)
    pose(w(7, 4) + .11, eclats(14, .4), -19, .2)
    lourd(w(7, 8) - .1, -10)
    pose(w(7, 8) - .06, ting(1568, .5), -23, .2)
    p.compte(w(7, 8), w(7, 9) + .3, 1400, 2400, 15, -32)
    # 8. Trois prises.
    for i, a in enumerate([PLANS[7], w(8, 1), w(8, 3)]):
        S(a, -26, d=.18, de=600, vers=2400)
        pose(a, tic(2300 + 150 * i), -22)
    # 9. Les prises entrent dans l'appli, le montage part.
    for i in range(3):
        S(PLANS[8] + .1 + .13 * i, -27, d=.18, de=600, vers=2600)
        pose(PLANS[8] + .3 + .13 * i, plop([523, 659, 784][i], .13), -23, .4)
    coup(w(9, 4) - .02, -13)
    # 10. Tout seul.
    passe(PLANS[9] - .05)
    p.air(PLANS[9], PLANS[10], -33)
    pose(w(10, 1) + .1, plop(196, .22), -20)
    # 11. Les téléphones tombent.
    passe(PLANS[10] - .05)
    t0 = w(11, 2) - .15
    pas = (w(11, 7) - .35 - t0) / 16
    for i in range(16):
        pose(t0 + i * pas + .3, choc(420 + 30 * (i % 4), 180, .07, .5), -25, .7 * np.sin(i * 2))
    coup(w(11, 7) + .25, -13)
    lourd(w(11, 10) - .02, -10)
    for i in range(6):
        pose(w(11, 10) + .05 * i, plop([523, 659, 784, 988, 1175, 1568][i], .13), -23, .5 * (-1) ** i)
    # 12. « SNIPPET » s'écrit, le lien part.
    passe(PLANS[11] - .05)
    for i in range(7):
        pose(w(12, 1) - .1 + .086 * i, tic(1900 + 90 * (i % 3)), -23)
    S(w(12, 4), -24, d=.3, de=500, vers=2600)
    coup(w(12, 4) + .4, -14)


F.lance(bruitages, sys.argv[1:4] if __name__ == '__main__' else None)
