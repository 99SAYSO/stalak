"""Le son de la vidéo « Why did Don Toliver sleep in a car? » : la voix, la musique de Stalak et les bruitages, calés sur les mots.

    python3 promo/questions-rap/son-g.py <voix-entiere.mp3> <emotions-che-type-beat.mp3> <dossier de sortie>

Le mélange (voix devant, le beat d'origine juste baissé, -14 LUFS) est celui de son-a.py ; quelques bruitages viennent de son-b.py. La
musique (emotions.py) suit l'histoire : elle monte sous la question et tombe avec Houston, s'arrête quand la porte claque ; le refrain
part sur « that's also his hotel » ; plus rien quand le réveil va sonner ni quand Joe Budden dit stop ; elle respire pendant les trois
prises et le refrain retombe pile sur « beat » ; « But Don? » reste tout seul, elle remonte avec le wagon et retombe au sommet, « album »,
puis au décollage, « gas ». La fin est la montée du début : la vidéo tourne en boucle.
"""
import importlib.util, json, sys
from pathlib import Path
import numpy as np

ICI = Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location('son_b', ICI / 'son-b.py')
B = importlib.util.module_from_spec(spec)
spec.loader.exec_module(B)
A = B.A
sys.path.insert(0, str(ICI))
import emotions as E  # noqa: E402
SR, choc, ting, eclats, souffle, plop, tic, papier, froisse, caisse, glisse, bruit, rampe, secondes, filtre = (getattr(A, n) for n in 'SR choc ting eclats souffle plop tic papier froisse caisse glisse bruit rampe secondes filtre'.split())
glace, vent = B.glace, B.vent

T = json.loads((ICI / 'temps-g.json').read_text())
FIN, BEAT = E.reperes('g')                         # écrits dans film-g.js
TM = E.T
A.T, A.FIN = T, FIN
i_beat = next(i for i, m in enumerate(T['mots']) if m[0] == 'beat.' and m[3] == 6)
A.T_PAUSE, A.PAUSE = T['mots'][i_beat][2] - .02, FIN - T['duree']
A.CLAC = CLAC = BEAT - 1.75 * TM                   # le clap ; puis la voix seule jusqu'au mot « beat », où le refrain tombe
A.BEAT = BEAT
MOTS = {p: [A.film(m[1]) for m in T['mots'] if m[3] == p] for p in range(1, 13)}
PLANS = [A.film(v) for v in T['plans']] + [FIN]
w = lambda plan, i: MOTS[plan][i]
A.MOTS, A.PLANS, A.w = MOTS, PLANS, w
A.lire = B.lire_a
# (début, fin, instant, temps du morceau à cet instant) : la question puis Houston ; New York ; Joe Budden ; les trois prises ;
# « beat » ; la montée du wagon ; « album » ; la photo, puis le décollage ; la fin, qui ramène au début
HOUSTON, LOUE, JOE, ALBUM, GAZ = w(2, 0), w(3, 14) + .04, w(4, 4) + .02, w(7, 9), w(10, 12)
PHOTO = GAZ - 6 * TM                               # la musique s'arrête sur un temps juste avant la photo, et repart avec elle
MORCEAUX = [(0, w(2, 19) + .035, HOUSTON, 352), (LOUE - 7 * TM, w(4, 0) - .28, LOUE, 96), (JOE, w(5, 5) - .06, JOE, 128), (BEAT - 9 * TM, w(6, 13) - .08, BEAT - 9 * TM, 335),
            (BEAT, w(7, 0) - .02, BEAT, 96), (ALBUM - 4 * TM, ALBUM, ALBUM, 352), (ALBUM, ALBUM + int((PHOTO - .1 - ALBUM) / TM) * TM, ALBUM, 256), (PHOTO, w(11, 0), GAZ, 352), (w(11, 2), FIN, FIN + HOUSTON, 352)]
COUVERTS = []


# ---------- les bruitages en plus ----------
hasard = np.random.default_rng(23)


def ronfle(d=1.1):
    """Un petit ronflement : l'air qui racle en entrant, puis qui siffle en sortant."""
    t = secondes(d)
    a = bruit(d, 180, 900) * (.35 + .65 * np.maximum(0, np.sin(2 * np.pi * 27 * t)) ** 2) * np.interp(t, [0, .3 * d, .48 * d, .52 * d], [0, 1, .5, 0])
    b = .32 * (np.sin(2 * np.pi * (980 * t - 190 * t * t)) + .7 * bruit(d, 1500, 3600)) * np.interp(t, [.56 * d, .68 * d, .97 * d], [0, 1, 0])
    return (a + b) / np.abs(a + b).max()


