"""Le son de la vidéo « Would you post your song 470 times? » (l'histoire de SAINT KID) : la voix, la musique de Stalak et les bruitages.

    python3 promo/questions-rap/son-e.py <voix-entiere.mp3> <emotions-che-type-beat.mp3> <dossier de sortie>

Le mélange (voix devant, le beat d'origine juste baissé, -14 LUFS) est celui de son-a.py ; quelques bruitages viennent de son-b.py et de
son-g.py. La musique (emotions.py) suit l'histoire : elle monte sous la question et tombe sur « SAINT KID did », s'éteint devant la salle
vide ; le refrain part sur « ONE week » ; elle se tait sur « Same song », respire pendant les trois prises, et le refrain retombe avec le
clap ; plus rien quand la lumière s'éteint ; elle remonte avec l'avalanche et tombe sur « MILLION ». La fin (la lumière qui revient,
puis « Comment SNIPPET ») est la montée du début : la vidéo tourne en boucle.
"""
import importlib.util, json, sys
from pathlib import Path
import numpy as np

ICI = Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location('son_g', ICI / 'son-g.py')
G = importlib.util.module_from_spec(spec)
spec.loader.exec_module(G)
A, B, E = G.A, G.B, G.E
SR, choc, ting, eclats, souffle, plop, tic, papier, froisse, glisse, bruit, rampe, secondes, filtre = (getattr(A, n) for n in 'SR choc ting eclats souffle plop tic papier froisse glisse bruit rampe secondes filtre'.split())
glace, vent, ronfle, boing, pas = B.glace, B.vent, G.ronfle, G.boing, G.pas

T = json.loads((ICI / 'temps-e.json').read_text())
FIN, BEAT = E.reperes('e')                         # écrits dans film-e.js
TM = E.T
A.T, A.FIN = T, FIN
i_fin = max(i for i, m in enumerate(T['mots']) if m[0] == 'time.' and m[3] == 5)
A.T_PAUSE, A.PAUSE = T['mots'][i_fin][2] - .02, FIN - T['duree']
CLAC = BEAT                                        # le clap, le mot « cuts » et le refrain tombent ensemble
A.CLAC = A.BEAT = BEAT + 3 * TM                    # la voix se tait : le beat monte, pile sur un temps
MOTS = {p: [A.film(m[1]) for m in T['mots'] if m[3] == p] for p in range(1, 13)}
PLANS = [A.film(v) for v in T['plans']] + [FIN]
w = lambda plan, i: MOTS[plan][i]
A.MOTS, A.PLANS, A.w = MOTS, PLANS, w
A.lire = B.lire_a
T2B, NOIR, T8C = w(2, 7) - .05, w(7, 4) + .1, w(8, 5) - .06
# (début, fin, instant, temps du morceau à cet instant) : la question puis « SAINT KID did » ; juillet et septembre, le refrain sur « ONE week » ;
# les trois prises ; le clap ; l'avalanche ; « MILLION » ; la fin, qui ramène au début
SAINT, SEMAINE, MILLION = w(2, 0), w(4, 7), w(8, 6)
MORCEAUX = [(0, T2B, SAINT, 352), (SEMAINE - 14 * TM, w(5, 0), SEMAINE, 96), (CLAC - 7 * TM, w(5, 13) - .08, CLAC - 7 * TM, 337), (CLAC, w(6, 11), CLAC, 96),
            (MILLION - 6 * TM, MILLION, MILLION, 352), (MILLION, w(11, 0), MILLION, 256), (w(11, 0), FIN, FIN + SAINT, 352)]
COUVERTS = [w(4, 7) + .28, w(4, 8) + .35, w(5, 19) + .05, w(6, 10) + .28]


# ---------- les bruitages en plus ----------
hasard = np.random.default_rng(29)


def grillon(n=3):
    """Un grillon dans une salle vide."""
    s = np.zeros(int((n * .2 + .1) * SR))
    for i in range(n):
        t = secondes(.13)
        q = np.sin(2 * np.pi * 4350 * t) * (.5 + .5 * np.sin(2 * np.pi * 46 * t - 1.5)) * np.sin(np.pi * t / .13)
        a = int(i * .2 * SR)
        s[a:a + len(q)] += q
    return s / np.abs(s).max()


