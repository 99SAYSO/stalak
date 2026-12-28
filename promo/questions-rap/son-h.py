"""Le son de la vidéo « What does a rap manager actually do? » : la voix, la musique de Stalak et les bruitages.

    python3 promo/questions-rap/son-h.py <voix-entiere.mp3> <sous-l-eau.mp3> <dossier de sortie>

Le mélange (voix devant, mélodie voilée loin derrière, basse présente, -14 LUFS) est celui de son-a.py ; quelques bruitages viennent de
son-b.py et de son-g.py. La musique suit l'histoire : elle se tait sur « except rap » et repart avec Lil Puddle ; elle monte pendant les
« yes » et tombe avec l'arrivée du manager ; coupée net par « whoa », elle revient sur « No » ; elle monte pendant les trois prises et
tombe pile sur le clap ; elle s'éteint quand le coffre claque, repart avec les vingt pour cent, tombe sur « TWENTY thousand », et se tait
encore devant le zéro et devant « YEARS ». Les huit derniers temps, sans basse, ramènent au premier : la vidéo tourne en boucle.
"""
import importlib.util, json, sys
from pathlib import Path
import numpy as np

ICI = Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location('son_g', ICI / 'son-g.py')
G = importlib.util.module_from_spec(spec)
spec.loader.exec_module(G)
A, B = G.A, G.B
SR, choc, ting, eclats, souffle, plop, tic, papier, froisse, caisse, glisse, bruit, rampe, secondes = (getattr(A, n) for n in 'SR choc ting eclats souffle plop tic papier froisse caisse glisse bruit rampe secondes'.split())
vent, boing, crisse, explose, cliquetis = B.vent, G.boing, G.crisse, G.explose, G.cliquetis

T = json.loads((ICI / 'temps-h.json').read_text())
FIN, BATTEMENTS = 1338 / 30, 116                   # comme dans film-h.js
TEMPS = FIN / BATTEMENTS
A.T, A.FIN, A.BATTEMENTS, A.TEMPS = T, FIN, BATTEMENTS, TEMPS
i_fin = next(i for i, m in enumerate(T['mots']) if m[0] == 'beat.' and m[3] == 8)
A.T_PAUSE, A.PAUSE = T['mots'][i_fin][2] - .02, FIN - T['duree']
A.CLAC = A.BEAT = CLAC = 61 * TEMPS                # le clap, le mot « cuts » et le départ du beat tombent ensemble ; en grand quand la voix se tait
# (temps du film, temps du morceau) : 32 = le couplet, 88 = huit temps sans basse qui montent, 96 = le refrain. Les reprises tombent sur
# une grosse caisse (32, 35, 37, 96) et gardent les mesures de quatre temps : la caisse claire ne se décale jamais pendant qu'on l'entend.
A.MORCEAUX = [(0, 32), (9, 32), (21, 88), (29, 96), (37, 32), (53, 88), (61, 96), (71, 88), (81, 37), (84, 88), (92, 96), (99, 35), (108, 88)]
A.SANS_BASSE = []

MOTS = {p: [A.film(m[1]) for m in T['mots'] if m[3] == p] for p in range(1, 15)}
PLANS = [A.film(v) for v in T['plans']] + [FIN]
w = lambda plan, i: MOTS[plan][i]
A.MOTS, A.PLANS, A.w = MOTS, PLANS, w
A.lire = B.lire_a
# Les coupes à l'intérieur des scènes, comme dans film-h.js.
T4B, T5B, T6B, T6C, T7B = w(4, 3) - .06, w(5, 4) - .04, w(6, 4) - .05, w(6, 7) - .05, w(7, 8) - .06
T8B, T9B, T9C, T10B, T11B = w(8, 5) - .05, w(9, 8) - .06, w(9, 14) - .05, w(10, 4) - .05, w(11, 6) - .06
T12B, T13B = w(12, 8) - .05, w(13, 7) - .05
# en temps du film : « except rap » ; « whoa », jusqu'à « No » ; avant « noise » ; avant le clap ; avant la chute du label ;
# du coffre qui claque aux poches vides ; devant le zéro ; « YEARS »
SILENCES = [(6.4, 9), (33.1, 37), (52, 53.5), (60.6, 61), (69.4, 71), (76.05, 81), (96, 99), (109.2, 111)]


