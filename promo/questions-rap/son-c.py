"""Le son de la vidéo n° 8 « Is BandLab still free? » : la voix, la musique de Stalak et les bruitages, calés sur les mots.

    python3 promo/questions-rap/son-c.py <voix-entiere.mp3> <sous-l-eau.mp3> <dossier de sortie>

Tout le mélange (voix devant, mélodie voilée loin derrière, basse présente, -14 LUFS) est celui de son-a.py, qu'on charge ici ; seuls
changent le plan de la musique et les bruitages. La musique se coupe avant « Zero », monte vers « must drop » et retombe dessus, se tait
quand plus personne n'écoute, remonte jusqu'au disque de platine, puis tombe pile sur « beat ». Les huit derniers temps, sans basse,
ramènent au premier : la vidéo tourne en boucle.
"""
import importlib.util, json, sys
from pathlib import Path
import numpy as np

ICI = Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location('son_a', ICI / 'son-a.py')
A = importlib.util.module_from_spec(spec)
spec.loader.exec_module(A)
SR, choc, ting, eclats, souffle, plop, tic, papier, froisse, caisse, glisse, bruit, rampe, secondes, filtre = (getattr(A, n) for n in 'SR choc ting eclats souffle plop tic papier froisse caisse glisse bruit rampe secondes filtre'.split())

T = json.loads((ICI / 'temps-c.json').read_text())
FIN, BATTEMENTS = 1389 / 30, 120                   # comme dans film-c.js
TEMPS = FIN / BATTEMENTS
A.T, A.FIN, A.BATTEMENTS, A.TEMPS = T, FIN, BATTEMENTS, TEMPS
i_beat = next(i for i, m in enumerate(T['mots']) if m[0] == 'beat.')
A.T_PAUSE, A.PAUSE = T['mots'][i_beat][2] - .02, FIN - T['duree']
A.CLAC = A.BEAT = CLAC = 99 * TEMPS                # le clap, le mot « beat » et le départ du beat tombent ensemble
# (temps du film, temps du morceau) : 32 = le couplet, 88 = huit temps sans basse qui montent, 96 = le refrain.
A.MORCEAUX = [(0, 32), (46, 88), (54, 96), (64, 32), (76, 88), (84, 96), (91, 88), (99, 96), (112, 88)]
A.SANS_BASSE = []
SILENCES = [(22.45, 23), (61, 64), (98.5, 99)]     # en temps du film : avant « Zero » ; « Nobody's listening » ; avant le clap

MOTS = {p: [A.film(m[1]) for m in T['mots'] if m[3] == p] for p in range(1, 17)}
PLANS = [A.film(v) for v in T['plans']] + [FIN]
w = lambda plan, i: MOTS[plan][i]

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
hasard = np.random.default_rng(23)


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


