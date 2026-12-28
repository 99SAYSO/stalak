"""Le son du reel BandLab n° 2, « The $0 setup to blow up in 2027 ».

    python3 promo/questions-rap/son-j.py <voix-entiere.mp3> <sous-l-eau.mp3> <dossier de sortie>

Chaque ligne du ticket fait le même bruit de caisse. La musique monte avec Steve Lacy et s'ouvre sur l'appli ; elle se retient dans le placard,
monte avec les prises et s'ouvre en grand au clap ; le comptoir qui casse la coupe, et les deux milliards la ramènent. Les huit derniers temps,
sans basse, ramènent au premier : la vidéo tourne en boucle.
"""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from son_bandlab import *

F = Film('j', 1016, 88, 47,
         [(0, 32), (13, 88), (21, 96), (33, 32), (39, 88), (47, 96), (54, 32), (62, 88), (68, 96), (80, 88)],
         [(12.4, 13), (46.6, 47), (53.3, 54), (60.6, 62.4), (66.4, 68), (79.4, 80)], 51)
w, PLANS, TEMPS, FIN = F.w, F.PLANS, F.TEMPS, F.FIN


def bruitages(p):
    pose, S, coup, lourd = p.pose, p.S, p.coup, p.lourd

    def ligne(t, db=-15):                                  # une ligne du ticket : le papier, puis la caisse
        pose(t - .05, papier(.16), db - 5)
        pose(t, caisse(), db, .1)
        pose(t, choc(150, 46, .26, .4), db + 2)
    # 1. La question ; elle claque la touche, le tiroir s'ouvre.
    pose(0, choc(140, 42, .34, .2), -12)
    t0 = w(1, 1) + .12
    pose(t0, choc(170, 60, .2, .8), -10, .2)
    pose(t0 + .03, caisse(), -16, .3)
    coup(w(1, 3), -13)
    coup(w(1, 6), -12)
    # 2. Le studio est dans sa main.
    S(PLANS[1], -23, d=.24, de=500, vers=2600)
    pose(w(2, 2) - .05, glisse(320, 900, .24), -25)
    ligne(w(2, 6))
    # 3. Steve Lacy ; le téléphone bat ; le gâteau tombe.
    S(PLANS[2], -23, d=.24, de=500, vers=2600)
    coup(PLANS[2] + .04, -11, -.2)
    coup(w(3, 1), -9, .2)
    for i in range(int((w(3, 8) - .1 - w(3, 3)) / TEMPS)):
        t = (int(w(3, 3) / TEMPS) + 1 + i) * TEMPS
        pose(t, choc(95, 40, .16, .2), -17)
        pose(t + .12, choc(80, 36, .14, .2), -20)
    coup(w(3, 7), -10)
    S(w(3, 8) - .06, -23, d=.22, de=500, vers=2400)
    lourd(w(3, 10), -8, .3)
    pose(w(3, 10) + .02, eclats(8, .4, f=[2093, 2637, 3136, 4186]), -23, .3)
    # 4. L'appli : les pistes s'empilent ; le micro : elle chante dedans.
    S(PLANS[3], -23, d=.24, de=400, vers=2400)
    for i in range(6):
        pose(w(4, 1) + i / 6.4, plop(392 * [1, 1.125, 1.25, 1.5, 1.68, 2][i], .13), -19, .4 * (-1) ** i)
    ligne(w(4, 3))
    S(w(4, 4) - .05, -23, d=.22, de=500, vers=2400)
    for i in range(6):
        pose(w(4, 6) + .2 * i, plop(587 * [1, 1.26, 1.5, 1.26, 1.68, 2][i], .12), -25, .6 * (-1) ** i)
    ligne(w(4, 11))
    # 5. Le placard : les cintres, puis l'écho étouffé.
    S(PLANS[4], -23, d=.24, de=400, vers=2200)
    for i in range(3):
        pose(PLANS[4] + .05 + .13 * i, G.pas(.12), -19, -.5 + .2 * i)
    pose(w(5, 3), G.cliquetis(9, .3, 1600, 3600), -23)
    ligne(w(5, 3) + .12, -16)
    for i in range(3):
        pose(w(5, 4) + .1 * i + .08, plop(660, .16), -17 - 4 * i, [-.4, .4, 0][i])
    pose(w(5, 6) - .05, glisse(700, 160, .3), -25)
    pose(w(5, 8), choc(120, 34, .3, .15), -9)
    pose(w(5, 8), froisse(.22, 40), -23)
    # 6. L'équipe vidéo ; trois prises ; le clap.
    S(PLANS[5], -23, d=.22, de=500, vers=2600)
    ligne(w(6, 2))
    p.prises([w(6, 3) - .04, w(6, 4) - .04, w(6, 5) - .02], F.CLAC, TEMPS, w(6, 6) - .05)
    # 7. Puddle : non. Le micro en or tombe, le comptoir casse.
    S(PLANS[6], -23, d=.22, de=500, vers=2600)
    coup(PLANS[6] + .02, -12, -.2)
    coup(PLANS[6] + .1, -10, .2)
    coup(w(7, 3), -9, -.3)
    coup(w(7, 7) + .12, -12)
    pose(w(7, 7) + .14, ting(2637, .5), -24)
    tM = w(7, 8)
    pose(tM - .4, glisse(1500, 380, .38), -24, .2)
    lourd(tM, -5, .1)
    pose(tM, H.metal([(196, 1, 6), (392, .7, 8), (587, .5, 10)], .8), -15, .2)
    pose(tM + .02, B.glace(), -13, .2)
    pose(tM + .1, froisse(.6, 130), -17)
    # 8. Silence ; le téléphone se retourne ; le compteur s'affole.
    pose(w(8, 2) - .1, glisse(420, 1000, .22), -25, .3)
    coup(w(8, 2), -13, -.2)
    coup(w(8, 4), -9, .2)
    tB = w(8, 7)
    p.compte(w(8, 5) - .06, tB, 1400, 3400, 22, -29)
    lourd(tB, -5)
    pose(tB, caisse(), -14)
    for i in range(14):
        pose(tB + .06 + .075 * i, ting(2093 * [1, 1.26, 1.5, 2][i * 3 % 4], .3), -28, .7 * np.sin(i * 2.1))
    coup(w(8, 8), -11)
    # 9. Le ticket s'imprime encore ; Kendrick Lamar ; pareil.
    S(PLANS[8], -23, d=.22, de=500, vers=2400)
    a, b = PLANS[8] + .05, w(9, 4)
    for i in range(12):
        pose(a + (b - a) * i / 12, tic(1300 + 40 * i), -26)
    pose(b + .02, caisse(), -16)
    coup(w(9, 6), -10, -.2)
    coup(w(9, 7), -8, .2)
    S(w(9, 8) - .06, -23, d=.22, de=500, vers=2600)
    coup(w(9, 10), -11, -.2)
    coup(w(9, 12), -8, .2)
    # 10. Le total ; la batterie vide.
    S(PLANS[9], -23, d=.2, de=500, vers=2400)
    ligne(PLANS[9] + .1, -13)
    pose(w(10, 3), glisse(520, 200, .4), -24, -.3)
    S(w(10, 4) - .06, -23, d=.2, de=500, vers=2400)
    coup(w(10, 4), -10)
    for i in range(3):
        pose(w(10, 4) + .1 + .35 * i, plop(330, .14), -20, .3)
    # 11. La prise ; la caisse se referme ; la question revient.
    S(PLANS[10], -24, d=.2, de=500, vers=2400)
    pose(w(11, 2), choc(240, 90, .12, .9), -10)
    for i in range(5):
        pose(w(11, 2) + .05 + .08 * i, plop(523 * [1, 1.26, 1.5, 2, 2.52][i], .12), -21)
    pose(FIN - .72, glisse(420, 1000, .22), -26)
    for i in range(3):
        pose(FIN - .5 + .13 * i, choc(150 + 14 * i, 48, .24, .3), -15 + i)
    pose(FIN - .39, choc(130, 60, .16, .7), -14, .3)


F.lance(bruitages, sys.argv[1:4] if __name__ == '__main__' else None)
