"""Le son du reel « Why two F's? » (fflex) : la voix, « Canadian » sans paroles, son vrai snippet en grand et les bruitages.

    python3 promo/questions-rap/son-d.py <voix-entiere.mp3> <canadian-sans-paroles.flac> <dossier de sortie> <video-du-snippet.mp4>

Le mélange est celui de son-a.py, qu'on charge ici. « Canadian » joue sous la voix depuis son départ de beat et se coupe sur « Listen. ».
Le son d'origine du snippet passe alors en grand, calé sur l'image, pendant 5 mesures. Puis « Canadian » revient sous la dernière
question, sur les 9 temps qui mènent à un nouveau couplet, donc à la première image : la vidéo tourne en boucle.
"""
import importlib.util, json, sys
from pathlib import Path
import numpy as np

ICI = Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location('son_a', ICI / 'son-a.py')
A = importlib.util.module_from_spec(spec)
spec.loader.exec_module(A)
SR, choc, ting, eclats, souffle, plop, tic, papier, froisse, caisse, glisse, bruit = (getattr(A, n) for n in 'SR choc ting eclats souffle plop tic papier froisse caisse glisse bruit'.split())

T = json.loads((ICI / 'temps-d.json').read_text())
FIN, BATTEMENTS = 1415 / 30, 110                   # comme dans film-d.js
TEMPS = FIN / BATTEMENTS
A.T, A.FIN, A.BATTEMENTS, A.TEMPS = T, FIN, BATTEMENTS, TEMPS
A.BPM, A.DEBUT = 140., 6.626                       # « Canadian » : son tempo, et le départ de son beat dans le fichier
i_listen = next(i for i, m in enumerate(T['mots']) if m[0] == 'Listen.')
A.T_PAUSE, A.PAUSE = T['mots'][i_listen][2] - .02, FIN - T['duree']
# film-d.js coupe la voix au même endroit et lance le snippet un dixième de seconde plus tard.
T_SNIPPET, SNIPPET = T['mots'][i_listen][2] + .1 - .02, 5 * 4 * 60 / 148
A.CLAC, A.BEAT = T['mots'][i_listen][1] - .03, T_SNIPPET
A.MORCEAUX = [(0, 0), (101, 23)]                    # (temps du film, temps du morceau) : 0 = le départ du beat
A.SANS_BASSE = []
A.MELODIE, A.BASSE, A.MELODIE_EN_GRAND = (10 ** (db / 20) for db in (-15, -8, -2))

MOTS = {p: [A.film(m[1]) for m in T['mots'] if m[3] == p] for p in range(1, 11)}
PLANS = [A.film(v) for v in T['plans']] + [FIN]
w = lambda plan, i: MOTS[plan][i]
musique_a = A.musique