def eteint(d=.7, f0=520, f1=70):
    """Tout s'éteint : le courant qui tombe."""
    t = secondes(d)
    p = 2 * np.pi * np.cumsum(f1 + (f0 - f1) * (1 - t / d) ** 2) / SR
    return rampe((np.sin(p) + .35 * np.sin(2 * p) + .2 * np.sin(3 * p)) * np.interp(t, [0, .04, d], [0, 1, .1]), .004, .06) / 1.4


def gronde(d, montee=.5):
    """L'avalanche : un grondement qui enfle, avec des paquets de neige dedans."""
    v = []
    for _ in range(2):
        s = 1.2 * bruit(d, 30, 130) + .7 * bruit(d, 130, 520) + .22 * bruit(d, 520, 2600)
        for _ in range(int(d * 16)):
            q = choc(hasard.uniform(70, 120), 34, .22, .5) * hasard.uniform(.2, .8)
            a = int(hasard.uniform(0, max(.01, d - .25)) * SR)
            s[a:a + len(q)] += q[:len(s) - a]
        v.append(s)
    s = np.stack(v, 1)
    u = np.arange(len(s)) / SR
    return s / np.abs(s).max() * np.interp(u, [0, montee, max(montee + .01, d - .4), d], [.05, 1, .8, 0])[:, None]


def interrupteur():
    """Le gros interrupteur : clac."""
    s = np.zeros(int(.3 * SR))
    for a, q, g in ((0, tic(620), 1), (.012, tic(1400), .6), (0, choc(210, 70, .2, .4), .9)):
        i = int(a * SR)
        s[i:i + len(q)] += g * q[:len(s) - i]
    return s / np.abs(s).max()


