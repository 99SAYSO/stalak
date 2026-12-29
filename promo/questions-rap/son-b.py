"""Le son de la vidéo n° 2 « How much does a gold record pay? » : la voix, la musique de Stalak et les bruitages, calés sur les mots.

    python3 promo/questions-rap/son-b.py <voix-entiere.mp3> <sous-l-eau.mp3> <dossier de sortie>

Tout le mélange (voix devant, mélodie voilée loin derrière, basse présente, -14 LUFS) est celui de son-a.py, qu'on charge ici ; seuls
changent le plan de la musique et les bruitages. La musique suit l'histoire : la basse part avant « $300,000 » et retombe dessus, tout
s'arrête quand l'ombre du patron arrive, repart avec lui, s'en va quand Lil Puddle n'est plus qu'une flaque, revient avec la plaque ;
il ne reste que le vent quand plus personne n'écoute ; elle monte pendant les trois prises et tombe pile sur « beat ». Les huit derniers
temps, sans basse, ramènent au premier : la vidéo tourne en boucle.
"""
import importlib.util, json, sys
from pathlib import Path
import numpy as np

ICI = Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location('son_a', ICI / 'son-a.py')
A = importlib.util.module_from_spec(spec)
spec.loader.exec_module(A)
SR, choc, ting, eclats, souffle, plop, tic, papier, froisse, caisse, glisse, bruit, rampe, secondes, filtre = (getattr(A, n) for n in 'SR choc ting eclats souffle plop tic papier froisse caisse glisse bruit rampe secondes filtre'.split())

T = json.loads((ICI / 'temps-b.json').read_text())
FIN, BATTEMENTS = 1476 / 30, 128                   # comme dans film-b.js
TEMPS = FIN / BATTEMENTS
A.T, A.FIN, A.BATTEMENTS, A.TEMPS = T, FIN, BATTEMENTS, TEMPS
i_beat = next(i for i, m in enumerate(T['mots']) if m[0] == 'beat,')
A.T_PAUSE, A.PAUSE = T['mots'][i_beat][2] - .02, FIN - T['duree']
A.CLAC = A.BEAT = CLAC = 111 * TEMPS               # le clap, le mot « beat » et le départ du beat tombent ensemble
# (temps du film, temps du morceau) : 32 = le couplet, 88 = huit temps sans basse qui montent, 96 = le refrain.
A.MORCEAUX = [(0, 32), (24, 88), (32, 96), (40, 96), (64, 88), (72, 96), (103, 88), (111, 96), (120, 88)]
A.SANS_BASSE = []
SILENCES = [(37.9, 40), (96.35, 103), (110.5, 111), (119.35, 120)]   # en temps du film : l'ombre ; plus personne ; avant le clap ; « YOU »

MOTS = {p: [A.film(m[1]) for m in T['mots'] if m[3] == p] for p in range(1, 18)}
PLANS = [A.film(v) for v in T['plans']] + [FIN]
w = lambda plan, i: MOTS[plan][i]

# Un mot trop soufflé dans la voix : « it gave him ». On le remonte un peu, sans toucher aux autres.
FAIBLES = [(8, 'him.', 7)]
lire_a = A.lire


def lire(f, voies=2, vitesse=1.):
    s = lire_a(f, voies, vitesse)
    if voies == 1:
        t = np.arange(len(s)) / SR
        for plan, mot, db in FAIBLES:
            _, a, b, _ = next(m for m in T['mots'] if m[3] == plan and m[0] == mot)
            s = s * 10 ** (np.interp(t, [a - .02, a + .02, b, b + .05], [0, db, db, 0]) / 20)[:, None]
    return s


A.lire = lire
musique_a = A.musique


def musique(f, n):
    melodie, basse = musique_a(f, n)
    t = np.arange(n) / SR / TEMPS
    k = np.ones(n)
    for a, b in SILENCES:
        k *= np.interp(t, [a - .06, a, b - .008, b - .002], [1, 0, 0, 1])
    k *= np.interp(np.arange(n) / SR, [CLAC - .01, CLAC, A.T_PAUSE, A.T_PAUSE + .06], [1, .55, .55, 1])     # le mot « beat » passe, puis la musique prend toute la place
    return melodie * k[:, None], basse * k[:, None]