def musique(f, n):
    melodie, basse = G.musique_a(f, n)
    t = np.arange(n) / SR / TEMPS
    k = np.ones(n)
    for a, b in SILENCES:
        k *= np.interp(t, [a - .06, a, b - .008, b - .002], [1, 0, 0, 1])
    k *= np.interp(np.arange(n) / SR, [CLAC - .01, CLAC, 63 * TEMPS - .03, 63 * TEMPS - .004], [1, .2, .2, 1])     # les derniers mots passent, puis la musique prend toute la place, pile sur un temps
    return melodie * k[:, None], basse * k[:, None]


# ---------- les bruitages en plus ----------
hasard = np.random.default_rng(31)


def sonne(d=.6, f=1400, tour=22):
    """Un téléphone qui sonne : deux notes qui se relaient très vite, par paquets."""
    t = secondes(d)
    haut = (np.sin(2 * np.pi * tour * t) > 0).astype(float)
    k = np.convolve(haut, np.ones(60) / 60, 'same')
    p = 2 * np.pi * np.cumsum(f * (1 + .25 * k)) / SR
    s = (np.sin(p) + .3 * np.sin(2 * p) + .14 * np.sin(3 * p)) * np.interp(t % .5, [0, .01, .36, .39, .5], [0, 1, 1, 0, 0])
    return rampe(s, .004, .03) / 1.4


def vibre(d=.45):
    """Un téléphone qui vibre sur la glace."""
    t = secondes(d)
    s = np.tanh(3 * np.sin(2 * np.pi * 168 * t)) * (.75 + .25 * np.sin(2 * np.pi * 31 * t)) + .5 * bruit(d, 900, 3600) * np.maximum(0, np.sin(2 * np.pi * 168 * t)) ** 3
    return rampe(s / np.abs(s).max(), .01, .04)


def metal(partiels, d, frappe=.8):
    """Une plaque de métal qu'on frappe : des notes qui ne vont pas ensemble, et le coup."""
    t = secondes(d)
    s = sum(a * np.sin(2 * np.pi * f * t + i) * np.exp(-t * q) for i, (f, a, q) in enumerate(partiels))
    q = bruit(.05, 500, 6000) * np.exp(-secondes(.05) * 90)
    s[:len(q)] += frappe * q
    return rampe(s / np.abs(s).max(), .001, .04)


def couvercle():
    """Le couvercle de la poubelle, et son petit rebond."""
    une = metal([(412, 1, 16), (686, .8, 19), (1130, .7, 24), (1745, .5, 30), (2620, .35, 38)], .34)
    s = np.zeros(int(.5 * SR))
    s[:len(une)] += une
    for a, g in ((.11, .4), (.17, .18)):
        i = int(a * SR)
        s[i:i + len(une)] += g * une[:len(s) - i]
    return s / np.abs(s).max()


def porte_coffre():
    """La porte du coffre : une masse d'acier, puis le verrou."""
    s = np.zeros(int(1.1 * SR))
    for a, q, g in ((0, choc(96, 28, .7, .9), 1.3), (0, metal([(118, 1, 5), (203, .8, 6), (347, .6, 8), (561, .4, 10), (902, .25, 14)], 1.), .9), (.1, tic(700), .5), (.15, choc(320, 150, .08, .8), .5)):
        i = int(a * SR)
        s[i:i + len(q)] += g * q[:len(s) - i]
    return s / np.abs(s).max()


def roue(d=.6, n=13):
    """La roue du coffre : des crans de plus en plus lents."""
    s = np.zeros(int((d + .06) * SR))
    for i in range(n):
        a, q = int(d * (i / n) ** 1.5 * SR), choc(420, 200, .04, .8)
        q[:round(.02 * SR)] += tic(1500 - 40 * i)
        s[a:a + len(q)] += q * (1 - .5 * i / n)
    return s / np.abs(s).max()


def mite(d=.6):
    """Une mite : deux ailes de papier."""
    t = secondes(d)
    s = bruit(d, 700, 3800) * np.maximum(0, np.sin(2 * np.pi * (27 * t + 5 * t * t))) ** 2
    return rampe(s / np.abs(s).max(), .02, .12)


