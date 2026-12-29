"""Le son du reel « BandLab's free studio is shutting down ».

    python3 promo/questions-rap/son-ferme.py <voix-entiere-D.mp3> <emotions-che-type-beat.mp3> <dossier de sortie>

La musique se coupe quand le rideau tombe, quand le compteur dit zéro et quand le label gèle le son ; elle repart sur le mot fort.
À lancer AVANT les images : elle écrit le rythme et l'instant du clap dans temps-ferme.json.
"""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from son_bandlab import *

_T = json.loads((ICI / 'temps-ferme.json').read_text())
_P = _T['appel']['images'] / 30 - _T['duree']
m = lambda p, i: [v[1] for v in _T['mots'] if v[3] == p][i] + (_P if p > 12 else 0)
CLAC = m(12, 3)
b = lambda t: t / TM
F = Film('ferme', 0, 0, b(CLAC),
         [(b(t), r) for t, r in [(0, 32), (m(1, 5), 96), (m(4, 0), 32), (m(5, 1), 32), (m(6, 0), 96), (m(6, 7), 88), (m(7, 0), 32), (m(8, 4), 96), (m(9, 0), 32), (m(9, 7), 96),
                                 (m(10, 0), 32), (m(10, 11), 96), (m(11, 0), 32), (m(11, 5), 96), (m(12, 0), 32), (CLAC, 96), (m(13, 0), 32), (m(14, 2), 96)]],
         [(b(x), b(y)) for x, y in [(m(1, 5) - .22, m(1, 5)), (m(4, 4) - .1, m(5, 1)), (m(6, 5), m(6, 7)), (m(8, 4) - .2, m(8, 4)), (m(9, 7) - .2, m(9, 7)), (m(11, 5) - .25, m(11, 5)),
                                    (CLAC - .2, CLAC), (m(13, 0) - .3, m(13, 0)), (m(14, 2) - .2, m(14, 2))]], 6, pause=(12, 'start.'), couverts=[6.06, 21.82, 36.92])
w, PLANS, FIN = F.w, F.PLANS, F.FIN


