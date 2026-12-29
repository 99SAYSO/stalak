"""Le son du reel BandLab n° 1, « You have until January 22 to blow up ».

    python3 promo/questions-rap/son-i.py <voix-entiere.mp3> <sous-l-eau.mp3> <dossier de sortie>

La musique suit l'histoire : elle monte pendant la poursuite et tombe sur « ONE night » ; elle se tait sur « dentist » et repart avec « Relax » ;
elle monte encore et s'ouvre en grand au clap ; le rideau de fer la coupe net, et la foule la ramène. Les huit derniers temps, sans basse,
ramènent au premier : la vidéo tourne en boucle.
"""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from son_bandlab import *

F = Film('i', 1085, 94, 50,
         [(0, 32), (6, 32), (14, 88), (22, 96), (34, 32), (42, 88), (50, 96), (64, 88), (72, 96), (78, 32), (84, 96), (86, 88)],
         [(5.4, 6), (32.3, 34), (49.6, 50), (63.3, 64), (69.2, 72), (77.5, 78), (82.3, 84), (85.4, 86)], 54)
w, PLANS, TEMPS, FIN = F.w, F.PLANS, F.TEMPS, F.FIN


def bruitages(p):
    pose, S, coup, lourd = p.pose, p.S, p.coup, p.lourd
    # 1. La question ; le réveil fait tic-tac.
    pose(0, choc(140, 42, .34, .2), -12)
    p.tictac(.12, PLANS[1], TEMPS / 2, -25)
    coup(w(1, 3), -13)
    coup(w(1, 6), -12)
    # 2. Il sonne, et il crache son ticket.
    S(PLANS[1], -23, d=.24, de=500, vers=2600)
    pose(PLANS[1] + .02, G.reveil(.26), -27)
    a, b = w(2, 2) - .1, w(2, 5) + .12
    for i in range(12):
        pose(a + (b - a) * i / 12, tic(1300 + 40 * i), -25)
    pose(a, papier(.2), -20)
    pose(b, caisse(), -15, .2)
    coup(b, -11)
    coup(w(2, 7), -12)
    # 3. Lil Puddle ; le réveil se met à courir ; onze sons s'envolent.
    S(PLANS[2], -23, d=.24, de=500, vers=2600)
    coup(PLANS[2] + .02, -12, -.2)
    coup(w(3, 1), -10, .2)
    lourd(w(3, 2) + .16, -10, .4)
    T3B = w(3, 4) - .05
    S(T3B, -22, d=.24, de=500, vers=2800)
    for i in range(int((PLANS[3] - T3B) / .143)):
        pose(T3B + .143 * i, G.pas(.12), -17, .3 * (-1) ** i)
    pose(T3B, G.reveil(PLANS[3] - T3B - .5), -35, .3)
    t0, tO = w(3, 7), w(3, 10)
    for i in range(11):
        a = t0 + i * (tO - t0 - .42) / 11
        pose(a, plop(392 * 2 ** (i / 12), .11), -19, .5 * (-1) ** i)
        pose(a, papier(.08), -25, .5 * (-1) ** i)
    coup(tO, -8, -.2)
    coup(w(3, 11), -8, .2)
    pose(w(3, 11) + .02, eclats(8, .3, f=[2093, 2637, 3136, 4186]), -25)
    # 4. Onze sons, zéro post ; le dentiste.
    S(PLANS[3], -23, d=.24, de=400, vers=2200)
    pose(PLANS[3] + .15, froisse(.3, 60), -20)
    coup(PLANS[3] + .1, -11, -.3)
    coup(w(4, 2), -9, .3)
    pose(w(4, 2) + .1, glisse(620, 180, .4), -23, .3)
    S(w(4, 4) - .05, -24, d=.22, de=500, vers=2400)
    pose(w(4, 6), plop(330, .14), -21, -.4)
    coup(w(4, 10), -8)
    pose(w(4, 10) + .03, ting(3136, .7), -20, .2)
    pose(w(4, 10) + .1, G.boing(230, .28), -23)
    # 5. Elle l'arrête net, puis le retourne.
    S(PLANS[4], -23, d=.2, de=500, vers=2400)
    lourd(PLANS[4] + .1, -7)
    pose(PLANS[4] + .1, froisse(.24, 60), -20)
    coup(w(5, 5), -10)
    S(w(5, 6) - .06, -23, d=.22, de=500, vers=2400)
    pose(w(5, 7) - .1, glisse(320, 900, .28), -25)
    pose(w(5, 7) + .1, eclats(7, .35, f=[1568, 2093, 2637, 3136]), -23)
    coup(w(5, 10), -8)
    pose(w(5, 10) + .02, ting(2093, .7), -21)
    # 6. UN seul son ; trois prises ; le clap.
    S(PLANS[5], -23, d=.22, de=500, vers=2600)
    coup(w(6, 1), -12, -.2)
    coup(w(6, 2), -8, .2)
    pose(w(6, 2) + .02, ting(2637, .6), -22)
    p.prises([w(6, 3) - .04, w(6, 4) - .04, w(6, 5) - .02], F.CLAC, TEMPS, w(6, 6) - .05)
    # 7. Il poste ; le lendemain, tous les téléphones s'allument.
    S(PLANS[6], -23, d=.22, de=500, vers=2600)
    tC = w(7, 2) - .02
    pose(tC, choc(210, 80, .14, .5), -10)
    pose(tC + .04, ting(2093, .5), -21)
    pose(tC + .04, plop(784, .16), -18)
    S(w(7, 3) - .06, -24, d=.22, de=500, vers=2400)
    coup(w(7, 3), -11)
    for i in range(3):
        pose(w(7, 3) + .1 + .5 * i, papier(.12), -19, .3)
    coup(w(7, 6), -9)
    for i in range(10):
        pose(w(7, 6) + .05 * i, plop(587 * 2 ** ((i * 5 % 12) / 12), .09), -23, .7 * np.sin(i * 2.1))
    # 8. Le 22 janvier sonne ; le rideau de fer.
    S(PLANS[7], -23, d=.22, de=500, vers=2600)
    coup(PLANS[7] + .03, -10, -.2)
    coup(w(8, 1), -8, .2)
    pose(w(8, 1), G.reveil(w(8, 3) - w(8, 1) - .35), -29)
    T8B, tV = w(8, 3) - .06, w(8, 5) + .02
    S(T8B, -24, d=.2, de=500, vers=2400)
    pose(T8B + .05, G.cliquetis(46, tV - T8B - .15, 700, 2100), -22)
    pose(tV - .02, H.porte_coffre(), -4)
    pose(tV, H.metal([(97, 1, 6), (181, .8, 8), (293, .6, 10), (517, .4, 13)], .8), -12)
    pose(tV + .03, froisse(.35, 110), -18)
    # 9. Dehors, ils chantent ; le voisin.
    S(PLANS[8], -24, d=.24, de=400, vers=2400)
    pose(72 * TEMPS, A.foule(PLANS[9] - 72 * TEMPS, 60), -23)
    for i, m in enumerate((3, 5, 7)):
        coup(w(9, m), -12 + i, [-.3, 0, .3][i])
        pose(w(9, m), plop([392, 494, 587][i], .2), -20, [-.3, 0, .3][i])
    S(w(9, 8) - .06, -23, d=.22, de=500, vers=2600)
    coup(w(9, 10), -8)
    pose(w(9, 10) + .05, G.boing(250, .26), -23)
    # 10. La balance bascule.
    S(PLANS[9], -24, d=.22, de=500, vers=2400)
    coup(w(10, 3), -12, -.4)
    t1 = w(10, 7)
    pose(t1 - .3, glisse(1500, 420, .3), -24, .3)
    pose(t1, choc(100, 28, .6, .8), -5)
    pose(t1 + .01, H.metal([(262, 1, 7), (420, .7, 9), (733, .5, 12)], .6), -18)
    pose(t1 + .06, froisse(.6, 120), -18, -.4)
    for i in range(6):
        pose(t1 + .28 + .07 * i, choc(180 + 14 * i, 80, .08, .5), -21, -.6)
    coup(w(10, 10), -9)
    pose(w(10, 10) + .02, ting(2637, .6), -23)
    # 11. Le disque dur arrive à petits pas ; le réveil retombe et la question revient.
    for i in range(5):
        pose(PLANS[10] + .02 + .16 * i, G.pas(.13), -18, .5 - .08 * i)
    S(w(11, 7) - .12, -23, d=.24, de=400, vers=2200)
    lourd(w(11, 7), -10, .3)
    pose(w(11, 11) + .02, glisse(420, 1000, .22), -26, .5)
    for i in range(3):
        pose(FIN - .62 + .16 * i, choc(150 + 14 * i, 48, .24, .3), -15 + i)
    lourd(FIN - .34, -9, .4)
    pose(FIN - .33, froisse(.2, 50), -21, .4)


F.lance(bruitages, sys.argv[1:4] if __name__ == '__main__' else None)
