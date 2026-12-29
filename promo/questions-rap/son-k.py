"""Le son du reel BandLab n° 3, « I'm glad BandLab is charging ».

    python3 promo/questions-rap/son-k.py <voix-entiere.mp3> <sous-l-eau.mp3> <dossier de sortie>

La foule bombarde l'estrade dès la première phrase. La musique se coupe sur « INTRO » et sur les quinze dollars, s'ouvre en grand au clap,
et revient avec l'inconnu qui s'arrête. Les huit derniers temps, sans basse, ramènent au premier : la vidéo tourne en boucle.
"""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from son_bandlab import *

F = Film('k', 1039, 90, 51,
         [(0, 32), (8, 32), (20, 88), (28, 96), (36, 32), (43, 88), (51, 96), (59, 88), (67, 96), (72, 32), (82, 88)],
         [(3.8, 4.3), (19.5, 20), (35.5, 36), (50.6, 51), (58.2, 59), (66.4, 67), (71.6, 72), (81.4, 82)], 55, pause=(7, 'post.'))
w, PLANS, TEMPS, FIN = F.w, F.PLANS, F.TEMPS, F.FIN


def bruitages(p):
    pose, S, coup, lourd = p.pose, p.S, p.coup, p.lourd

    def neige(t, db=-16, cote=0.):                         # une boule de neige qui s'écrase
        pose(t, choc(210, 80, .14, .9), db, cote)
        pose(t + .01, froisse(.16, 60), db - 8, cote)
    # 1. La phrase ; la boule géante part.
    pose(0, choc(140, 42, .34, .2), -12)
    pose(1.2, glisse(300, 900, .4), -23, .4)
    neige(PLANS[1] + .02, -8)
    coup(w(2, 1), -11)
    # 2. La pluie de boules ; elle se relève.
    for i in range(16):
        neige(w(2, 2) + .05 + i * .075, -21 + (i * 7 % 4), .7 * np.sin(i * 2.3))
    pose(w(2, 6) - .1, glisse(320, 900, .2), -24)
    coup(w(2, 6), -10)
    # 3. Lil Puddle ; un studio gratuit ; les jours qui s'arrachent.
    S(PLANS[2], -23, d=.24, de=500, vers=2600)
    coup(w(3, 1), -11, -.2)
    coup(w(3, 4), -10, .2)
    S(w(3, 6) - .05, -24, d=.2, de=500, vers=2400)
    for i in range(5):
        pose(w(3, 6) + .03 + i * .17, papier(.16), -19, .4)
    coup(w(3, 7), -11)
    pose(w(3, 12), plop(660, .18), -16)
    # 4. Cinquante-deux versions de la même intro.
    S(PLANS[3], -23, d=.24, de=400, vers=2400)
    p.compte(PLANS[3], w(4, 1) + .25, 1300, 3000, 26, -29)
    coup(w(4, 1) + .25, -9)
    coup(w(4, 5), -7)
    # 5. La barbe pousse ; le casier du lycée.
    S(PLANS[4], -24, d=.2, de=500, vers=2400)
    pose(PLANS[4] + .1, glisse(300, 760, .8), -27)
    coup(w(5, 1), -14, -.2)
    coup(w(5, 2), -13, .2)
    S(w(5, 4) - .05, -23, d=.2, de=500, vers=2400)
    pose(w(5, 4) + .1, H.metal([(330, 1, 9), (610, .6, 12), (930, .4, 14)], .4), -19, -.4)
    coup(w(5, 9), -11, -.2)
    coup(w(5, 10), -10, .2)
    # 6. Il dort ; le prix lui tombe dessus ; fini vendredi.
    S(PLANS[5], -24, d=.24, de=300, vers=1400)
    for i in range(3):
        pose(PLANS[5] + .2 + .42 * i, glisse(210, 130, .3), -25, .3)
    coup(w(6, 4), -14)
    coup(w(6, 5), -13)
    pose(w(6, 8) - .3, glisse(1500, 380, .28), -24)
    lourd(w(6, 8), -6)
    pose(w(6, 8) + .02, caisse(), -16)
    S(w(6, 11) - .05, -24, d=.18, de=500, vers=2600)
    pose(w(6, 11) + .1, choc(240, 90, .12, .9), -12)
    for i in range(4):
        pose(w(6, 11) + .16 + .08 * i, plop(523 * [1, 1.26, 1.5, 2][i], .13), -20, .3)
    coup(w(6, 13), -10)
    # 7. Sorti ; trois prises ; le clap.
    S(PLANS[6], -23, d=.22, de=500, vers=2600)
    coup(w(7, 3), -9)
    pose(w(7, 3) + .03, eclats(8, .4, f=[2093, 2637, 3136, 4186]), -24, .3)
    p.prises([w(7, 3) + .24, w(7, 4) + .11, w(7, 5) + .1], F.CLAC, TEMPS, w(7, 6))
    # 8. L'inconnu marche, s'arrête, se retourne.
    S(PLANS[7], -23, d=.22, de=500, vers=2400)
    for i in range(4):
        pose(PLANS[7] + .12 + .285 * i, G.pas(.12), -18, -.6 + .2 * i)
    coup(w(8, 5), -9)
    pose(w(8, 7), glisse(700, 240, .3), -24)
    lourd(w(8, 8), -8)
    pose(w(8, 8) + .02, eclats(8, .4, f=[2093, 2637, 3136, 4186]), -23, .3)
    coup(w(8, 10), -10)
    # 9. Les cinquante-deux versions s'envolent.
    S(PLANS[8], -23, d=.24, de=400, vers=2400)
    for i in range(12):
        pose(PLANS[8] + .1 + .13 * i, papier(.14), -25, .7 * np.sin(i * 1.7))
    coup(w(9, 8), -9)
    # 10. Pas content que tu payes ; la dernière boule tombe toute seule ; quinze dollars, les mites.
    S(PLANS[9], -25, d=.24, de=300, vers=1600)
    coup(w(10, 3), -11)
    neige(w(10, 6) + .5, -21, .4)
    S(w(10, 8) - .05, -23, d=.2, de=500, vers=2400)
    pose(w(10, 8), caisse(), -15)
    coup(w(10, 8), -11)
    for i in range(6):
        pose(w(10, 8) + .15 + .12 * i, froisse(.07, 30), -27, .5 * np.sin(i * 2))
    coup(w(10, 10), -10)
    # 11. Plus d'excuses.
    S(PLANS[10], -23, d=.22, de=400, vers=2200)
    coup(w(11, 3), -11)
    lourd(w(11, 5), -8)
    # 12. Le retardataire et sa boule géante ; la phrase revient.
    S(PLANS[11], -23, d=.22, de=500, vers=2400)
    for i in range(3):
        pose(PLANS[11] + .15 + .24 * i, G.pas(.12), -17, .7 - .2 * i)
    lourd(PLANS[11] + .75, -11, .4)
    for i in range(3):
        pose(FIN - .52 + .15 * i, choc(150 + 14 * i, 48, .24, .3), -15 + i)


F.lance(bruitages, sys.argv[1:4] if __name__ == '__main__' else None)