# ---------- les bruitages en plus ----------
hasard = np.random.default_rng(11)


def croque():
    """Une bouchée dans du chocolat : la coque qui casse, puis des petits éclats."""
    s = np.zeros(int(.42 * SR))
    for a, g in [(0, 1), (.028, .7), (.05, .8), (.085, .5), (.12, .35), (.17, .22)]:
        q = bruit(.05, 900, 5200) * np.exp(-secondes(.05) * 95) * g
        i = int(a * SR)
        s[i:i + len(q)] += q
    c, f = choc(240, 90, .14, .2), froisse(.3, 40)
    s[:len(c)] += .7 * c
    s[int(.05 * SR):int(.05 * SR) + len(f)] += .3 * f
    return s / np.abs(s).max()


def glace():
    """La glace qui se fend : un craquement sec, puis des morceaux qui tintent."""
    s = np.zeros(int(.8 * SR))
    for a, g in [(0, 1), (.012, .8), (.03, .6), (.055, .7), (.09, .35)]:
        q = bruit(.04, 1500, 9000) * np.exp(-secondes(.04) * 140) * g
        i = int(a * SR)
        s[i:i + len(q)] += q
    for _ in range(9):
        q = ting(hasard.uniform(2400, 5400), .22) * hasard.uniform(.1, .3)
        i = int(hasard.uniform(.05, .5) * SR)
        s[i:i + len(q)] += q
    c = choc(170, 50, .3, 0)
    s[:len(c)] += .8 * c
    return s / np.abs(s).max()


def vent(d, de=300, vers=1100):
    """Le vent, qui monte et descend, différent à gauche et à droite."""
    t = secondes(d)
    v = []
    for k in (0, 1):
        s = np.zeros(len(t))
        for i, f in enumerate(np.geomspace(de, vers, 5)):
            s += filtre(hasard.standard_normal(len(t) + 4000), 'bandpass', [f * .86, f * 1.16], 2)[4000:] * (.35 + .65 * np.sin(2 * np.pi * (.45 + .11 * i) * t + i * 1.7 + k) ** 2)
        v.append(s)
    s = np.stack(v, 1)
    return s / np.abs(s).max()


def seche_cheveux(d):
    """Un sèche-cheveux : de l'air et un moteur, qui se lance puis se coupe."""
    t = secondes(d)
    s = .8 * bruit(d, 450, 3200) + .22 * np.sin(2 * np.pi * (228 * t + 30 * (1 - np.exp(-t * 9)) / 9)) + .12 * np.sin(2 * np.pi * 456 * t)
    return s / np.abs(s).max() * np.minimum(1, np.minimum(t / .1, (d - t) / .16)).clip(0)