def moteur(d, f0=42, f1=74):
    """Un moteur qui monte : des coups graves de plus en plus serrés."""
    t = secondes(d)
    p = np.cumsum(np.interp(t, [0, d], [f0, f1])) / SR
    s = np.tanh(2.6 * (np.sin(2 * np.pi * p) + .6 * np.sin(4 * np.pi * p + .4) + .4 * np.sin(6 * np.pi * p + 1))) + .35 * bruit(d, 200, 1400) * (.5 + .5 * np.sin(2 * np.pi * p / 2))
    return rampe(s / np.abs(s).max(), .02, .05)


def crisse(d=.5):
    """Des pneus qui glissent sur la neige tassée."""
    t = secondes(d)
    f = 1250 - 420 * t / d + 60 * np.sin(2 * np.pi * 19 * t)
    p = 2 * np.pi * np.cumsum(f) / SR
    s = .55 * np.sin(p) + .3 * np.sin(1.51 * p) + .7 * bruit(d, 900, 4200)
    return s / np.abs(s).max() * np.interp(t, [0, .06, .7 * d, d], [0, 1, .8, 0])


def klaxon(d=.16):
    t = secondes(d)
    s = np.tanh(1.8 * (np.sin(2 * np.pi * 523 * t) + np.sin(2 * np.pi * 659 * t)))
    return rampe(s / np.abs(s).max(), .006, .03)


def reveil(d):
    """Le réveil à deux cloches : le marteau va de l'une à l'autre."""
    s = np.zeros(int((d + .5) * SR))
    for i in range(int(d / .042)):
        q = ting(2217 if i % 2 else 2489, .32) * hasard.uniform(.8, 1)
        a = int(i * .042 * SR)
        s[a:a + len(q)] += q
    return s / np.abs(s).max()


def zap(d=.32):
    """L'éclair : des crépitements, et une note qui tombe."""
    t = secondes(d)
    s = bruit(d, 1800, 9000) * (np.sin(2 * np.pi * 61 * t) > -.2) * np.exp(-t * 9)
    p = 2 * np.pi * np.cumsum(2600 * np.exp(-t * 7) + 130) / SR
    s = s + .6 * np.sign(np.sin(p)) * np.exp(-t * 11)
    return rampe(s / np.abs(s).max(), .001, .03)


def explose(d=1.2):
    """Le décollage : un coup très grave, puis le feu qui s'éloigne."""
    t = secondes(d)
    s = bruit(d, 60, 900) * np.exp(-t * 2.6) + .5 * bruit(d, 900, 5200) * np.exp(-t * 5)
    c = choc(110, 26, min(d, .8), .8)
    s[:len(c)] += 1.5 * c
    return rampe(s / np.abs(s).max(), .002, .2)


def boing(f=170, d=.34):
    """Un ressort."""
    t = secondes(d)
    p = 2 * np.pi * np.cumsum(f * (1 + .5 * np.sin(2 * np.pi * 15 * t) * np.exp(-t * 5) + 1.1 * t)) / SR
    return rampe((np.sin(p) + .4 * np.sin(2 * p)) * np.exp(-t * 8), .002, .04) / 1.3


def pas(d=.13):
    """Une botte dans la neige."""
    s = froisse(d, 40)
    c = choc(95, 45, .12, .1)
    s[:len(c)] = s[:len(c)] * .8 + .9 * c[:len(s)]
    return s / np.abs(s).max()


def cliquetis(n, d, bas=1100, haut=2600):
    """Des disques en plastique qui s'entrechoquent."""
    s = np.zeros(int((d + .2) * SR))
    for _ in range(n):
        q = bruit(.05, 1500, 7000) * np.exp(-secondes(.05) * 120) * .6 + .5 * np.sin(2 * np.pi * hasard.uniform(bas, haut) * secondes(.05)) * np.exp(-secondes(.05) * 90)
        a = int(hasard.uniform(0, 1) ** 1.4 * d * SR)
        s[a:a + len(q)] += q * hasard.uniform(.3, 1)
    return s / np.abs(s).max()


