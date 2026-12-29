"""Le son du reel BandLab n° 6, « He made a hit in 15 minutes ».

    python3 promo/questions-rap/son-n.py <voix-entiere.mp3> <sous-l-eau.mp3> <dossier de sortie>

Le tic-tac du chronomètre tient l'histoire, et sonne quand le son est fini. Sa musique à lui ne passe pas. La musique de Stalak s'ouvre en grand au clap,
porte la danse et l'en-but, se tait avant le disque de platine. Les huit derniers temps, sans basse, ramènent au premier : la vidéo tourne en boucle.
"""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from son_bandlab import *

F = Film('n', 1074, 93, 53,
         [(0, 32), (6, 88), (16, 96), (24, 32), (27, 96), (34, 32), (40, 88), (45, 88), (53, 96), (60, 88), (69, 96), (75, 32), (83, 96), (87, 88)],
         [(24, 25.6), (44.6, 45), (52.6, 53), (59.2, 59.6), (69.6, 70.2), (84.2, 85.2), (86.6, 87)], 57, pause=(7, 'beat.'))
w, PLANS, TEMPS, FIN = F.w, F.PLANS, F.TEMPS, F.FIN


def bruitages(p):
    pose, S, coup, lourd = p.pose, p.S, p.coup, p.lourd

    def notes(t, n=5, pas=.13, db=-25):                    # des notes qui volent
        for i in range(n):
            pose(t + pas * i, ting(784 * [1, 1.26, 1.5, 2, 1.5, 1.26][i % 6], .14), db, .5 * (-1) ** i)

    def tictac(a, b, pas, db=-23):                         # le chronomètre
        for i in range(int((b - a) / pas)):
            pose(a + pas * i, tic(2600 if i % 2 else 2000), db, .3)
    # 1. Le chronomètre démarre.
    pose(0, choc(150, 48, .3, .3), -13)
    pose(.02, tic(1800), -15, .3)
    tictac(.25, 2.0, TEMPS / 2)
    coup(w(1, 3), -13)
    coup(w(1, 5), -12)
    lourd(w(1, 6), -8)
    # 2. Juin 2023 ; sa chambre ; le lycée.
    S(PLANS[1], -23, d=.24, de=400, vers=2200)
    pose(w(2, 0) + .06, papier(.16), -19)
    coup(w(2, 2), -10)
    S(w(2, 3) - .06, -23, d=.22, de=500, vers=2600)
    coup(w(2, 3) + .08, -11)
    S(w(2, 7) - .05, -23, d=.2, de=500, vers=2400)
    pose(w(2, 8), choc(170, 60, .14, .5), -17, -.2)
    coup(w(2, 10), -12)
    # 3. BandLab ; pas de texte ; il y va.
    S(PLANS[2], -23, d=.24, de=500, vers=2600)
    coup(w(3, 1) + .05, -13)
    tictac(w(3, 2), w(3, 6) - .1, TEMPS / 4, -26)
    coup(w(3, 5), -13)
    S(w(3, 6) - .05, -24, d=.2, de=400, vers=2200)
    for i in range(3):
        pose(w(3, 7) - .06 + .09 * i, papier(.14), -20, .4 * (-1) ** i)
    S(w(3, 8) - .05, -24, d=.2, de=500, vers=2600)
    coup(w(3, 10), -9)
    notes(w(3, 8) + .1, 6, .13)
    # 4. DRING ! Fini ; il saute sur le lit.
    S(PLANS[3], -23, d=.2, de=500, vers=2600)
    tictac(PLANS[3] + .05, w(4, 2) - .05, TEMPS / 4, -22)
    for i in range(9):
        pose(w(4, 2) + .05 * i, ting([1976, 2349][i % 2], .12), -23, .2 * (-1) ** i)
    coup(w(4, 2), -11)
    S(w(4, 3) - .05, -23, d=.2, de=500, vers=2600)
    coup(w(4, 3) + .04, -11)
    lourd(w(4, 6), -9)
    pose(w(4, 6) + .02, eclats(8, .4, f=[2093, 2637, 3136, 4186]), -24, .3)
    S(w(4, 7) - .06, -24, d=.2, de=400, vers=2000)
    for i in range(1, 4):
        pose(w(4, 7) - .06 + TEMPS * i, glisse(150, 420, .16), -21, .2 * (-1) ** i)
        pose(w(4, 7) - .06 + TEMPS * i, choc(110, 55, .16, .4), -17)
    pose(w(4, 8) - .06, froisse(.3, 60), -23, .3)
    # 5. Lil Puddle et sa caisse claire : la même, encore et encore.
    S(PLANS[4], -25, d=.24, de=300, vers=1400)
    for i in range(5):
        pose(PLANS[4] + .16 + .42 * i, choc(330, 190, .1, 1.3), -19, .3)
    coup(w(5, 3), -11)
    coup(w(5, 4), -12)
    # 6. Il poste.
    S(PLANS[5], -23, d=.22, de=500, vers=2600)
    pose(w(6, 4) + .02, tic(2200), -14, .2)
    lourd(w(6, 4) + .04, -10)
    pose(w(6, 4) + .1, glisse(500, 1500, .26), -23)
    # 7. La partie que tu sautes ; trois prises ; le clap.
    S(PLANS[6], -23, d=.22, de=500, vers=2600)
    coup(w(7, 0), -11)
    lourd(w(7, 4), -9)
    p.prises([w(7, 5) - .04, w(7, 5) + .2, w(7, 6) + .1], F.CLAC, TEMPS, w(7, 7) + .02)
    # 8. La danse ; trois cent mille vidéos.
    S(PLANS[7], -23, d=.24, de=500, vers=2600)
    for i in range(6):
        pose(PLANS[7] + .1 + TEMPS * i, choc(120, 60, .12, .4), -20, .3 * (-1) ** i)
    coup(w(8, 5), -10)
    S(w(8, 6) - .05, -23, d=.2, de=500, vers=2600)
    p.compte(w(8, 6) - .05, w(8, 8) + .3, 1000, 2900, 26, -28)
    lourd(w(8, 8) + .3, -6)
    pose(w(8, 8) + .32, eclats(10, .5, f=[2093, 2637, 3136, 4186]), -22, .2)
    coup(w(8, 9), -11)
    # 9. L'en-but : le ballon s'écrase, la foule.
    S(PLANS[8], -23, d=.24, de=400, vers=2200)
    for i in range(4):
        pose(PLANS[8] + .06 + .14 * i, choc(130, 60, .1, .6), -19, -.5 + .15 * i)
    coup(w(9, 1), -12)
    coup(w(9, 2), -10)
    S(w(9, 5) - .05, -23, d=.2, de=500, vers=2600)
    lourd(w(9, 7), -4)
    pose(w(9, 7) + .03, froisse(.7, 160), -20)
    coup(w(9, 8), -9)
    # 10. La remise des diplômes.
    S(PLANS[9], -24, d=.24, de=400, vers=2000)
    for i, k in enumerate((0, 1, 2)):
        coup(PLANS[9] + .03 if k == 0 else w(10, k), -14 + i)
    coup(w(10, 4), -11)
    S(w(10, 6) - .05, -23, d=.2, de=500, vers=2600)
    pose(w(10, 11) - .06, papier(.2), -19, .2)
    # 11. Le chronomètre tourne sur lui-même : platine.
    pose(PLANS[10], glisse(260, 1500, max(.25, w(11, 3) - PLANS[10])), -21)
    lourd(w(11, 3), -4)
    pose(w(11, 3) + .02, eclats(14, .8, f=[2093, 2637, 3136, 4186]), -19, .2)
    pose(w(11, 3) + .02, ting(1568, .7), -20)
    # 12. Lâche ça ! Le chronomètre se remonte.
    S(PLANS[11], -23, d=.2, de=500, vers=2400)
    coup(w(12, 0), -10)
    coup(w(12, 1), -13)
    coup(w(12, 4), -10)
    S(w(12, 5) - .12, -24, d=.2, de=400, vers=2000)
    for i in range(12):
        pose(w(12, 5) + .12 + .065 * i, tic(1500 + 110 * i), -23, .3)
    for i in range(3):
        pose(FIN - .5 + .15 * i, choc(150 + 14 * i, 48, .24, .3), -15 + i)


F.lance(bruitages, sys.argv[1:4] if __name__ == '__main__' else None)