def bruitages(p):
    pose, S, coup, lourd = p.pose, p.S, p.coup, p.lourd

    def numero(t, n):                                      # « ONE », « TWO », « THREE » : un ton plus haut à chaque fois
        S(t - .2, -24, d=.2, de=400, vers=2600)
        lourd(t, -11)
        for i in range(3):
            pose(t + .06 * i, plop(392 * 1.122 ** n * [1, 1.5, 2][i], .13), -25, .3 * (i - 1))

    def fond(t, n):                                        # un glaçon fond, un son sort
        pose(t - .05, eclats(6, .4, f=[1568, 2093, 2637, 3136]), -25, .4 * (n - 1))
        pose(t + .3, plop(523 * [1, 1.26, 1.5][n], .16), -20, .4 * (n - 1))

    # 1. Le rideau de fer tombe, l'appli se fissure.
    pose(0, choc(140, 42, .34, .2), -13)
    p.air(w(1, 4), w(1, 5), -24, 200, 1400)
    lourd(w(1, 5), -4)
    pose(w(1, 5), choc(420, 140, .3, .9), -16)
    pose(w(1, 5) + .03, eclats(9, .5, f=[2093, 2637, 3136, 4186]), -23, .4)
    S(w(1, 6) - .05, -24, d=.2, de=400, vers=2200)
    coup(w(1, 8), -10)
    # 2. Tout faux.
    S(PLANS[1], -24, d=.2, de=400, vers=2400)
    coup(w(2, 5), -8)
    # 3. Les glaçons s'empilent.
    a, z = PLANS[2] + .1, w(3, 5)
    for i in range(14):
        pose(a + (z - a) * i / 14, plop(392 * 2 ** (i / 14), .09), -28, .5 * (-1) ** i)
    coup(w(3, 5), -11)
    coup(w(3, 7), -8)
    pose(w(3, 7) + .05, eclats(10, .5, f=[1568, 2093, 2637]), -25)
    # 4. Silence. ZÉRO.
    S(PLANS[3], -26, d=.2, de=400, vers=1600)
    coup(w(4, 4), -14)
    lourd(w(4, 4) + .18, -6)
    pose(w(4, 4) + .18, choc(110, 30, .5, .8), -14)
    # 5. La chose oubliée.
    pose(w(5, 1), glisse(400, 1300, .22), -25)
    coup(w(5, 5), -15)
    coup(w(5, 7), -9)
    # 6. Le label gèle le disque.
    S(PLANS[5], -24, d=.2, de=500, vers=2600)
    pose(w(6, 1), ting(2093, .7), -23)
    p.air(w(6, 3), w(6, 5), -27, 240, 1200)
    pose(w(6, 5), B.glace(), -12, .2)
    lourd(w(6, 5), -9)
    pose(w(6, 7), choc(180, 60, .2, .6), -15)
    # 7. Pas de bruit, pas de sortie.
    S(PLANS[6], -24, d=.2, de=500, vers=2600)
    coup(w(7, 1), -14)
    lourd(w(7, 3), -9)
    pose(w(7, 3) + .02, eclats(7, .4, f=[2093, 2637, 3136]), -24, .4)
    # 8. Un snippet, enterré sous les autres.
    S(PLANS[7], -25, d=.2, de=400, vers=2200)
    coup(w(8, 1), -13)
    a, z = w(8, 4), w(8, 10)
    p.air(a, z, -25, 160, 800)
    for i in range(20):
        pose(a + (z - a) * i / 20, choc(260 - 6 * i, 90, .08, .8), -27, .6 * (-1) ** i)
    lourd(z, -7)
    # 9. Trois choses, et elle mise tout.
    S(PLANS[8], -24, d=.2, de=500, vers=2600)
    coup(w(9, 3), -11)
    coup(w(9, 7), -9)
    for i in range(7):
        pose(w(9, 7) + .05 + .06 * i, ting(1760 + 180 * i, .25), -28, .4 * (-1) ** i)
    pose(w(9, 11) - .1, glisse(300, 1400, .3), -24)
    # 10. UN.
    numero(w(10, 0), 0)
    for i in range(3):
        fond(w(10, i + 1), i)
        pose(w(10, 6) + .13 * i, plop([523, 659, 784][i], .13), -22, .4 * (i - 1))
    lourd(w(10, 11), -8)
    # 11. DEUX.
    numero(w(11, 0), 1)
    lourd(w(11, 5), -8)
    pose(w(11, 5) + .02, ting(2093, .9), -21, .2)
    coup(w(11, 8), -10)
    # 12. Stalak.
    p.prises([PLANS[11] + .02, w(12, 1), w(12, 2) - .05], F.CLAC, F.TM, w(12, 1) - .02, versions=(2, 4, 6))
    # 13. La troisième, à voix basse.
    numero(w(13, 1), 2)
    S(w(13, 3) - .05, -26, d=.2, de=300, vers=1400)
    lourd(w(13, 6), -9)
    # 14. Deux prises, UN clic, le mois se remplit.
    for i in range(2):
        S(PLANS[13] + .1 + .1 * i, -25, d=.16, de=700, vers=3000)
    pose(w(14, 2), tic(2600), -13)
    coup(w(14, 2), -10)
    a, z = w(14, 2) + .4, w(14, 8)
    for i in range(30):
        pose(a + (z - a) * i / 30, plop(392 * 2 ** (i / 15), .08), -29, .5 * (-1) ** i)
    coup(z, -9)
    pose(z, eclats(9, .6, f=[2093, 2637, 3136, 4186]), -23)


F.lance(bruitages, sys.argv[1:4] if __name__ == '__main__' else None)
if __name__ == '__main__' and sys.argv[1:4]:                # le clap des images est celui du son
    f = ICI / 'temps-ferme.json'
    T = json.loads(f.read_text())
    T['rythme']['clac'] = round(CLAC, 4)
    f.write_text(json.dumps(T, ensure_ascii=False))
