"""Le son du reel « Do NOT drop your song before you do these three things ».

    python3 promo/questions-rap/son-v.py <voix-entiere.mp3> <emotions-che-type-beat.mp3> <dossier de sortie>

La musique se tait juste avant « Step ONE », le clap, l'inconnu et la réponse (numéro 2).
"""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from son_bandlab import *

F = Film('v', 1160, 87, 51,
         [(0, 32), (6.3, 88), (12.9, 96), (19, 96), (29.8, 88), (34.4, 32), (37.5, 8), (40.6, 88), (45, 96), (51, 96), (55.2, 88), (59, 32), (60.3, 96), (65.5, 8), (68.4, 96), (73.1, 88), (74.8, 96), (78.9, 96), (81.7, 88)],
         [(12, 12.9), (50, 51), (67.4, 68.4), (77.6, 78.9)], 3, pause=(8, 'beat.'))
w, PLANS, TEMPS, FIN = F.w, F.PLANS, F.TEMPS, F.FIN


def bruitages(p):
    pose, S, coup, lourd = p.pose, p.S, p.coup, p.lourd

    def passe(t):
        S(t, -23, d=.2, de=450, vers=2400)

    # 1. Un mot, un coup.
    pose(0, choc(140, 42, .34, .2), -13)
    for i, k in enumerate((0, 2, 3, 5)):
        coup(w(1, k) + .02, -16, .2 * (i % 3 - 1))
    lourd(w(1, 1), -6)
    lourd(w(1, 4), -9)
    coup(w(1, 9), -11)
    coup(w(1, 10), -14)
    # 2. 1, 2, et le cadenas.
    passe(PLANS[1] - .05)
    pose(PLANS[1] + .12, plop(523, .14), -21, -.2)
    pose(PLANS[1] + .32, plop(659, .14), -21, .2)
    lourd(PLANS[1] + .54, -11)
    coup(w(2, 4), -13)
    coup(w(2, 5), -12)
    # 3. Étape 1 : pas le son entier, 15 secondes.
    passe(PLANS[2] - .05)
    lourd(w(3, 1), -5)
    passe(w(3, 2) - .1)
    coup(w(3, 3), -10)
    pose(w(3, 6) - .03, glisse(1500, 420, .28), -25)
    coup(w(3, 7), -9)
    # 4. Le clip, zéro parole.
    passe(PLANS[3] - .05)
    coup(w(4, 2), -12)
    passe(w(4, 4) - .09)
    lourd(w(4, 5), -8)
    pose(w(4, 7), papier(.25), -18)
    # 5. Les deux rappeurs, puis la danse.
    lourd(PLANS[4] + .06, -8)
    coup(w(5, 1), -14)
    passe(w(5, 3) - .2)
    lourd(w(5, 3) + .06, -9)
    coup(w(5, 4), -14)
    passe(w(5, 5) - .1)
    coup(w(5, 9), -13)
    # 6. La voiture arrive ; le son n'existe pas.
    pose(PLANS[5] - .05, glisse(260, 900, .7), -29)
    coup(w(6, 1), -13)
    for i in range(4):
        pose(w(6, 4) + .12 * i, plop(440 * [1, 1.26, 1.5, 2][i], .12), -25, .4 * (-1) ** i)
    lourd(w(6, 8), -9)
    passe(w(6, 9) - .1)
    coup(w(6, 12), -14)
    lourd(w(6, 14), -9)
    # 7. Les jours défilent.
    passe(PLANS[6] - .05)
    p.tictac(PLANS[6] + .1, w(7, 5) - .05, F.TM / 4, -29)
    lourd(w(7, 5), -7)
    # 8. Pas de Travis ; étape 2 ; les prises, le clap, le montage.
    passe(PLANS[7] - .05)
    coup(w(8, 3), -13)
    pose(w(8, 4) + .02, glisse(900, 300, .28), -25)
    passe(w(8, 5) - .1)
    lourd(w(8, 7), -5)
    p.prises([w(8, 8) + .02, w(8, 9) + .12, w(8, 10) + .05], F.CLAC, F.TM, w(8, 12) - .03, versions=(), coeurs=False)
    # 9. Poste, reposte ; 12 vues, tant mieux.
    passe(PLANS[8] - .05)
    lourd(w(9, 0) + .06, -7)
    passe(w(9, 2) - .1)
    for i, t in enumerate((w(9, 2), w(9, 3), w(9, 6))):
        pose(t, plop([523, 659, 784][i], .15), -19, .3 * (i - 1))
    coup(w(9, 4), -13)
    passe(w(9, 7) - .1)
    pose(w(9, 7) + .03, glisse(620, 240, .35), -25)
    lourd(w(9, 8), -7)
    # 10. Change le snippet, pas le son ; le cadenas s'ouvre.
    passe(PLANS[9] - .05)
    for i in range(1, 3):
        pose(PLANS[9] + i * F.TM, tic(1700), -19)
    coup(w(10, 3), -11)
    coup(w(10, 5), -13)
    passe(w(10, 6) - .1)
    coup(w(10, 7), -13)
    lourd(w(10, 8), -8)
    pose(w(10, 9) + .02, caisse(), -19)
    pose(w(10, 9) + .05, eclats(8, .5, f=[1568, 2093, 2637]), -23)
    # 11. L'inconnu.
    passe(PLANS[10] - .05)
    lourd(w(11, 1), -7)
    pose(w(11, 2), ting(1318, .5), -17)
    pose(w(11, 2) + .09, ting(1976, .5), -18)
    for i, k in enumerate((3, 4, 5)):
        pose(w(11, k), plop(587 * [1, 1.12, 1.33][i], .1), -21)
    # 12. Maintenant.
    passe(PLANS[11] - .05)
    coup(w(12, 1), -14)
    lourd(w(12, 3), -4)
    pose(w(12, 3) + .04, eclats(9, .5, f=[1568, 2093, 2637, 3136]), -21)
    # 13. Numéro 2.
    passe(PLANS[12] - .05)
    coup(PLANS[12] + .1, -11)
    lourd(w(13, 6), -3)
    pose(w(13, 6) + .04, eclats(14, .8, f=[1568, 2093, 2637, 3136, 4186]), -19)
    # 14. « Comment SNIPPET and I'll send you the link » (sa règle du 29/12), puis la première image.
    passe(PLANS[13] - .05)
    coup(w(14, 0) + .02, -14, -.1)
    lourd(w(14, 1), -6)
    pose(w(14, 1) + .04, eclats(8, .5, f=[1568, 2093, 2637]), -23)
    coup(w(14, 3) + .02, -16, -.15)
    coup(w(14, 7) + .02, -12, .15)


F.lance(bruitages, sys.argv[1:4] if __name__ == '__main__' else None)
