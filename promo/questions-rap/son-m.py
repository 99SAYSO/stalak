"""Le son du reel BandLab n° 5, « Luh Tyler made his hit songs on his phone ».

    python3 promo/questions-rap/son-m.py <voix-entiere.mp3> <sous-l-eau.mp3> <dossier de sortie>

Sa musique à lui ne passe pas : une petite sirène en bulles pour le titre du son, c'est tout. La musique de Stalak grossit avec le téléphone,
s'ouvre en grand au clap et au moment où il devient un immeuble. Les huit derniers temps, sans basse, ramènent au premier : la vidéo tourne en boucle.
"""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from son_bandlab import *

F = Film('m', 1002, 87, 44,
         [(0, 32), (6, 88), (16, 32), (23, 88), (30, 96), (37, 88), (44, 96), (51, 88), (58, 96), (66, 88), (76, 32), (82, 88)],
         [(9.2, 9.6), (22.6, 23), (38.6, 39.4), (43.6, 44), (50.9, 51.3), (75.8, 76.6), (81.6, 82)], 48, pause=(6, 'beat.'))
w, PLANS, TEMPS, FIN = F.w, F.PLANS, F.TEMPS, F.FIN


def bruitages(p):
    pose, S, coup, lourd = p.pose, p.S, p.coup, p.lourd

    def notes(t, n=5, pas=.13, db=-25):                    # des notes qui volent
        for i in range(n):
            pose(t + pas * i, ting(784 * [1, 1.26, 1.5, 2, 1.5, 1.26][i % 6], .14), db, .5 * (-1) ** i)
    # 1. Un minuscule téléphone ; tu plaisantes ?!
    pose(0, choc(150, 48, .3, .3), -13)
    pose(.02, ting(1568, .5), -23, .4)
    coup(w(1, 3), -13)
    coup(w(1, 5), -12)
    S(w(1, 6) - .08, -22, d=.24, de=500, vers=2800)
    lourd(w(1, 8), -7)
    # 2. Le casier s'ouvre, les livres tombent ; Tallahassee ; encore des livres.
    S(PLANS[1], -24, d=.24, de=400, vers=2200)
    pose(w(2, 1) - .1, glisse(420, 180, .2), -21)
    for i in range(4):
        pose(w(2, 1) + .4 + .07 * i, choc(170 - 14 * i, 60, .14, .5), -17, .1 * i)
    coup(w(2, 4), -13)
    S(w(2, 5) - .05, -24, d=.22, de=500, vers=2600)
    coup(w(2, 6), -12)
    S(w(2, 7) - .05, -24, d=.2, de=400, vers=2000)
    for i in range(6):
        pose(w(2, 7) + .17 + .1 * i, choc(180 - 10 * i, 60, .13, .5), -17, .3 * (-1) ** i)
    coup(w(2, 10), -11)
    # 3. Ses potes rappent ; essaie !
    S(PLANS[2], -23, d=.24, de=500, vers=2600)
    coup(w(3, 1), -12)
    notes(w(3, 2), 6, .16)
    S(w(3, 7) - .05, -24, d=.2, de=500, vers=2400)
    pose(w(3, 9), glisse(400, 1100, .26), -22)
    lourd(w(3, 10), -8)
    # 4. Un beat attrapé, puis sa voix dans le téléphone.
    S(PLANS[3], -23, d=.22, de=500, vers=2600)
    pose(w(4, 2) + .1, tic(2200), -14, .2)
    coup(w(4, 4), -11)
    S(w(4, 7) - .05, -23, d=.22, de=400, vers=2200)
    pose(w(4, 7) + .1, ting(1976, .14), -20)
    notes(w(4, 8), 6, .15)
    coup(w(4, 9), -12)
    # 5. Le téléphone grandit d'un coup, trois fois ; pour rire.
    S(PLANS[4], -24, d=.22, de=400, vers=2000)
    for i, k in enumerate((3, 5, 7)):
        pose(w(5, k) - .06, glisse(260 + 90 * i, 640 + 220 * i, .16), -21)
        coup(w(5, k), -13 + i)
    S(w(5, 8) - .05, -23, d=.2, de=500, vers=2600)
    for i, k in enumerate((9, 10, 11)):
        coup(w(5, k), -13 + i, -.2 + .2 * i)
    # 6. Toi aussi ; trois prises ; le clap.
    S(PLANS[5], -23, d=.22, de=500, vers=2600)
    coup(w(6, 3), -9)
    p.prises([w(6, 5) - .04, w(6, 6) + .08, w(6, 7) - .02], F.CLAC, TEMPS, w(6, 8) + .02)
    # 7. Lui ? Novembre ; la petite sirène.
    S(PLANS[6], -24, d=.24, de=300, vers=1600)
    coup(w(7, 0), -12)
    pose(w(7, 2) - .1, papier(.16), -19, .3)
    coup(w(7, 2), -11, .2)
    S(w(7, 5) - .06, -22, d=.22, de=500, vers=2800)
    lourd(w(7, 5), -9)
    for i in range(4):
        pose(w(7, 5) + .08 + .36 * i, glisse(*((620, 930) if i % 2 == 0 else (930, 620)), .34), -27, .4 * (-1) ** i)
    coup(w(7, 8), -10)
    # 8. Un an après : l'immeuble pousse.
    S(PLANS[7], -23, d=.24, de=500, vers=2600)
    for i, k in enumerate((0, 1, 2)):
        coup(PLANS[7] + .03 if k == 0 else w(8, k), -14 + i)
    p.compte(w(8, 3) - .05, w(8, 6) + .1, 700, 2600, 26, -28)
    pose(w(8, 3), glisse(70, 190, max(.3, w(8, 6) - w(8, 3))), -20)
    lourd(w(8, 6) + .1, -4)
    pose(w(8, 6) + .12, eclats(12, .6, f=[2093, 2637, 3136, 4186]), -21, .2)
    coup(w(8, 8), -11)
    # 9. Les labels se battent ; dix-sept ; Atlantic.
    S(PLANS[8], -23, d=.24, de=400, vers=2200)
    for i in range(3):
        lourd(w(9, 2) + [0, .36, .74][i], -9, .3 * (-1) ** i)
    pose(w(9, 2) + .2, papier(.2), -20, .2)
    S(w(9, 5) - .05, -23, d=.2, de=500, vers=2600)
    coup(w(9, 6) + .12, -8)
    S(w(9, 7) - .05, -23, d=.2, de=500, vers=2600)
    lourd(w(9, 9), -7)
    # 10. Lil Puddle devant le rideau fermé : du vent.
    pose(PLANS[9], B.vent(2.2, 200, 500) * .5, -29)
    pose(PLANS[9] + .05, choc(260, 120, .3, .9), -17)
    coup(w(10, 3), -13)
    coup(w(10, 6), -10)
    # 11. Le petit téléphone retombe dans la neige ; la phrase revient.
    S(PLANS[10], -24, d=.22, de=400, vers=2000)
    coup(w(11, 2), -13)
    pose(w(11, 2) + .25, glisse(500, 1100, .2), -23)
    pose(w(11, 2) + .62, choc(130, 60, .2, .8), -14, .3)
    for i in range(3):
        pose(FIN - .46 + .13 * i, choc(150 + 14 * i, 48, .24, .3), -15 + i)


F.lance(bruitages, sys.argv[1:4] if __name__ == '__main__' else None)