def bruitages(n):
    piste = np.zeros((n + SR * 2, 2))

    def pose(t, s, db, cote=0., cale=False):
        """cote : -1 à gauche, 1 à droite. cale : c'est le plus fort du son, pas son début, qui tombe sur t."""
        s = s if s.ndim == 2 else np.stack([s * np.sqrt((1 - cote) / 2), s * np.sqrt((1 + cote) / 2)], 1) * 1.2
        a = int(t * SR) - (int(np.abs(s).sum(1).argmax()) if cale else 0)
        s = s[max(0, -a):]
        a = max(0, a)
        piste[a:a + len(s)] += s * 10 ** (db / 20)

    S = lambda t, db=-21, **k: pose(t, souffle(**k), db, cale=True)
    coup = lambda t, db=-13, cote=0.: pose(t, choc(140, 42, .32, .5), db, cote)          # une grosse lettre qui tombe

    def compte(a, b, k0=1500, k1=2800, nb=24, db=-31):         # un compteur qui grimpe
        for k in np.linspace(0, 1, nb):
            pose(a + (b - a) * k ** .8, tic(k0 + (k1 - k0) * k), db + 3 * k)

    # 1. La question devant le mur allumé ; il sursaute sur « 470 times ».
    pose(.02, ting(2349, .7), -20)
    pose(.08, eclats(12, 1.4, f=[1568, 2093, 2637, 3136]), -30, .2)
    # Un mot du titre, un coup (comme MOTS dans film-e.js) ; « 470 » compte pendant que la voix le dit, puis claque.
    pose(.1, choc(140, 42, .34, .2), -13)
    for t, db in ((w(1, 1) + .03, -22), (w(1, 2) + .02, -21), (w(1, 3), -20), (w(1, 4), -19), (w(1, 5), -17), (w(1, 9), -13)):
        pose(t, choc(160, 50, .2, .3), db)
    compte(w(1, 5), w(1, 8) + .18, 1500, 3000, 22, -31)
    pose(w(1, 8) + .22, choc(140, 42, .32, .5), -14)
    pose(w(1, 8) + .22, ting(2637, .6), -24, .2)
    pose(w(1, 9) + .02, eclats(9, .3, f=[2093, 2637, 3136, 4186]), -25)
    # 2. SAINT KID ; un mois, deux mois, trois mois : le mur s'éteint. La salle vide, le vent, une boule qui roule, un grillon.
    S(PLANS[1], -25, d=.26, de=400, vers=2200)
    coup(w(2, 0), -11, -.2)
    coup(w(2, 1), -9, .2)
    pose(w(2, 1) + .02, ting(2637, .5), -23)
    for i, a in enumerate((w(2, 4), w(2, 5), w(2, 6))):
        pose(a - .02, papier(.14), -19, -.3 + .3 * i)
        pose(a, choc(170 - 16 * i, 60, .16, .3), -17, -.3 + .3 * i)
    pose(w(2, 6) - .06, eteint(.62), -18)
    for i in range(14):
        pose(w(2, 3) + .075 * i, tic(2300 - 110 * i), -29 + .4 * i, .7 * np.sin(i * 2.1))
    v = vent(PLANS[2] - T2B + .1, 240, 800)
    u = np.arange(len(v)) / SR
    pose(T2B - .05, v * np.interp(u, [0, .2, PLANS[2] - T2B - .1, PLANS[2] - T2B + .1], [0, 1, 1, 0])[:, None], -21)
    for i in range(3):
        pose(T2B + .14 + .27 * i, froisse(.12, 26), -26, .7 - .7 * i)
    pose(w(2, 9) + .16, grillon(2), -24, .5)
    # 3. Juillet : vingt-six boules sur l'écran, un son qui monte ; la loupe, 204.
    coup(w(3, 0), -10)
    S(PLANS[2], -24, d=.28, de=500, vers=2400)
    a0, a1 = w(3, 4) + .16, w(3, 7) + .16
    for i in range(26):
        a = a0 + (a1 - a0) * i / 25
        pose(a, plop(300 + 22 * i, .09), -28 + i * .1, .35)
        pose(a, choc(190, 90, .07, .6), -28, .35)
    pose(a1 + .01, choc(140, 40, .3, .5), -13)
    pose(a1 + .03, ting(2637, .5), -23, .3)
    tl = w(3, 9)
    S(tl - .02, -21, d=.26, de=600, vers=2800)
    pose(tl + .08, ting(2093, .5), -22, -.2)
    pose(w(3, 12), glisse(360, 170, .3), -22)
    # 4. Septembre : le canon, treize coups en une seconde et demie ; les sept colonnes ; la caméra monte jusqu'à quinze.
    coup(w(4, 0), -10)
    pose(w(4, 0) + .02, eclats(5, .24, f=[2093, 2637, 3322]), -28)
    for i in range(13):
        a = w(4, 1) - .06 + .112 * i
        pose(a, choc(120, 40, .13, .7), -17, -.1)
        pose(a, bruit(.05, 400, 2400) * np.exp(-secondes(.05) * 70), -25, -.1)
        pose(a + .3, froisse(.12, 30), -25, .7 * (-1) ** i)
        pose(a + .3, plop(260 + 20 * (i % 5), .08), -26, .7 * (-1) ** i)
    pose(w(4, 4) + .1, choc(140, 40, .3, .5), -13)
    t0 = w(4, 6) - .08
    for r in range(16):                                         # les boules s'empilent : une gamme qui grimpe
        a = t0 + .19 + .048 * r
        pose(a, plop(262 * 2 ** ([0, 2, 4, 7, 9][r % 5] / 12 + r // 5), .1), -22 - .4 * r, -.5 + r / 16)
        pose(a, tic(1500 + 60 * r), -27, .5 - r / 16)
    coup(w(4, 6), -11, -.2)
    coup(w(4, 7), -9, .2)
    S(w(4, 9) - .1, -24, d=.24, de=500, vers=2400)
    pose(w(4, 9) - .1, glisse(300, 1300, w(4, 12) - w(4, 9) + .06), -25)
    for r in range(15):
        pose(w(4, 9) + (w(4, 12) - w(4, 9)) * r / 15, tic(1300 + 90 * r), -26 + .2 * r)
    coup(w(4, 12), -9)
    pose(w(4, 12) + .03, ting(2637, .6), -20, .3)
    # 5. La même chanson, un décor par demi-temps ; ses trois prises, le clap, puis une vidéo neuve tous les deux temps.
    for i, a in enumerate((PLANS[4], CLAC - 7 * TM, CLAC - 6.5 * TM, CLAC - 6 * TM)):
        pose(a, choc(150 + 8 * i, 46, .24, .4), -13)
        S(a, -24, d=.16, de=700, vers=3000)
        pose(a, tic(2400 + 200 * i), -21)
    for i, a in enumerate((w(5, 7), w(5, 7) + .2, w(5, 8))):
        pose(a, plop([523, 659, 784][i], .16), -16 - 2 * i, [-.5, 0, .5][i])
    pose(w(5, 7) - .04, froisse(.16, 40), -23)
    pose(w(5, 10), eclats(4, .16, f=[2093, 2637, 3136, 4186]), -21)
    S(CLAC, -25, d=.26, de=400, vers=3000, sommet=.9)
    pose(CLAC, A.claquoir(), -8)
    for i, a in enumerate((CLAC + 2 * TM, CLAC + 4 * TM, CLAC + 5.5 * TM)):
        S(a, -20 + i, d=.24, de=500, vers=3200, sommet=.85)
        pose(a, tic(2600), -17 + 2 * i)
        pose(a + .02, ting([2093, 2637, 3136][i], .5), -24, .4)
    # 6. Octobre : elle atterrit, la semaine de la sortie, le compteur grimpe à 470… et un bonhomme dort dans la salle.
    tp = PLANS[5] + .3
    pose(PLANS[5] - .05, glisse(1100, 300, .35), -23)
    coup(w(6, 0), -12)
    pose(tp, choc(100, 30, .5, .5), -10)
    pose(tp, froisse(.4, 110), -16)
    coup(w(6, 1), -11, -.2)
    coup(w(6, 2), -10, .2)
    a0, a1 = w(6, 4), w(6, 8) + .12
    compte(a0, a1, 1300, 3200, 30, -28)
    pose(a0, glisse(260, 1500, a1 - a0), -27)
    pose(a1, choc(130, 36, .42, .5), -13)
    pose(a1 + .02, ting(2093, .7), -21)
    t6b = w(6, 9) - .05
    v = vent(w(7, 0) - t6b, 240, 800)
    u = np.arange(len(v)) / SR
    pose(t6b, v * np.interp(u, [0, .2, w(7, 0) - t6b - .15, w(7, 0) - t6b], [0, 1, 1, 0])[:, None], -23)
    pose(t6b + .06, ronfle(.9), -22, -.1)
    pose(w(6, 11), choc(120, 34, .42, .4), -12, -.2)
    pose(w(6, 12), choc(100, 28, .55, .4), -10, .2)
    # 7. Tout le monde s'en va ; l'interrupteur ; le noir, deux yeux qui clignent.
    for i in range(9):
        pose(PLANS[6] + .05 + .125 * i, pas(.11), -23 - .5 * i, -.3 - .05 * i)
    S(w(7, 3), -26, d=.24, de=500, vers=2200)
    pose(NOIR - .02, interrupteur(), -11, .3)
    pose(NOIR, eteint(.3, 400, 60), -19)
    pose(NOIR + .14, plop(700, .06), -24, .1)
    pose(NOIR + .24, plop(900, .06), -24, .1)
    # 8. La boule brille ; il la reprend ; il la lance sur la montagne ; un silence ; l'avalanche.
    pose(PLANS[7] + .02, ting(1568, 1.0), -22)
    pose(PLANS[7] + .05, eclats(6, .7, f=[1568, 2093, 2349, 3136]), -30)
    S(w(8, 1) + .04, -22, d=.24, de=500, vers=2600)
    pose(w(8, 1) + .1, choc(150, 48, .22, .4), -15)
    coup(w(8, 2), -9)
    to, ti = w(8, 3), w(8, 4) + .1
    S(to, -19, d=.24, de=600, vers=3200)
    coup(to, -12, -.2)
    coup(w(8, 4), -10, .2)
    pose(to + .02, glisse(1700, 640, ti - to), -23, .3)
    pose(ti, choc(92, 30, .4, .3), -15, .5)
    pose(ti + .02, froisse(.3, 60), -20, .5)
    pose(T8C - .24, gronde(PLANS[8] - T8C + .34, .8), -11)
    ta = w(8, 7) + .02
    compte(w(8, 5) + .05, ta, 1200, 3400, 34, -28)
    pose(ta, choc(110, 30, .55, .6), -10)
    pose(ta + .02, ting(2093, .9), -18)
    pose(ta + .02, ting(2637, .9), -22, .4)
    pose(ta, A.foule(PLANS[8] - ta + .5), -23)
    # 9. Trois jours, trois pages ; elle surfe ; un deuxième post tombe.
    for i in range(3):
        a = w(9, i)
        pose(a - .02, papier(.12), -20)
        pose(a, choc(170, 62, .18, .5), -14)
    v = vent(PLANS[9] - PLANS[8] + .1, 400, 1800)
    u = np.arange(len(v)) / SR
    pose(PLANS[8], v * np.interp(u, [0, .1, PLANS[9] - PLANS[8] - .1, PLANS[9] - PLANS[8] + .1], [0, 1, 1, 0])[:, None], -23)
    td = w(9, 3)
    pose(td - .3, glisse(1500, 420, .3), -24, .4)
    pose(td, choc(105, 30, .5, .6), -8)
    pose(td, froisse(.4, 110), -17, .3)
    pose(td + .3, boing(150, .3), -22, .3)
    coup(w(9, 5), -8)
    pose(w(9, 5) + .02, ting(2637, .7), -20, .2)
    # 10. La boule tremble, s'ouvre : la même est dedans. La salle se remplit ; la rose s'en va ; « one more post ».
    S(PLANS[9], -22, d=.26, de=400, vers=2600)
    pose(PLANS[9] + .04, bruit(w(10, 3) - PLANS[9] - .06, 90, 200) * np.linspace(.2, 1, len(secondes(w(10, 3) - PLANS[9] - .06))) * (.6 + .4 * np.sin(2 * np.pi * 14 * secondes(w(10, 3) - PLANS[9] - .06))), -20)
    pose(w(10, 3), glace(), -12)
    coup(w(10, 3), -10, -.2)
    pose(w(10, 3) + .05, ting(3136, .7), -20)
    coup(w(10, 4), -8, .2)
    pose(w(10, 4) + .02, eclats(8, .3, f=[2093, 2637, 3136, 4186]), -24)
    t10 = w(10, 5) - .05
    S(t10, -24, d=.24, de=500, vers=2200)
    for i in range(16):
        pose(t10 + .02 + .05 * i, plop(380 + 40 * (i * 7 % 9), .08), -28, .8 * np.sin(i * 2.3))
    pose(w(10, 9) - .02, plop(440, .16), -16, .5)
    S(w(10, 10) + .16, -25, d=.26, de=600, vers=3000)
    pose(w(10, 10) + .08, glisse(500, 1600, .34), -29, .6)
    for i, db in ((13, -12), (14, -11), (15, -7)):
        coup(w(10, i), db)
    pose(w(10, 13) - .1, A.foule(PLANS[10] - w(10, 13) + .16), -22)
    pose(w(10, 15) + .02, ting(2637, .6), -21)
    # 11. Clac, la lumière ; il tend sa boule à Lil Puddle, qui n'en revient pas. 12. L'appel : le bas du mur se rallume.
    tc, td, tr = w(11, 2) - .04, w(11, 4) - .06, w(11, 6) - .04
    pose(PLANS[10] + .02, plop(700, .06), -25)
    pose(tc - .01, interrupteur(), -13, .3)
    pose(tc + .01, glisse(90, 520, .3), -23)
    pose(tc + .03, ting(2349, .6), -24)
    pose(tc + .08, boing(190, .3), -22, -.4)
    S(td + .16, -25, d=.26, de=500, vers=2200)
    pose(tr, plop(560, .16), -17, -.3)
    pose(tr + .06, eclats(6, .4, f=[1568, 2093, 2637, 3136]), -26, -.3)
    for i in range(10):
        pose(PLANS[11] + .04 + .05 * i, tic(1300 + 110 * i), -29, .7 * np.sin(i * 2.1))
    G.appel(pose, w, 12)
    return piste[:n]


A.musique, A.bruitages = E.musique('e', MORCEAUX, A.lire, COUVERTS), bruitages
if __name__ == '__main__':
    A.main(*sys.argv[1:4])
