"""Le son du reel « Lil Baby method, Juice WRLD method » (29/12/2026).

    python3 promo/questions-rap/son-juice.py <voix-entiere-D.mp3> <emotions-che-type-beat.mp3> <dossier de sortie>

La musique se coupe juste avant que la glace casse, puis repart en grand pendant le vrai montage.
"""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from son_bandlab import *

F = Film('juice', 1000, 75, 55.4,
         [(0, 32), (8.2, 96), (18.3, 32), (25.4, 88), (33, 96), (43.4, 32), (48, 96), (59.3, 88), (64.7, 96), (71.4, 32)],
         [(7.8, 8.2), (46.0, 46.5)], .3, pause=(8, 'synced.'), couverts=[4.35, 30.5])
w, PLANS, TEMPS, FIN = F.w, F.PLANS, F.TEMPS, F.FIN


def bruitages(p):
    pose, S, coup, lourd = p.pose, p.S, p.coup, p.lourd

    def passe(t):
        S(t, -25, d=.24, de=400, vers=2000)

    # 1. Lil Baby s'en va sur son glaçon, un bloc monte avec Juice WRLD.
    pose(0, choc(140, 42, .34, .2), -14)
    pose(w(1, 1), choc(220, 90, .12, .4), -20)
    pose(w(1, 6), glisse(500, 220, .6), -28, .4)
    lourd(w(1, 7) + .1, -11, .2)
    pose(w(1, 7) + .16, ting(1568, .5), -23, .2)
    # 2. Quatre boîtes, puis les chaînes soulèvent tout.
    passe(PLANS[1] - .05)
    for i in range(4):
        pose(w(2, 3) - .28 + .26 * i, choc(240 + 40 * i, 90, .1, .4), -18, .4 * (-1) ** i)
    for i in range(7):
        pose(w(2, 9) - .4 + .07 * i, tic(1300 + 120 * (i % 3)), -25, .6 * (-1) ** i)
    pose(w(2, 9), glisse(180, 620, 1.2), -26)
    coup(w(2, 9) + .1, -14)
    # 3. Les disques gèlent, la neige tombe.
    passe(PLANS[2] - .05)
    a, b = w(3, 4), w(3, 9)
    for i in range(4):
        pose(a + (b - a) * i / 3, eclats(6, .16), -22, .5 * (-1) ** i)
        pose(a + (b - a) * i / 3, ting(2100 - 180 * i, .3), -28, .5 * (-1) ** i)
    pose(b + .2, choc(120, 45, .35, .4), -17)
    # 4. Il pose le disque.
    passe(PLANS[3] - .05)
    S(w(4, 3) - .1, -27, d=.3, de=400, vers=1600)
    lourd(w(4, 4) + .1, -11)
    pose(w(4, 4) + .14, ting(1760, .6), -23, .2)
    # 5. Onze feuilles, puis la caméra.
    passe(PLANS[4] - .05)
    for i in range(11):
        S(w(5, 0) - .05 + (w(5, 1) + .4 - w(5, 0)) * i / 11, -28, d=.1, de=900 + 90 * i, vers=2600)
        pose(w(5, 0) - .05 + (w(5, 1) + .4 - w(5, 0)) * i / 11, tic(1500 + 60 * i), -27, .6 * (-1) ** i)
    coup(w(5, 6), -14)
    for i in range(8):
        pose(w(5, 6) + .25 + .07 * i, tic(2300), -31, -.4)
    # 6. Le bloc monte au Hot 100.
    passe(PLANS[5] - .05)
    pose(w(6, 0) + .1, glisse(260, 1000, 1.05), -27)
    coup(w(6, 7) + .05, -12)
    pose(w(6, 7) + .1, ting(1760, .5), -23, .2)
    # 7. La glace casse.
    passe(PLANS[6] - .05)
    S(w(7, 7) - .1, -26, d=.2, de=400, vers=1800)
    lourd(w(7, 7) + .12, -9)
    pose(w(7, 7) + .13, eclats(16, .45), -18, .2)
    pose(w(7, 7) + .2, ting(1568, .6), -23, .2)
    # 8. Les prises entrent dans l'appli, le montage part.
    for i in range(3):
        S(PLANS[7] + .1 + .3 * i, -27, d=.18, de=600, vers=2600)
        pose(PLANS[7] + .38 + .3 * i, plop([523, 659, 784][i], .13), -23, .4)
    coup(w(8, 7) - .02, -13)
    # 9. Le vieux disque entre dans le téléphone neuf.
    passe(PLANS[8] - .05)
    S(w(9, 2) - .05, -26, d=.35, de=400, vers=2000)
    coup(w(9, 3) + .12, -13)
    for i in range(6):
        pose(w(9, 3) + .14 + .05 * i, plop([523, 659, 784, 988, 1175, 1568][i], .13), -24, .5 * (-1) ** i)
    # 10. Jusqu'à la deuxième place, puis le titre.
    passe(PLANS[9] - .05)
    pose(w(10, 1), glisse(260, 1300, 1.1), -26)
    lourd(w(10, 7) + .02, -10)
    pose(w(10, 7) + .06, ting(1568, .6), -22, .2)
    for k in (10, 11):
        pose(w(10, k), ting(1319 if k == 10 else 1976, .7), -23, .2)
    # 11. « SNIPPET » s'écrit, le lien part.
    passe(PLANS[10] - .05)
    for i in range(7):
        pose(w(11, 1) - .1 + .086 * i, tic(1900 + 90 * (i % 3)), -23)
    S(w(11, 4), -24, d=.3, de=500, vers=2600)
    coup(w(11, 4) + .4, -14)


F.lance(bruitages, sys.argv[1:4] if __name__ == '__main__' else None)