def musique(f, n):
    """« Canadian », avec le snippet à sa place au milieu (sa basse reste avec lui)."""
    melodie, basse = musique_a(f, n)
    a, b = round((A.CLAC + .03) * SR), round((A.T_PAUSE + A.PAUSE + .02) * SR)
    melodie[a:b] = basse[a:b] = 0
    i = round(T_SNIPPET * SR)
    s = A.lire(sys.argv[4])[:b - i]
    melodie[i:i + len(s)] = s
    return melodie, basse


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
    boum = lambda t, db=-12: pose(t, choc(130, 38, .34, .6), db)
    # 1. La question, un F après l'autre.
    pose(0, choc(140, 42, .34, .2), -13)
    pose(w(1, 7), choc(150, 48, .24, .4), -16)
    boum(w(1, 8), -13)
    # 2. Le premier bâille ; le deuxième tombe du ciel.
    pose(w(2, 1), glisse(300, 150, .7), -27)
    pose(w(2, 8) - .34, glisse(1100, 240, .34), -23)
    pose(w(2, 8), choc(110, 32, .5, .7), -8)
    pose(w(2, 8), froisse(.3, 70), -18)
    # 3. Son nom, son pays, son but.
    S(PLANS[2], -23, d=.26, de=500, vers=2400)
    boum(w(3, 2), -11)
    pose(w(3, 2) + .02, eclats(5, .24), -27)
    S(w(3, 5) - .04, -20, d=.34, de=300, vers=1500)
    pose(w(3, 5), choc(150, 46, .26, .4), -15)
    for i in range(7):
        pose(w(3, 7) + .13 * i, tic(2600), -20, .7 * (-1) ** i)
    boum(w(3, 13), -11)
    pose(w(3, 13), A.foule(PLANS[3] - w(3, 13)), -24)
    # 4. Dans sa tête : le trône de Drake, puis le sien et la couronne.
    S(PLANS[3], -22, d=.3, de=400, vers=2600)
    S(w(4, 3), -21, d=.32, de=2600, vers=500)
    boum(w(4, 4), -12)
    S(w(4, 5) + .1, -23, d=.3, de=500, vers=2200)
    pose(w(4, 8), choc(120, 36, .4, .6), -10)
    pose(w(4, 8) + .02, eclats(7, .3, f=[2637, 3322, 3951, 5274]), -23)
    S(w(4, 9), -23, d=.3, de=2200, vers=500)
    # 5. Le travail : 2024, puis douze posts, chacun un peu plus haut.
    pose(w(5, 1), plop(420), -20)
    pose(w(5, 5), choc(150, 44, .28, .5), -14)
    S(w(5, 6), -23, d=.26, de=500, vers=2200)
    pose(w(5, 9), tic(2200), -15)
    boum(w(5, 11), -12)
    a, b = w(5, 12), w(5, 16)
    for i in range(12):
        pose(a + (b - a) * i / 11, plop(392 * 2 ** (i / 12), .1), -20, .5 * np.sin(i * 2))
    pose(w(5, 15), choc(150, 46, .24, .4), -17)
    pose(w(5, 17), choc(150, 46, .24, .4), -16)
    boum(w(5, 18), -10)
    pose(w(5, 18) + .02, eclats(8, .3), -25)
    # 6. Tout le monde hurle ; lui, il chante ; la vieille radio.
    pose(PLANS[5], A.foule(w(6, 7) - PLANS[5] - .1, 60), -21)
    for i in range(5):
        pose(PLANS[5] + .06 + i * .24, choc(190, 70, .16, .8), -17, .5 * (-1) ** i)
    boum(w(6, 6), -12)
    pose(w(6, 8), ting(2093, .6), -21)
    S(w(6, 9), -25, d=.26, de=2200, vers=500)
    pose(w(6, 12), bruit(.35, 500, 3500) * np.linspace(1, 0, int(.35 * SR)), -29)
    pose(w(6, 15), choc(150, 48, .22, .3), -18)
    # 7. Le compteur, puis la scène.
    pose(w(7, 1), choc(150, 46, .26, .5), -15)
    a, b = w(7, 2), w(7, 6)
    for k in np.linspace(0, 1, 26):
        pose(a + (b - a) * k ** .8, tic(1500 + 1300 * k), -30 + 4 * k)
    boum(b, -10)
    pose(b, caisse()[:int(.6 * SR)] * np.linspace(1, 0, int(.6 * SR)), -17)
    pose(w(7, 7) + .04, papier(.24), -19)
    pose(w(7, 7) + .04, choc(150, 48, .24, .4), -14)
    pose(w(7, 8), A.foule(PLANS[7] - w(7, 8)), -22)
    boum(w(7, 10), -13)
    pose(w(7, 13), choc(150, 46, .26, .4), -14)
    # 8. « Canadian ».
    S(PLANS[7], -23, d=.28, de=500, vers=2200)
    boum(w(8, 4), -10)
    pose(w(8, 6), plop(520), -19)
    # 9. « MVP » : la coupe en or ; trois prises, un sapin, stalak.app.
    pose(w(9, 0), plop(360), -20)
    pose(w(9, 5), choc(150, 46, .3, .5), -11)
    pose(w(9, 5) + .02, eclats(7, .3, f=[2637, 3322, 3951, 5274]), -23)
    for i, k in enumerate((6, 6, 7)):
        pose(w(9, k) + (.14 if i == 1 else 0), plop([523, 659, 784][i], .16), -16, [-.5, 0, .5][i])
    pose(w(9, 9), choc(140, 42, .26, .4), -14)
    pose(w(9, 10), eclats(4, .16, f=[2093, 2637, 3136, 4186]), -20)
    S(w(9, 17) - .02, -22, d=.26, de=400, vers=3000, sommet=.9)
    pose(w(9, 17), A.claquoir(), -10)
    # 10. Retour à la question ; le deuxième F retombe.
    S(PLANS[9], -21, d=.3, de=2600, vers=500)
    boum(w(10, 2), -13)
    pose(w(10, 4), glisse(600, 1100, .2), -24)
    pose(w(10, 5), plop(700), -18)
    pose(w(10, 7), choc(150, 48, .24, .4), -15)
    pose(w(10, 9) - .04, choc(110, 32, .4, .6), -10)
    for i, d in enumerate((.24, .12)):
        pose(FIN - d, choc(150 + 14 * i, 48, .12, .25), -18)
    return piste[:n]


A.musique, A.bruitages = musique, bruitages
if __name__ == '__main__':
    A.main(*sys.argv[1:4])
