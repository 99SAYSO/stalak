"""Le son du reel « How to blow up so STUPIDLY fast » : la mascotte parle dans une voiture garée sous la neige.

    python3 promo/questions-rap/son-blow-up.py <voix-entiere.mp3> <emotions-che-type-beat.mp3> <dossier de sortie>

Un seul plan : les bruitages suivent les titres et les photos, plus doux que dans les autres reels. La musique se coupe avant chaque étape,
avant le clap de Stalak et avant « NINETEEN ».
"""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from son_bandlab import *

F = Film('blow-up', 1773, 132.975, 90,
         [(0, 32), (7, 96), (17, 88), (22, 96), (36, 32), (41, 96), (50, 88), (54, 96), (66, 32), (70, 96), (72, 88), (78, 96), (83, 32), (90, 95), (95, 88),
          (99, 96), (105, 32), (110, 88), (118, 96), (122, 32), (124, 96), (130, 88)],
         [(40.4, 41), (65.4, 66), (89.4, 90), (117.2, 118)], 3, pause=(12, 'beat.'), couverts=[31.36, 53.23])
w, PLANS, TEMPS, FIN = F.w, F.PLANS, F.TEMPS, F.FIN


def bruitages(p):
    pose, S, coup, lourd = p.pose, p.S, p.coup, p.lourd

    def passe(t):
        S(t, -25, d=.24, de=400, vers=2000)

    def photo(t, cote=0.):                              # une photo qui se pose : papier, puis un petit coup sourd
        pose(t - .04, papier(.2), -24, cote)
        coup(t + .1, -17, cote)

    def titre(plan, *mots):
        for i, k in enumerate(mots):
            coup(w(plan, k) + .02, -18 + (i == len(mots) - 1) * 4, .2 * (i % 3 - 1))

    def etape(plan, a, b, note):                       # « step one » : un ting, puis le grand mot
        passe(w(plan, a) - .06)
        pose(w(plan, a) + .03, ting(note, .5), -23)
        lourd(w(plan, b) + .02, -10)

    # 1. L'accroche, puis trois visages.
    pose(0, choc(140, 42, .34, .2), -14)
    titre(1, 0, 1, 2, 3)
    lourd(w(1, 5) + .02, -9)
    coup(w(1, 6) + .02, -13)
    for i in range(3):
        photo(w(1, 8) + .28 * i, .4 * (i - 1))
    passe(w(1, 16) - .1)
    titre(1, 16, 17)
    # 2. Trois étapes : le 3 vient au centre.
    for i in range(3):
        pose(w(2, 0) + .04 + .17 * i, plop([659, 784, 988][i], .15), -23, .4 * (i - 1))
    pose(w(2, 4), glisse(400, 1100, .32), -26)
    titre(2, 7, 8)
    # 3 à 6. Le style.
    etape(3, 0, 2, 1319)
    titre(3, 5, 6)
    photo(w(3, 8) - .05)
    titre(4, 0, 1, 2)
    photo(w(4, 4) - .05)
    titre(5, 0, 1, 2)
    photo(w(5, 4) - .05)
    titre(6, 0, 1)
    photo(w(6, 1))
    for i in (0, 1):
        photo(w(6, 4) + .3 * i, .5 * (2 * i - 1))
    pose(w(6, 10) + .02, ting(1568, .5), -23)
    # 7 à 9. Le son.
    etape(7, 0, 3, 1568)
    titre(7, 4, 5, 6)
    photo(w(7, 8) - .05)
    titre(8, 2, 3, 4)
    photo(w(8, 6) - .05)
    titre(9, 2, 3)
    photo(w(9, 7) - .05)
    # 10. La sortie ; « out now », raté.
    etape(10, 1, 5, 1760)
    titre(10, 8, 9)
    lourd(w(10, 11) + .02, -9)
    pose(w(10, 11) + .04, glisse(420, 180, .3), -23)
    # 11. Cinq téléphones.
    titre(11, 0, 1)
    for i in range(5):
        pose(w(11, 1) + .13 * i + .05, plop([523, 587, 659, 784, 880][i], .13), -20, .3 * (i - 2))
    # 12. Stalak : trois vraies prises, le clap, le montage.
    titre(12, 0, 1)
    p.prises([w(12, 6) + .05, w(12, 8), w(12, 9)], F.CLAC, F.TM, F.CLAC - .3, versions=(1, 3.5))
    # 13. Un morceau prend, les autres rapetissent.
    for i in range(5):
        pose(PLANS[12] + .06 + .04 * i, plop(523 + 60 * i, .1), -30, .3 * (i - 2))
    p.compte(PLANS[12] + .2, w(13, 10) - .15, 900, 2600, 16, -31)
    lourd(w(13, 10) - .38, -10)
    pose(w(13, 10) - .36, ting(1568, .6), -22)
    # 14. Trois fois par jour, puis une fois.
    lourd(w(14, 2) + .02, -11)
    for i in range(3):
        coup(w(14, 5) + .02 + .2 * i, -15, .3 * (i - 1))
    passe(w(14, 9))
    titre(14, 12, 13, 14)
    coup(w(14, 17) + .02, -13)
    pose(w(14, 17) + .03, glisse(500, 1000, .3), -25)
    # 15. La preuve : le compteur monte à 19.
    titre(15, 5, 6, 7)
    photo(w(15, 8), -.3)
    p.compte(w(15, 13) - .05, w(15, 13) + .65, 700, 2600, 12, -29)
    lourd(w(15, 13) + .7, -9, .2)
    pose(w(15, 13) + .72, ting(1568, .7), -21, .2)
    # 16. « SNIPPET » s'écrit.
    titre(16, 5, 6, 9, 10)
    pose(w(16, 11), plop(880, .16), -18)
    for i in range(7):
        pose(w(16, 12) - .12 + .089 * i, tic(1900 + 90 * (i % 3)), -23)


F.lance(bruitages, sys.argv[1:4] if __name__ == '__main__' else None)