def cadenas():
    """L'anse qui rentre dans le cadenas : deux clics de métal et un corps lourd."""
    s = np.zeros(int(.5 * SR))
    for a, f, g in [(0, 1450, 1), (.045, 980, .8)]:
        q = (ting(f, .22) * .5 + np.pad(bruit(.03, 900, 6000) * np.exp(-secondes(.03) * 160), (0, len(secondes(.22)) - len(secondes(.03))))) * g
        i = int(a * SR)
        s[i:i + len(q)] += q
    c = choc(150, 46, .3, .4)
    s[:len(c)] += .9 * c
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

    def pouf(t, db=-18, cote=0.):
        pose(t, froisse(.24, 60), db, cote)

    # 1. La question.
    pose(0, choc(140, 42, .34, .2), -13)
    pose(w(1, 2), choc(160, 50, .2, .3), -20)
    pose(w(1, 3), choc(150, 44, .28, .4), -15)
    # 2. Le calendrier, puis l'étiquette qui se retourne.
    S(w(2, 1), -22, d=.26, de=400, vers=2200, sommet=.85)
    pose(w(2, 1) + .1, choc(150, 48, .24, .4), -14)
    pose(w(2, 1) + .1, papier(.24), -23)
    pose(w(2, 2) + .02, choc(130, 40, .3, .5), -12)
    S(w(2, 5) - .04, -20, d=.24, de=600, vers=3000)
    pose(w(2, 5) + .1, caisse(), -12)
    pose(w(2, 5) + .1, choc(140, 42, .3, .5), -13)
    pose(w(2, 8), choc(130, 38, .34, .6), -12)
    # 3. Il enregistre, la pile monte jusqu'à 47.
    S(PLANS[2], -25, d=.28, de=500, vers=2200)
    for i in range(9):
        pose(PLANS[2] + .1 + i * .15, tic(1300 + 60 * i), -25, .4)
    a, b = w(3, 6) - .12, w(3, 7) + .1
    for i in range(38):
        pose(a + (b - a) * i / 37, plop(300 + 14 * i, .07), -26 + i * .1, .4)
    pose(b + .02, choc(130, 38, .34, .6), -12)
    # 4. Zéro.
    pose(w(4, 4), choc(170, 56, .18, .4), -17)
    pose(w(4, 5), choc(110, 32, .5, .7), -8)
    pouf(w(4, 5), -21)
    # 5. Il panique ; sa boule du bas s'en va.
    S(w(5, 4) - .08, -23, d=.2, de=600, vers=2600)
    pose(w(5, 5) - .06, glisse(420, 150, .2), -20)
    pose(w(5, 5) + .06, choc(110, 36, .34, .4), -11)
    pouf(w(5, 5) + .04, -17)
    # 6. Non ; les sons partent vers le téléphone ; le cadenas se ferme.
    pose(w(6, 0), choc(130, 36, .42, .7), -9)
    pose(w(6, 3), ting(2637, .4), -18, .3)
    pose(w(6, 3) + .07, ting(3520, .5), -17, .3)
    t6b, t6c = w(6, 4) - .06, w(6, 10) - .03
    for k in range(15):
        t = t6b + .12 + (t6c - .34 - t6b - .12) * k / 14 + .3
        pose(t, plop(523 * 2 ** (k / 12), .1), -21, -.4)
    S(w(6, 12) - .1, -24, d=.26, de=2200, vers=500, sommet=.6)
    pose(w(6, 12), choc(130, 48, .2, .5), -16)
    pose(w(6, 13), cadenas(), -10)
    # 7. Trois cases cochées, de plus en plus haut.
    S(PLANS[6], -25, d=.28, de=500, vers=2200)
    for i, k in enumerate((3, 7, 12)):
        pose(w(7, k), choc(160, 50, .2, .4), -18)
        pose(w(7, k), ting([2093, 2637, 3136][i], .4), -23, -.3)
        pose(w(7, k) + .06, ting([2637, 3322, 3951][i], .4), -23, -.3)
    # 8. La banderole tombe.
    S(w(8, 1) - .06, -20, d=.3, de=400, vers=2600, sommet=.85)
    pose(w(8, 1), choc(130, 38, .34, .6), -11)
    pose(w(8, 1), papier(.34), -19)
    pose(w(8, 2) - .03, choc(140, 42, .2, .5), -20)
    pose(w(8, 3), choc(110, 32, .42, .6), -11)
    # 9. 47 sons d'un coup, puis le vent.
    pose(PLANS[8] - .05, A.foule(w(9, 4) - PLANS[8]), -27)
    S(w(9, 4), -19, d=.5, de=1800, vers=300, sommet=.7)
    for i in range(16):
        pose(w(9, 4) + .06 + i * .036, choc(150 - 4 * i, 50, .14, .6), -19 + (i % 3), .6 * np.sin(i * 2.3))
    pose(w(9, 4) + .6, choc(84, 30, .55, .3), -9)
    pouf(w(9, 4) + .6, -17)
    v = vent(PLANS[9] - w(9, 7) + .1)
    u = np.linspace(0, 1, len(v))
    pose(w(9, 7), v * np.interp(u, [0, .2, .7, 1], [0, .7, 1, 0])[:, None], -17)
    # 10. Son nom, le téléphone, la lampe.
    pose(w(10, 2), choc(130, 38, .34, .6), -12)
    pose(w(10, 5), choc(160, 48, .2, .5), -17)
    pose(w(10, 6), choc(150, 44, .22, .5), -16)
    S(w(10, 9) - .04, -23, d=.22, de=600, vers=2600)
    pose(w(10, 9), plop(520), -18)
    pose(w(10, 12), tic(2200), -14, .5)
    pose(w(10, 14), eclats(6, .3, f=[2637, 3322, 3951, 5274]), -26)
    # 11. Il poste, un danseur, dix, tous ; le disque de platine.
    pose(w(11, 3), plop(660), -17)
    pose(w(11, 5), plop(440), -19)
    for i in range(9):
        pose(w(11, 7) - .05 + .03 * i, plop(500 + 40 * i, .09), -24, .6 * np.sin(i * 2))
    for i in range(24):
        pose(w(11, 9) - .05 + .02 * i, plop(520 + 22 * i, .08), -28, .8 * np.sin(i * 2.1))
    pose(w(11, 9), A.foule(PLANS[11] - w(11, 9)), -25)
    S(w(11, 13) - .02, -20, d=.3, de=2600, vers=500, sommet=.85)
    pose(w(11, 13), choc(110, 32, .5, .7), -8)
    pose(w(11, 13) + .02, eclats(12, .6, f=[2093, 2637, 3136, 4186, 5274]), -22)
    # 12. Un son. Un snippet.
    for i, db in enumerate((-15, -10, -15, -9)):
        pose(w(12, i), choc(130, 36, .36, .6), db)
    # 13. Le meilleur sort de la pile, trois prises (do, mi, sol), le nom, le « clac », et des cœurs.
    S(w(13, 1) + .1, -24, d=.3, de=500, vers=2200)
    pose(w(13, 3), eclats(7, .4, f=[2637, 3322, 3951, 5274, 6645]), -28)
    for i, k in enumerate((5, 7, 8)):
        pose(w(13, k), plop([523, 659, 784][i], .16), -17, [-.5, 0, .5][i])
    pose(w(13, 10), eclats(4, .16, f=[2093, 2637, 3136, 4186]), -21)
    S(CLAC, -25, d=.26, de=400, vers=3000, sommet=.9)
    pose(CLAC, A.claquoir(), -8)
    for i in range(6):
        pose(CLAC + 4 * TEMPS + .05 * i, plop(523 * [1, 1.26, 1.5, 2, 2.52, 3][i], .1), -25, .5 * np.sin(i * 2))
    # 14. Les pages tournent.
    for i in range(3):
        pose(w(14, i), papier(.2), -20, .3)
        pose(w(14, i), ting([2093, 2637, 3136][i], .4), -20)
    # 15. Le cadenas claque ; mais les sons sont dehors.
    pose(w(15, 2), cadenas(), -11)
    S(w(15, 5) - .05, -21, d=.3, de=400, vers=2800)
    pose(w(15, 5), A.foule(PLANS[15] - w(15, 5)), -25)
    pose(w(15, 10), choc(130, 36, .42, .6), -11)
    pose(w(15, 10) + .02, eclats(9, .4, f=[2093, 2637, 3322, 3951, 5274]), -24)
    # 16. Il arrive en courant ; l'étiquette retombe et la question revient mot après mot.
    for i in range(5):
        pose(PLANS[15] + .08 + .19 * i, choc(150, 70, .12, .3), -24, .6 - .15 * i)
    S(w(16, 8) - .14, -23, d=.22, de=2400, vers=600, sommet=.8)
    pose(w(16, 8) - .12, choc(160, 50, .2, .5), -16, .4)
    for i, d in enumerate((.4, .26, .13)):
        pose(FIN - d, choc(150 + 14 * i, 48, .22, .25), -18)
    return piste[:n]


A.musique, A.bruitages = musique, bruitages
if __name__ == '__main__':
    A.main(*sys.argv[1:4])
