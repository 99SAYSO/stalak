"""Le son du reel « 1900Rugrat showed artists what NOT to do ».

    python3 promo/questions-rap/son-v.py <voix-entiere.mp3> <emotions-che-type-beat.mp3> <dossier de sortie>

La musique se coupe quand il est banni, juste avant le « 120 », avant le clap et avant le décollage.
"""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from son_bandlab import *

F = Film('v', 1373, 103, 75,
         [(0, 32), (6.1, 96), (11, 32), (18.7, 96), (25.5, 88), (34, 32), (43.2, 96), (51.8, 88), (61.1, 96), (68.2, 32), (75, 96), (79.6, 88), (84.95, 96), (91, 88), (97, 96)],
         [(24.17, 25.5), (60.1, 61.1), (74, 75), (84.1, 84.95)], 3, pause=(9, 'BEAT.'), couverts=(45.3,))
w, PLANS, TEMPS, FIN = F.w, F.PLANS, F.TEMPS, F.FIN


def bruitages(p):
    pose, S, coup, lourd = p.pose, p.S, p.coup, p.lourd

    def passe(t):
        S(t, -23, d=.2, de=450, vers=2400)

    def etoiles(t, db=-22):
        pose(t, eclats(9, .45, f=[1568, 2093, 2637, 3136]), db)

    # 1. Son nom, puis un mot, un coup.
    pose(0, choc(140, 42, .34, .2), -13)
    coup(.52, -13, .2)
    passe(w(1, 1) - .05)
    for i, k in enumerate((1, 3, 4)):
        coup(w(1, k) + .02, -16, .2 * (i % 3 - 1))
    lourd(w(1, 5), -8)
    coup(w(1, 6), -15)
    passe(w(1, 8) - .05)
    coup(w(1, 9), -12, .2)
    # 2. Les trois cases.
    for i in range(3):
        coup(PLANS[1] + .02 + .13 * i, -14, .4 * (i - 1))
    S(w(2, 3), -21, d=.3, de=400, vers=2800)
    pose(w(2, 3) + .02, ting(1568, .7), -21)
    etoiles(w(2, 7))
    # 3. Le compteur, puis banni.
    passe(PLANS[2] - .05)
    lourd(PLANS[2] + .1, -10)
    p.compte(w(3, 2) - .05, w(3, 3) + .3, 600, 2600, 16, -28)
    pose(w(3, 3) + .32, caisse(), -19, .2)
    coup(w(3, 5), -13)
    passe(w(3, 8) - .05)
    lourd(w(3, 11), -11)
    pose(w(3, 11) + .05, glisse(900, 160, .5), -24)
    # 4. Il revient ; personne.
    for i in range(3):
        coup(w(4, i), -14, .3 * (i - 1))
    lourd(w(4, 3), -10)
    passe(w(4, 5) - .05)
    p.air(w(4, 5), PLANS[4], -27)
    coup(w(4, 7), -14)
    coup(w(4, 8), -14, -.2)
    coup(w(4, 9), -14, .2)
    # 5. Fauché ; le studio se ferme ; la cuisine.
    passe(PLANS[4] - .05)
    lourd(PLANS[4] + .1, -10)
    coup(w(5, 2) + .02, -13)
    for i in range(5):
        pose(w(5, 5) - .06 + .1 * i, choc(300, 140, .1, .7), -20)
    lourd(w(5, 6) + .1, -10)
    passe(w(5, 7) - .05)
    coup(w(5, 11), -13, .2)
    coup(w(5, 14) - .28, -14, -.2)
    # 6. Trop de vidéos.
    passe(PLANS[5] - .05)
    lourd(PLANS[5] + .1, -9)
    pose(PLANS[5] + .12, ting(1568, .7), -22)
    a, b = w(6, 2) - .05, w(6, 11) + .1
    for i in range(0, 45, 2):
        pose(a + (b - a) * (i / 45) ** .8 + .2, plop(440 * 1.012 ** i, .09), -27, .6 * np.sin(i * 2.1))
    coup(w(6, 4), -10)
    coup(w(6, 6), -13, -.2)
    coup(w(6, 10), -13, .2)
    # 7. Vingt contre cent vingt.
    passe(PLANS[6] - .05)
    coup(w(7, 1), -14, -.2)
    coup(w(7, 2), -14, .2)
    lourd(w(7, 4), -9)
    passe(w(7, 5) - .05)
    pose(w(7, 7), plop(392, .18), -17, -.3)
    p.compte(w(7, 11) - .12, w(7, 13) + .1, 700, 2800, 12, -28)
    lourd(w(7, 13) + .1, -7, .2)
    etoiles(w(7, 13) + .12)
    # 8. Le calendrier.
    passe(PLANS[7] - .05)
    for i in range(30):
        pose(PLANS[7] + .15 + (w(8, 7) - PLANS[7]) * (i / 30) ** .8, tic(1500 + 40 * i), -25, .5 * np.sin(i))
    coup(w(8, 2), -14)
    # 9. Pas d'équipe ; trois prises, le clap, le montage.
    passe(PLANS[8] - .05)
    coup(PLANS[8] + .2, -13)
    p.prises([w(9, 7) - .04, w(9, 7) + .2, w(9, 7) + .45], F.CLAC, F.TM, w(9, 10) - .03, versions=(2, 4))
    # 10. Le décollage, Drake, l'or.
    passe(PLANS[9] - .05)
    coup(w(10, 1), -14, -.2)
    coup(w(10, 2), -13, .2)
    p.air(w(10, 7), w(10, 9), -21, 300, 1800)
    lourd(w(10, 8), -7)
    pose(w(10, 8), glisse(300, 1500, .45), -22)
    passe(w(10, 9) - .05)
    lourd(w(10, 9), -9)
    coup(w(10, 10), -14, -.2)
    coup(w(10, 12), -14, .2)
    passe(w(10, 13) - .05)
    lourd(w(10, 15), -7)
    etoiles(w(10, 15) + .02, -21)
    # 11. Vingt j'aime.
    passe(PLANS[10] - .05)
    lourd(w(11, 4), -9)
    passe(w(11, 6) - .05)
    coup(w(11, 6), -14, -.2)
    lourd(w(11, 8), -8)
    p.compte(w(11, 9) + .05, 43.08, 700, 2400, 7, -29)
    # 12. Le mot s'écrit, le lien arrive.
    passe(PLANS[11] - .05)
    coup(w(12, 0), -14, -.2)
    lourd(w(12, 1), -10)
    for i in range(7):
        pose(w(12, 1) + .06 * i, tic(1700 + 90 * i), -23)
    pose(w(12, 7) + .3, ting(1568, .6), -22)
    etoiles(w(12, 7) + .32, -24)


F.lance(bruitages, sys.argv[1:4] if __name__ == '__main__' else None)