def essuie(d=.2, sens=1):
    """Une moufle sur une vitre : l'air, et un petit couinement."""
    t = secondes(d)
    return .8 * souffle(d, 700, 2600, .6)[:len(t)][::sens] + .22 * np.sin(2 * np.pi * (900 * t + sens * 900 * t ** 2)) * np.sin(np.pi * t / d) ** 2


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

    def compte(a, b, k0=1500, k1=2800, nb=24, db=-32):         # un compteur qui grimpe
        for k in np.linspace(0, 1, nb):
            pose(a + (b - a) * k ** .8, tic(k0 + (k1 - k0) * k), db + 3 * k)

    def paie(t, cote=.3):                                       # des pièces qui s'en vont, l'étiquette rouge qui se colle
        pose(t - .16, eclats(6, .16), -27, cote)
        pose(t, choc(180, 60, .18, .5), -17, cote)

    # 1. La question, la pluie de pièces ; elle approche le disque de sa bouche.
    pose(0, choc(140, 42, .34, .2), -13)
    pose(.02, ting(2349, .7), -19)
    pose(.1, eclats(10, .9), -28, .2)
    for i, db in ((4, -20), (5, -20), (6, -15)):
        pose(w(1, i), choc(160, 50, .2, .3), db)
    S(PLANS[1] - .02, -23, d=.3, de=400, vers=2200, sommet=.85)
    # 2. Crac : du chocolat, vide. « $0 », puis l'étiquette de prix.
    pose(PLANS[1], croque(), -8)
    pose(w(2, 0) + .06, choc(150, 40, .36, .6), -12)
    pose(w(2, 3), choc(170, 52, .24, .6), -15, .3)
    pose(w(2, 3) + .02, papier(.2), -25, .3)
    # 3. Lil Puddle : son nom, trois coups d'œil.
    S(PLANS[2], -25, d=.3, de=500, vers=2200)
    for i in range(3):
        pose(PLANS[2] + .06 + .21 * i, choc(150, 70, .12, .3), -26)
    pose(w(3, 2), choc(160, 48, .24, .5), -15)
    pose(w(3, 3), choc(140, 40, .34, .6), -12)
    for i, f in ((4, 2794), (5, 3322)):
        S(w(3, i) - .04, -23, d=.22, de=700, vers=3000)
        pose(w(3, i) + .05, ting(f, .5), -23, .2)
    S(w(3, 6), -26, d=.24, de=2400, vers=700, sommet=.4)
    for i in range(3):
        pose(w(3, 6) + .02 + .07 * i, plop(420 + 120 * i), -21, .4)
    pose(w(3, 7), eclats(5, .25, f=[2637, 3322, 3951, 5274]), -26, .4)
    # 4. Le compteur : le disque, le drapeau, la boule de neige, 75 millions.
    S(PLANS[3], -25, d=.3, de=400, vers=2000)
    pose(w(4, 2), choc(160, 48, .26, .5), -15)
    pose(w(4, 2) + .02, ting(2637, .6), -21)
    pose(w(4, 4), plop(500), -20, -.4)
    pose(w(4, 4) + .02, papier(.26), -26, -.4)
    S(w(4, 5) - .04, -25, d=.22, de=600, vers=2400)
    S(w(4, 7) - .1, -23, d=.2, de=500, vers=2600)
    pose(w(4, 7), choc(150, 50, .24, .5), -13)
    pose(w(4, 7), froisse(.2, 60), -22)
    compte(w(4, 7) + .05, w(4, 10) - .02)
    pose(w(4, 10), choc(130, 36, .42, .5), -10)
    pose(w(4, 10) + .02, ting(2093, .7), -20)
    # 5. « $300,000 » : les billets jaillissent, il met ses lunettes, il gonfle.
    pose(w(5, 3), papier(.3), -23)
    compte(w(5, 3) + .1, w(5, 6), 1800, 3200, 22)
    pose(w(5, 6), choc(130, 36, .42, .5), -10)
    pose(w(5, 6), caisse(), -17)
    S(w(5, 7) - .04, -24, d=.22, de=600, vers=2400)
    pose(w(5, 8) + .16, tic(2200), -16)
    pose(w(5, 8) + .17, ting(3520, .5), -22, .2)
    pose(w(5, 9) + .02, glisse(190, 420, .28), -25)
    pose(w(5, 10), choc(140, 40, .34, .5), -13)
    pose(w(5, 10), papier(.4), -24)
    pose(w(5, 10) + .04, eclats(18, .55), -28)
    # 6. L'ombre du patron : tout s'arrête.
    t6 = w(6, 2) - .08
    pose(t6, choc(80, 30, .6, 0), -10)
    pose(t6, glisse(120, 52, .8), -17)
    S(t6 + .1, -24, d=.5, de=900, vers=220, sommet=.3)
    pose(w(6, 3), choc(90, 32, .4, .2), -13)
    pose(w(6, 3) + .16, ting(1760, .3), -25)
    # 7. Le label : son nom, il s'installe, 77 cents sur un dollar de glace.
    pose(w(7, 1), choc(120, 32, .5, .7), -8)
    pose(w(7, 2), choc(130, 42, .24, .4), -19)
    pose(w(7, 4), choc(110, 36, .36, .5), -13)
    pose(w(7, 8), choc(140, 40, .34, .6), -12)
    pose(w(7, 8) + .02, ting(3136, .5), -23)
    S(w(7, 11) - .06, -24, d=.2, de=500, vers=2600)
    pose(w(7, 11), glace(), -9)
    pose(w(7, 12), froisse(.24, 70), -19, .5)
    pose(w(7, 12), plop(300, .16), -18, .5)
    # 8. Trois coups de corde, et le sac repart.
    for i, k in enumerate((2, 3, 5)):
        S(w(8, k) + .03, -23, d=.2, de=500, vers=1700 + 500 * i)
        pose(w(8, k), choc(120, 60, .16, .2), -18)
        pose(w(8, k) + .02, plop([262, 330, 392][i], .14), -21)
    S(w(8, 5) + .3, -26, d=.4, de=600, vers=2200, sommet=.5)
    pose(w(8, 8) - .02, choc(140, 42, .3, .2), -16, -.3)
    pose(w(8, 8) + .12, eclats(8, .2), -29, -.3)
    pose(w(8, 8) - .04, froisse(.16, 50), -29, .5)
    # 9. Mister Twenty glisse, se présente, coupe sa part ; puis les impôts soufflent.
    S(PLANS[8] + .3, -24, d=.6, de=2600, vers=600, sommet=.4)
    pose(w(9, 3), choc(160, 48, .24, .5), -15)
    pose(w(9, 4), choc(140, 40, .34, .6), -12)
    S(w(9, 5) - .04, -23, d=.2, de=700, vers=3000)
    pose(w(9, 5) + .08, ting(3951, .4), -25)
    S(w(9, 6) - .02, -26, d=.2, de=600, vers=2200)
    S(w(9, 7) - .03, -18, d=.16, de=1800, vers=5200, sommet=.8)
    pose(w(9, 7), choc(190, 70, .16, .5), -16)
    pose(w(9, 7) + .06, papier(.16), -24, .4)
    S(w(9, 8) + .02, -23, d=.24, de=500, vers=2400)
    pose(w(9, 9) - .04, seche_cheveux(PLANS[9] - w(9, 9) + .1), -19, .3)
    # 10. La flaque : des gouttes, leurs pas qui s'éloignent, son nom.
    for t, f in ((.12, 700), (.5, 860), (.98, 640)):
        pose(PLANS[9] + t, plop(f, .1), -21, .3)
    for i in range(4):
        pose(PLANS[9] + .1 + .3 * i, choc(110, 60, .12, .2), -25 - 2 * i, -.3)
    pose(w(10, 8), choc(160, 48, .24, .5), -15)
    pose(w(10, 9), choc(140, 40, .34, .6), -12)
    pose(w(10, 9), froisse(.22, 50), -23)
    # 11. La plaque brille, l'étiquette « FREE? », et le tiroir-caisse.
    pose(w(11, 2), eclats(7, .4, f=[2637, 3322, 3951, 5274, 6645]), -25)
    S(w(11, 5) - .06, -25, d=.24, de=2400, vers=600, sommet=.4)
    pose(w(11, 5), choc(180, 60, .16, .5), -18)
    pose(w(11, 5), papier(.16), -26)
    pose(w(11, 7) - .02, caisse(), -9)
    pose(w(11, 7), choc(130, 40, .34, .5), -12)
    # 12. La feuille, le tampon, les pièces, la loupe, la coche, et le cadre.
    S(PLANS[11] + .08, -25, d=.26, de=500, vers=2200)
    pose(PLANS[11] + .1, papier(.2), -25)
    pose(w(12, 3), choc(150, 40, .36, .8), -10)
    paie(w(12, 6))
    S(w(12, 10) - .12, -28, d=.26, de=700, vers=2400)
    pose(w(12, 11), ting(2637, .4), -18, .2)
    pose(w(12, 11) + .07, ting(3520, .5), -17, .2)
    paie(w(12, 13))
    S(w(12, 16) - .08, -21, d=.22, de=500, vers=3000)
    pose(w(12, 16), choc(130, 36, .42, .6), -10)
    pose(w(12, 16) + .03, eclats(9, .4, f=[2093, 2637, 3322, 3951, 5274]), -22)
    paie(w(12, 16) + .1)
    # 13. Tout le monde en veut un ; le disque devient un bouton, et la foule appuie.
    pose(PLANS[12] - .05, A.foule(w(14, 1) - PLANS[12]), -26)
    S(PLANS[12], -24, d=.32, de=400, vers=2400)
    S(w(13, 6) - .02, -19, d=.26, de=500, vers=3000)
    pose(w(13, 6) + .1, choc(150, 44, .3, .2), -17)
    pose(w(13, 6) + .1, ting(2349, .6), -27)
    S(w(13, 10) - .1, -25, d=.26, de=600, vers=2400)
    pose(w(13, 10), choc(120, 38, .3, .6), -12)
    pose(w(13, 10), froisse(.2, 60), -21)
    pose(w(13, 11), choc(110, 34, .44, .8), -9)
    pose(w(13, 11) + .02, eclats(8, .3, f=[2093, 2637, 3136, 4186]), -24)
    # 14. Ils disparaissent un par un ; il ne reste que le vent, une boule qui roule, puis la neige qui tombe d'un coup.
    for i in range(9):
        pose(w(14, 1) - .08 + i * .04, plop(720 - 52 * i, .1), -23, .7 * np.sin(i * 2.1))
    v = vent(PLANS[14] - w(14, 1) + .5)
    u = np.linspace(0, 1, len(v))
    pose(w(14, 1) - .1, v * np.interp(u, [0, .12, .6, .82, .93, 1], [0, .45, .5, 1, .8, 0])[:, None], -15)
    for i in range(1, 4):
        pose(w(14, 1) + .45 + 1.2 * i / 3 - .02, choc(130, 70, .14, .2), -23, .6 - .5 * i)
    pose(w(14, 10) - .02, choc(84, 30, .55, .3), -9)
    pose(w(14, 10) - .02, froisse(.36, 90), -19)
    # 15. Deux coups de moufle, trois prises (do, mi, sol), le nom, le « clac », et des cœurs.
    pose(PLANS[14] + .02, essuie(.2), -22, -.4)
    pose(PLANS[14] + .22, essuie(.18, -1), -24, .4)
    for i, k in enumerate((2, 4, 5)):
        pose(w(15, k), plop([523, 659, 784][i], .16), -17, [-.5, 0, .5][i])
    pose(w(15, 6), eclats(4, .16, f=[2093, 2637, 3136, 4186]), -21)
    S(CLAC, -25, d=.26, de=400, vers=3000, sommet=.9)
    pose(CLAC, A.claquoir(), -8)
    for i in range(6):
        pose(w(15, 16) + .05 * i, plop(523 * [1, 1.26, 1.5, 2, 2.52, 3][i], .1), -27, .5 * np.sin(i * 2))
    # 16. Le disque sonne creux ; « YOU PAY FOR GOLD », et la facture se déroule.
    S(PLANS[15], -26, d=.28, de=500, vers=2200)
    for i in range(6):
        pose(w(16, 1) + .1 + .12 * i, tic(900 + 120 * (i % 2)), -24, -.4)
    pose(w(16, 4), glisse(330, 150, .26), -24)
    pose(w(16, 5), choc(130, 36, .42, .7), -9)
    pose(w(16, 6), choc(120, 34, .42, .7), -9)
    pose(w(16, 5) + .02, froisse(.7, 150), -21, .4)
    pose(w(16, 7), choc(170, 56, .18, .4), -16)
    pose(w(16, 8), choc(110, 32, .5, .7), -8)
    # 17. Il revient avec son disque ; elle bondit, et la question revient mot après mot.
    for i in range(4):
        pose(PLANS[16] + .08 + .24 * i, choc(150, 70, .12, .3), -25, -.5 + .2 * i)
    pose(w(17, 5), ting(2637, .6), -21, .3)
    pose(w(17, 5) + .04, eclats(5, .3, f=[2637, 3322, 3951, 5274]), -27, .3)
    a = w(17, 9)
    S(a - .12, -21, d=.36, de=500, vers=2600)
    pose(a - .02, choc(150, 44, .28, .5), -14)
    for i, d in enumerate((.06, .17, .26, .36)):
        pose(a + d, choc(150 + 14 * i, 48, .22, .25), -20)
    return piste[:n]


A.musique, A.bruitages = musique, bruitages
if __name__ == '__main__':
    A.main(*sys.argv[1:4])