def appel(pose, w, n):
    """La fin de toutes les vidéos, « Comment SNIPPET, and I'll send you the LINK » (appel dans troupe.js). n : le numéro du plan."""
    a, b = w(n, 0), w(n, 1)
    pose(a - .06, souffle(.24, 500, 2600), -26, cale=True)
    pose(a + .03, choc(140, 42, .3, .5), -13)                   # COMMENT tombe
    pose(a + .1, plop(880, .16), -19)                           # la bulle s'ouvre
    for i in range(7):                                          # S, N, I, P, P, E, T
        pose(b - .12 + .62 * i / 7, tic(1900 + 90 * (i % 3)), -23, .12 * (i - 3))
    for i, k in enumerate((3, 4, 5)):
        pose(w(n, k), plop(520 + 90 * i, .1), -26, -.3 + .3 * i)
    pose(w(n, 6), plop(784, .12), -23)
    pose(w(n, 7), choc(140, 44, .3, .5), -14)                   # LINK
    for i, f in enumerate((784, 988, 1319)):
        pose(w(n, 7) + .05 * i, ting(f, .5), -23, [-.3, .3, 0][i])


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

    def nuit(a, b, db=-27):                                     # le vent dans la rue
        v = vent(b - a, 220, 700)
        u = np.arange(len(v)) / SR
        pose(a, v * np.interp(u, [0, .25, b - a - .2, b - a], [0, 1, 1, 0])[:, None], db)

    # 1. La question ; la rue, la neige, le ronflement. Elle ouvre un œil, son CD brille.
    nuit(0, PLANS[1])
    pose(.12, ronfle(1.0), -24, -.2)
    pose(1.22, ronfle(.9), -25, -.2)
    # Un mot du titre, un coup (comme MOTS dans film-g.js) ; TOLIVER tombe en énorme.
    pose(.1, choc(140, 42, .34, .2), -13)
    for i, db in ((1, -21), (2, -18), (4, -18), (5, -22), (6, -22), (7, -15)):
        pose(w(1, i), choc(160, 50, .2, .3), db, .25 * (-1) ** i)
    pose(w(1, 3), choc(140, 42, .32, .5), -13)
    pose(w(1, 8) + .02, plop(880, .1), -17, -.1)                # la bulle éclate
    S(w(1, 8) + .06, -25, d=.3, de=400, vers=2000)
    pose(w(1, 13), ting(2637, .6), -21, .3)
    pose(w(1, 13) + .04, eclats(4, .24, f=[2637, 3322, 3951]), -28, .3)
    # 2. Houston : les lettres, les quatre vendredis, l'horloge, le bâillement, la course, la porte.
    S(PLANS[1], -24, d=.32, de=400, vers=2200)
    for i in range(3):
        pose(PLANS[1] + .1 + .22 * i, pas(), -26, -.3 + .1 * i)
    for i in range(7):
        pose(w(2, 5) - .04 + .035 * i, choc(150 + 9 * i, 52, .16, .4), -20 + (i == 6) * 5, -.6 + .2 * i)
    pose(w(2, 6), eclats(5, .3, f=[2093, 2637, 3322]), -27)
    for i, a in enumerate((w(2, 7), w(2, 7) + .19, w(2, 8), w(2, 8) + .17)):
        pose(a - .02, papier(.14), -19, .4)
        pose(a, choc(170, 60, .15, .3), -17, .4)
    t2b, t2c = w(2, 9) - .06, w(2, 14) - .08
    for i, a in enumerate((t2b, t2b + .1, t2b + .2, w(2, 10))):
        pose(a, tic(1800), -14)
        pose(a, ting([1175, 1319, 1568, 2093][i], .35), -23)
        pose(a, choc(150, 60, .14, .2), -19 + (i == 3) * 4)
    pose(w(2, 10) + .03, A.bruit(.5, 90, 130) * np.linspace(1, .2, int(.5 * SR)), -31)
    pose(w(2, 13) + .02, glisse(420, 210, .34), -27)
    for i in range(6):
        pose(t2c + .185 * i, pas(.1), -22, -.7 + .22 * i)
    cl = w(2, 19) + .03
    S(w(2, 17), -23, d=.24, de=600, vers=2600)
    pose(cl, choc(105, 34, .42, .9), -7)
    pose(cl, tic(900), -10)
    pose(cl + .13, choc(120, 60, .2, .1), -14)
    pose(cl + .13, froisse(.24, 60), -17)
    # 3. La tirelire, le voyage, la voiture louée, l'hôtel.
    S(PLANS[2], -25, d=.26, de=500, vers=2200)
    for i, a in enumerate((PLANS[2] + .09, PLANS[2] + .22, w(3, 2) + .02, w(3, 2) + .15)):
        pose(a, ting([2093, 2349, 2637, 3136][i], .3), -19, .15)
        pose(a, plop(300 + 60 * i, .1), -22)
    paf = w(3, 3) + .02
    pose(w(3, 2) + .15, glisse(260, 900, max(.1, paf - w(3, 2) - .15)), -22)
    pose(paf, glace(), -8)
    pose(paf, caisse(), -17)
    pose(paf + .02, choc(130, 36, .4, .5), -10)
    t3b, t3c = w(3, 4) - .06, w(3, 11) - .05
    S(t3b, -21, d=.3, de=400, vers=2600)
    pose(t3b + .1, souffle(w(3, 9) - t3b, 500, 1500, .6), -23)
    pose(t3b + .06, eclats(6, .7, 2200, 3600), -31)
    pose(w(3, 9), choc(150, 44, .3, .5), -12)
    pose(w(3, 9) + .02, ting(2093, .6), -20)
    pose(w(3, 10), choc(130, 40, .34, .5), -12)
    fr = w(3, 13) + .06
    pose(t3c, moteur(fr - t3c, 70, 44), -23, -.4)
    pose(fr - .42, crisse(.5), -18, -.1)
    pose(fr, choc(150, 60, .2, .3), -14)
    pose(fr, froisse(.3, 70), -20)
    for d in (.2, .36):
        pose(fr + d, klaxon(.12), -27)
    th = w(3, 18)
    S(th - .06, -23, d=.2, de=600, vers=2600)
    pose(th + .02, tic(1100), -13)
    pose(th + .04, choc(150, 48, .26, .5), -13)
    pose(th + .12, ting(2637, .6), -18, -.3)
    for i in range(1, 5):                                       # la première étoile est en or, les quatre autres sont éteintes
        pose(th + .12 + .07 * i, plop(420 - 50 * i, .12), -19, -.3 + .15 * i)
    # 4. Le réveil, Joe Budden, les pas, elle jaillit.
    t4b, t4c = w(4, 4) - .08, w(4, 8) - .1
    r = reveil(t4b - PLANS[3] + .1)                             # il sonne un quart de seconde avant l'image, puis se tasse sous la voix
    u = np.arange(len(r)) / SR
    pose(PLANS[3] - .26, r * np.interp(u, [0, .24, .34, t4b - PLANS[3], t4b - PLANS[3] + .1], [.7, .9, .3, .3, .6]), -15, -.3)
    pose(w(4, 3) + .05, froisse(.24, 60), -21)
    pose(w(4, 3) + .05, boing(230, .26), -23)
    coup(w(4, 4), -14, -.2)
    coup(w(4, 5), -11, .2)
    for i in range(4):
        pose(t4b + i * .2024, pas(.15), -15, .6 - .05 * i)
    pose(t4c + .04, boing(190, .34), -17)
    pose(t4c + .06, froisse(.3, 80), -18)
    S(t4c + .1, -21, d=.24, de=500, vers=2800)
    S(w(4, 9) + .2, -25, d=.26, de=700, vers=2600)
    pose(w(4, 12), ting(2637, .6), -19, .3)
    pose(w(4, 12) + .04, eclats(5, .3, f=[2637, 3322, 3951]), -26, .3)
    # 5. Il le prend. « Stop handing CDs out! » : plus de musique, quatre coups, et la pile s'écroule.
    pose(w(5, 1) + .04, papier(.16), -19, .3)
    S(w(5, 2) + .1, -20, d=.26, de=2400, vers=700, sommet=.4)
    pose(w(5, 2) + .06, plop(300, .14), -20)
    t5b = w(5, 4) - .08
    S(t5b, -21, d=.24, de=400, vers=2600)
    pose(w(5, 5), choc(118, 30, .5, .8), -7)
    pose(w(5, 6), choc(130, 38, .36, .6), -11)
    pose(w(5, 7), choc(126, 36, .38, .6), -10)
    pose(w(5, 8), choc(100, 28, .55, .9), -6)
    for k in (5, 6, 7):
        pose(w(5, k) + .02, cliquetis(6, .12), -24, -.4)
    pose(w(5, 8) + .04, cliquetis(80, .9), -15.5, -.2)
    # 6. Le tas de CD, le CD qui devient un téléphone, les trois prises, le clap.
    pose(PLANS[5] + .02, cliquetis(14, .3), -19)
    pose(w(6, 2) - .04, cliquetis(46, .5), -15)
    pose(w(6, 2) - .02, boing(210, .34), -18)
    pose(w(6, 2), choc(140, 44, .3, .3), -13)
    S(w(6, 3) + .1, -20, d=.34, de=500, vers=3200)
    pose(w(6, 3) + .12, ting(3136, .5), -21)
    for i, a in enumerate((w(6, 5) - .02, w(6, 6) - .06, w(6, 6) + .08, w(6, 7) - .02)):
        pose(a, plop([392, 494, 587, 740][i], .14), -18, [-.5, .5, -.3, .3][i])
        S(a, -29, d=.16, de=600, vers=2400)
    for i, a in enumerate((w(6, 8), w(6, 8) + .2, w(6, 9))):
        pose(a, plop([523, 659, 784][i], .16), -16, [-.5, 0, .5][i])
    pose(w(6, 10), eclats(4, .16, f=[2093, 2637, 3136, 4186]), -21)
    S(CLAC, -25, d=.26, de=400, vers=3000, sommet=.9)
    pose(CLAC, A.claquoir(), -8)
    S(BEAT + 2 * TM, -21, d=.24, de=500, vers=3000)
    for i in range(12):
        pose(BEAT + 2 * TM + .028 * i, plop(660 + 55 * i, .07), -26, .8 * np.sin(i * 2.3))
    # 7. Elle dort encore ; dix mois de calendrier ; la chaîne du wagon, le sommet, la descente.
    nuit(PLANS[6], w(7, 5), -28)
    pose(PLANS[6] + .02, ronfle(.55), -23, -.2)
    t0, t7b = w(7, 2) - .06, w(7, 5) - .04
    pt = (t7b - .2 - t0) / 10
    for i in range(11):
        pose(t0 + i * pt - .03, papier(.1), -18, .4 * (-1) ** i)
        pose(t0 + i * pt, tic(1500 + 90 * i), -21)
    pose(t0 + 10 * pt, choc(150, 48, .26, .5), -13)
    pose(t7b - .1, froisse(.2, 50), -25)
    ta = w(7, 9)
    S(t7b, -21, d=.26, de=400, vers=2400)
    nc = int((ta - t7b) / .058)
    for i in range(nc):                                         # clac, clac, clac : la montée
        pose(t7b + .058 * i, tic(700 + 60 * (i % 2)), -15 + 2 * i / nc, -.2)
        pose(t7b + .058 * i, choc(210, 120, .05, .6), -25, -.2)
    coup(w(7, 7), -13, -.3)
    coup(w(7, 8), -12, .3)
    S(ta - .1, -24, d=.4, de=400, vers=1800, sommet=.85)
    pose(ta - .06, choc(120, 32, .5, .7), -9)
    pose(ta - .04, ting(2093, .9), -19)
    pose(ta + .02, A.foule(PLANS[8] - ta - 1.4), -25)
    S(ta + .22, -17, d=.5, de=2600, vers=500, sommet=.35)
    # 8. Trois bosses, trois jours ; l'ombre, le papier crevé, « SIGNED! ».
    for i in range(3):
        a = w(8, i)
        pose(a - .02, papier(.12), -20)
        pose(a, choc(170, 62, .2, .5), -13)
        S(a + .14, -23, d=.22, de=600, vers=2400)
    t8b, paf8 = w(8, 4) - .02, w(8, 5) + .02
    pose(t8b - .3, moteur(.34, 60, 110), -22)
    S(paf8 - .01, -15, d=paf8 - t8b + .12, de=180, vers=1600, sommet=.96)
    pose(paf8, choc(100, 28, .55, .9), -6)
    pose(paf8, papier(.42), -10)
    pose(paf8 + .02, froisse(.6, 170), -13)
    pose(w(8, 6), choc(112, 32, .5, .8), -8)
    pose(w(8, 6) + .02, ting(2637, .6), -20)
    # 9. Elle atterrit au sommet, deux numéros un, deux pochettes.
    tp = w(9, 2)
    pose(PLANS[8], glisse(900, 260, tp - PLANS[8]), -25, -.3)
    pose(tp, choc(100, 30, .5, .5), -8)
    pose(tp, froisse(.4, 110), -14)
    pose(tp + .08, boing(180, .3), -22)
    pose(tp + .01, choc(150, 46, .2, .4), -16)
    for i, a in enumerate((w(9, 3), w(9, 4))):
        pose(a, choc(120 - 8 * i, 32, .46, .5), -11)
        pose(a + .06, ting([2093, 2637][i], .9), -22, [-.4, .4][i])
        pose(a + .02, eclats(6, .3, f=[2637, 3322, 3951, 5274]), -24, [-.4, .4][i])
    pose(w(9, 3), A.foule(PLANS[9] - w(9, 3)), -25)
    to, tn = w(9, 7), w(9, 9)
    S(to, -17, d=.34, de=300, vers=1800, sommet=.5)
    pose(to, choc(130, 40, .34, .5), -12, -.4)
    pose(tn, zap(), -17, .4)
    pose(tn, choc(130, 40, .34, .5), -12, .4)
    # 10. La photo, puis la station : les deux pompes, les aiguilles, le moteur qui tremble, le feu.
    pose(PLANS[9] - .06, tic(2600), -13)
    pose(PLANS[9] - .01, tic(1500), -13)
    pose(PLANS[9] + .05, papier(.2), -20)
    pose(PLANS[9] + .05, choc(150, 50, .22, .3), -14)
    pose(PLANS[9] + .22, ronfle(.9), -23, -.1)
    pose(w(10, 4), choc(160, 60, .16, .3), -18)
    t10 = w(10, 5) - .06
    S(t10, -20, d=.3, de=500, vers=3000)
    for a, f, c in ((w(10, 7), 2093, -.5), (w(10, 9), 2637, .5)):
        coup(a, -11, c * .4)
        pose(a, ting(f, .7), -20, c)
        pose(a + .02, A.bruit(.4, 100, 140) * np.linspace(1, 0, int(.4 * SR)), -29, c)
    tg = w(10, 12)
    for i in range(9):
        pose(w(10, 7) + .13 * i, plop(180 + 22 * i, .12), -22, -.4 + .1 * i)      # l'essence qui coule
    m = moteur(tg - w(10, 9), 38, 120)
    pose(w(10, 9), m * np.linspace(.15, 1, len(m)) ** 1.6, -15)
    pose(w(10, 10), glisse(240, 1500, tg - w(10, 10)), -23)
    pose(tg, explose(.95), -6)
    pose(tg + .02, froisse(.5, 120), -20)
    # 11. La chute, le même endroit, le CD tendu, la neige, puis la question repart mot par mot.
    tf = w(11, 2)
    pose(PLANS[10] - .08, glisse(1900, 420, tf - PLANS[10] + .08), -21)
    pose(tf, choc(96, 28, .55, .6), -6)
    pose(tf, froisse(.5, 150), -13)
    pose(tf + .06, boing(150, .4), -18)
    pose(tf + .3, choc(130, 60, .16, .2), -20)
    ty, tu, te = w(11, 4), w(11, 7), w(11, 8)
    S(ty, -18, d=.26, de=500, vers=3000)
    pose(ty + .02, choc(140, 44, .3, .5), -12)
    pose(ty + .06, ting(2637, .7), -19, .3)
    S(tu + .08, -22, d=.26, de=700, vers=2800)
    pose(tu + .1, plop(640, .16), -16, .3)
    pose(tu + .13, ting(3136, .5), -23, .3)
    v = vent(PLANS[11] - tu, 260, 1300)
    u = np.arange(len(v)) / SR / (PLANS[11] - tu)
    pose(tu, v * np.interp(u, [0, .35, .7, 1], [0, 1, .7, .1])[:, None], -20)
    S(te + .24, -24, d=.24, de=2200, vers=600, sommet=.4)
    pose(te + .46, froisse(.24, 50), -25)
    # 12. L'appel, comme dans toutes les vidéos ; le vent de la rue revient avec la question.
    appel(pose, w, 12)
    return piste[:n]


A.musique, A.bruitages = E.musique('g', MORCEAUX, A.lire, COUVERTS), bruitages
if __name__ == '__main__':
    A.main(*sys.argv[1:4])