def touche(f):
    """Une touche de calculatrice : le bip et le plastique."""
    t = secondes(.11)
    s = .6 * np.tanh(2 * np.sin(2 * np.pi * f * t)) * np.interp(t, [0, .004, .07, .11], [0, 1, .8, 0])
    c = choc(230, 110, .09, .8)
    s[:len(c)] += c[:len(s)]
    return s / np.abs(s).max()


def larsen(d=.34, f=1850):
    """Le micro qui siffle d'avoir pris un coup."""
    t = secondes(d)
    p = 2 * np.pi * np.cumsum(f * (1 + .012 * np.sin(2 * np.pi * 6 * t) + .05 * t)) / SR
    return (np.sin(p) + .2 * np.sin(2 * p)) * np.interp(t, [0, .3 * d, .7 * d, d], [0, 1, .7, 0]) / 1.2


def disque(d=.2):
    """Le disque qu'on arrête de la main."""
    t = secondes(d)
    f = 1500 * (1 - t / d) ** 1.6 + 140
    p = 2 * np.pi * np.cumsum(f) / SR
    s = np.sin(p) + .5 * np.sin(2.01 * p) + .8 * bruit(d, 600, 4200)
    return rampe(s / np.abs(s).max() * np.interp(t, [0, .15 * d, d], [.6, 1, .1]), .003, .02)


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
    lourd = lambda t, db=-8, cote=0.: pose(t, choc(90, 27, .55, .6), db, cote)           # Mister Twenty qui se pose

    def compte(a, b, k0=1500, k1=2800, nb=24, db=-31):         # un compteur qui grimpe
        for k in np.linspace(0, 1, nb):
            pose(a + (b - a) * k ** .8, tic(k0 + (k1 - k0) * k), db + 3 * k)

    def air(a, b, db, de=240, vers=800):                       # le vent, entre deux instants
        v = vent(b - a + .05, de, vers)
        u = np.arange(len(v)) / SR
        pose(a, v * np.interp(u, [0, .15, b - a - .1, b - a + .02], [0, 1, 1, 0])[:, None], db)

    # 1. La question devant le tas de téléphones qui sonnent.
    pose(0, choc(140, 42, .34, .2), -12)
    pose(0, sonne(1.9, 1400), -30, -.4)
    pose(.25, sonne(1.6, 1760, 19), -33, .5)
    pose(.98, vibre(.5), -27, .3)
    for i, db in ((3, -17), (5, -14), (6, -16)):
        pose(w(1, i), choc(160, 50, .2, .3), db)
    # 2. Il tombe du plafond ; « EXCEPT », le micro descend ; « RAP » : le micro dans l'objectif, et il siffle.
    ta = PLANS[1] + .1
    pose(PLANS[1] - .14, glisse(1500, 260, .24), -24)
    lourd(ta, -7)
    pose(ta, froisse(.35, 100), -17)
    pose(ta + .02, ting(1568, .5), -26)
    pose(w(2, 1) - .12, glisse(420, 1100, .16), -25, .2)
    coup(w(2, 1), -12)
    pose(w(2, 2), choc(128, 34, .5, .9), -6)
    pose(w(2, 2) + .05, larsen(.3), -28, .2)
    # 3. LIL PUDDLE ; le compteur grimpe jusqu'à cent mille.
    S(PLANS[2], -23, d=.26, de=500, vers=2600)
    coup(w(3, 0), -11, -.2)
    coup(w(3, 1), -8, .2)
    pose(w(3, 1) + .08, boing(230, .26), -24)
    a0, a1 = w(3, 3), w(3, 7) + .3
    compte(a0, a1, 1300, 3300, 34, -28)
    pose(a0, glisse(260, 1500, a1 - a0), -27)
    pose(a1, choc(130, 36, .42, .5), -13)
    pose(a1 + .02, ting(2093, .7), -21)
    coup(w(3, 8), -10)
    pose(w(3, 8) + .02, eclats(7, .3, f=[2093, 2637, 3136, 4186]), -25)
    pose(w(3, 8) + .38, froisse(.16, 40), -23)
    # 4. Il pleut des téléphones ; trois gros appels ; « yes, yes, YES! ».
    S(PLANS[3], -22, d=.24, de=500, vers=2800)
    pose(PLANS[3] + .02, cliquetis(56, 1.1, 700, 2000), -20, -.35)
    pose(PLANS[3] + .06, cliquetis(56, 1.1, 900, 2400), -20, .35)
    for i, (f, tour) in enumerate(((1400, 22), (1760, 19), (1180, 24), (1560, 21))):
        pose(PLANS[3] + .12 + .24 * i, sonne(T4B - PLANS[3] - .12 - .24 * i, f, tour), -33 + i, [-.6, .6, -.2, .3][i])
    pose(w(4, 2) + .1, vibre(.3), -28, -.2)
    for i, (m, cote) in enumerate(((4, -.5), (6, 0.), (8, .5))):
        pose(w(4, m), choc(112, 32, .42, .7), -9, cote)
        pose(w(4, m) + .06, sonne(.36, [1400, 1180, 1760][i], [22, 24, 19][i]), -24, cote)
    pose(w(4, 11), tic(900), -18)
    for i, db in ((12, -12), (13, -11), (14, -7)):
        pose(w(4, i), choc(150, 44, .3, .7), db, [-.3, .3, 0][i - 12])
        pose(w(4, i) + .02, ting([1568, 2093, 2637][i - 12], .4), -23)
    pose(w(4, 14) + .03, eclats(9, .35, f=[2093, 2637, 3136, 4186]), -24)
    # 5. Mister Twenty arrive en glissade ; il lui ferme le bec ; « whoa, whoa, whoa » : le disque s'arrête.
    tm = w(5, 2)
    pose(PLANS[4] - .04, crisse(tm - PLANS[4]), -25, .2)
    pose(PLANS[4] - .04, froisse(tm - PLANS[4], 110), -19, .2)
    lourd(tm, -7)
    pose(tm + .02, froisse(.24, 60), -18)
    coup(w(5, 3), -8, .1)
    pose(w(5, 3) + .02, ting(2637, .6), -25)
    S(T5B, -23, d=.22, de=500, vers=2400)
    pose(T5B + .14, choc(200, 82, .13, .3), -13)
    pose(33.1 * TEMPS - .1, disque(.2), -15)
    for i, db in ((5, -12), (6, -11), (7, -8)):
        coup(w(5, i), db, [-.3, .3, 0][i - 5])
    # 6. Le chapeau tombe sur sa tête, puis à la poubelle ; l'étiquette double ; le contrat se déroule sous la loupe.
    th, tn = w(6, 1), w(6, 3)
    pose(PLANS[5], glisse(900, 340, .14), -26)
    pose(th, boing(260, .26), -20)
    coup(th, -13, -.2)
    coup(w(6, 2), -12, .2)
    S(tn - .1, -20, d=.22, de=600, vers=3000)
    coup(tn, -6)
    pose(tn + .12, couvercle(), -13, .5)
    S(T6B, -24, d=.22, de=500, vers=2400)
    coup(w(6, 5), -11)
    pose(w(6, 6), papier(.16), -18, .3)
    pose(w(6, 6) + .2, caisse(), -17, .3)
    pose(w(6, 6) + .2, choc(150, 48, .24, .4), -13, .3)
    S(T6C, -24, d=.22, de=500, vers=2400)
    tl = w(6, 9)
    pose(tl - .25, froisse(1.0, 150), -20)
    pose(tl - .25, glisse(1300, 240, 1.0), -31)
    for i in range(7):
        pose(tl - .2 + .13 * i, papier(.11), -24, .4 * (-1) ** i)
    coup(tl, -11)
    pose(w(6, 14), ting(3136, .5), -26, -.2)
    # 7. Trois fiches au mur : studio, interview, show ; puis il prend son souffle, et la porte s'envole.
    S(PLANS[6], -23, d=.24, de=500, vers=2400)
    for i, m in enumerate((3, 5, 7)):
        a, cote = w(7, m), [-.5, 0., .5][i]
        pose(a - .02, papier(.12), -18, cote)
        pose(a, choc(170 - 10 * i, 58, .2, .5), -10 + i, cote)
        pose(a + .05, tic(1000 + 120 * i), -18, cote)
    S(T7B, -23, d=.24, de=500, vers=2400)
    tb = w(7, 12)
    pose(w(7, 11) - .02, souffle(tb - w(7, 11) - .02, 380, 1500, .9), -16)
    pose(tb, explose(1.), -9)
    coup(tb, -7)
    pose(tb + .04, eclats(16, .6, f=[1047, 1319, 1568, 2093, 2637]), -20)
    # 8. Ses trois prises, un décor à la fois ; le clap ; une vidéo neuve tous les deux temps ; le téléphone sonne.
    for i, a in enumerate((PLANS[7], 56 * TEMPS, 57 * TEMPS)):
        pose(a, choc(150 + 8 * i, 46, .24, .4), -13)
        S(a, -24, d=.16, de=700, vers=3000)
        pose(a, tic(2400 + 200 * i), -21)
    for i, a in enumerate((T8B + .08, T8B + .2, T8B + .32)):
        pose(a, plop([523, 659, 784][i], .16), -16 - 2 * i, [-.5, 0, .5][i])
    pose(w(8, 6), eclats(4, .16, f=[2093, 2637, 3136, 4186]), -23)
    S(CLAC, -25, d=.24, de=400, vers=3000, sommet=.9)
    pose(CLAC, A.claquoir(), -8)
    for i, k in enumerate((63, 65)):
        S(k * TEMPS, -20 + i, d=.24, de=500, vers=3200, sommet=.85)
        pose(k * TEMPS, tic(2600), -17 + 2 * i)
    for i in range(8):
        pose(62.5 * TEMPS + .05 * i, plop(523 * [1, 1.26, 1.5, 2, 2.52, 3, 4, 5][i], .1), -26, .6 * np.sin(i * 2))
    for i, k in enumerate((64, 65, 66)):
        pose(k * TEMPS, plop([392, 494, 587][i], .16), -15, [-.6, .6, .5][i])
        pose(k * TEMPS + .03, sonne(.34, [1400, 1560, 1760][i], [22, 21, 19][i]), -21, [-.6, .6, .5][i])
    # 9. « MANAGER » ; le label s'écrase ; il paie, il prend la musique, et le coffre claque.
    S(PLANS[8], -24, d=.24, de=400, vers=2200)
    coup(w(9, 3), -10)
    te = w(9, 7)
    pose(te - .3, glisse(1600, 380, .3), -23, .3)
    pose(te, choc(84, 25, .7, .8), -5)
    pose(te, explose(.8), -14)
    pose(te + .02, froisse(.45, 130), -16, .2)
    S(T9B, -24, d=.24, de=500, vers=2400)
    pose(w(9, 10), papier(.18), -16, .3)
    coup(w(9, 10), -12, .3)
    pose(w(9, 10) + .03, eclats(5, .22), -26, .3)
    coup(w(9, 12), -14, -.2)
    coup(w(9, 13), -12, .2)
    pose(w(9, 13), glisse(700, 1400, .26), -25, .2)
    pose(w(9, 13) + .26, plop(460, .16), -18, .5)
    to = w(9, 15)
    S(to - .1, -21, d=.26, de=500, vers=2800)
    pose(to, porte_coffre(), -5, .15)
    pose(to + .1, roue(.62), -17, .2)
    # 10. Les poches vides, la mite ; la part de gâteau.
    air(PLANS[9], T10B, -26)
    for i, a in enumerate((w(10, 2) - .02, w(10, 2) + .06)):
        pose(a, plop(260 + 40 * i, .15), -13, [-.4, .4][i])
        pose(a, papier(.1), -21, [-.4, .4][i])
    coup(w(10, 3), -7)
    pose(w(10, 2) + .1, mite(T10B - w(10, 2) - .04), -21, .3)
    S(T10B, -23, d=.22, de=500, vers=2400)
    pose(w(10, 5), glisse(480, 1250, .2), -26, .2)
    pose(w(10, 6), plop(560, .16), -15)
    coup(w(10, 6), -11)
    pose(w(10, 7), boing(230, .26), -23)
    pose(w(10, 7) + .02, ting(2093, .5), -22)
    # 11. Trois personnes et cent dollars ; puis le festival, et vingt mille.
    S(PLANS[10], -24, d=.22, de=500, vers=2400)
    coup(PLANS[10] + .04, -10)
    pose(PLANS[10] + .16, A.foule(1.3, 3), -21)
    coup(w(11, 1), -11)
    coup(w(11, 5), -9)
    pose(w(11, 5) + .02, ting(2093, .6), -20, .2)
    S(T11B, -22, d=.26, de=400, vers=2800)
    pose(T11B, A.foule(PLANS[11] - T11B + .1, 70), -19)
    compte(T11B, w(11, 6) + .3, 1400, 3400, 22, -26)
    pose(w(11, 6) + .3, choc(130, 36, .42, .5), -12)
    pose(w(11, 6) + .32, ting(2093, .7), -21)
    coup(w(11, 7), -10)
    pose(w(11, 8) - .16, glisse(300, 1300, .18), -23)
    lourd(w(11, 8), -6)
    pose(w(11, 8) + .02, eclats(38, .9), -17)
    pose(w(11, 8) + .02, ting(2637, .8), -19)
    pose(w(11, 9), choc(130, 36, .42, .5), -11)
    pose(w(11, 9) + .02, ting(3136, .7), -20, .2)
    # 12. Il saute sur la calculatrice : 2, 0, %, fois, 0, égale… zéro. Dix messages, « SEEN ».
    S(PLANS[11], -24, d=.22, de=500, vers=2400)
    for a, f in ((w(12, 1), 784), (w(12, 1) + .12, 659), (w(12, 2) + .06, 880), (w(12, 3), 988), (w(12, 4), 659), (w(12, 5) - .1, 1175)):
        pose(a, touche(f), -17)
    coup(w(12, 5), -5)
    pose(w(12, 5) + .04, glisse(520, 120, .42), -21)
    for i in range(10):
        a = T12B + .02 + .066 * i
        pose(a, plop(440 + 32 * i, .08), -24, -.4 if i % 2 else .4)
        pose(a, tic(1700 + 90 * i), -32)
    coup(w(12, 12) + .04, -8)
    # 13. La liasse éclate, une autre arrive ; dix années s'envolent ; la canne.
    S(PLANS[12], -24, d=.24, de=400, vers=2200)
    tp = w(13, 3)
    pose(tp, choc(150, 48, .28, .6), -11)
    pose(tp, papier(.24), -14)
    pose(tp + .02, froisse(.7, 70), -20)
    coup(w(13, 4), -10)
    pose(w(13, 5) + .02, plop(300, .16), -16, .3)
    pose(w(13, 5) + .02, papier(.12), -19, .3)
    S(T13B, -24, d=.22, de=500, vers=2400)
    ty = w(13, 11)
    t0 = T13B + .16
    for i in range(10):
        a = t0 + (ty - .1 - t0) * i / 10
        pose(a, papier(.1), -18 + .3 * i, .5 * (-1) ** i)
        pose(a, choc(150 + 12 * i, 60, .11, .4), -18 + .3 * i)
    lourd(ty, -6)
    air(ty + .02, PLANS[13], -20)
    for a in (.17, .4):
        pose(ty + a, choc(440, 170, .07, .7), -18, -.3)
    # 14. Tous les téléphones retombent et sonnent : la question revient.
    pose(PLANS[13] + .12, cliquetis(64, 1.0, 700, 2000), -20, -.35)
    pose(PLANS[13] + .18, cliquetis(64, .95, 900, 2400), -20, .35)
    for i in range(12):
        pose(PLANS[13] + .14 + .08 * i, choc(hasard.uniform(120, 170), 52, .14, .5), -23, .7 * np.sin(i * 2.3))
    pose(PLANS[13] + .5, sonne(FIN - PLANS[13] - .5, 1400), -31, -.4)
    pose(PLANS[13] + .75, sonne(FIN - PLANS[13] - .75, 1760, 19), -34, .5)
    tm = w(14, 5) + .05
    pose(tm, plop(440, .14), -20, -.4)
    pose(tm + .08, plop(523, .14), -20, .4)
    for i in range(3):
        a = w(14, 7) + .16 * i
        pose(a, choc(150 + 14 * i, 48, .24, .3), -17 + i)
        pose(a, froisse(.1, 20), -27)
    return piste[:n]


A.musique, A.bruitages = musique, bruitages
if __name__ == '__main__':
    A.main(*sys.argv[1:4])
