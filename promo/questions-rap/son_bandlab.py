"""Le son des reels BandLab (films i à n) : tout ce qui est commun. Chaque son-<film>.py donne ses temps, sa musique et ses bruitages.

Le mélange (voix devant, musique de Stalak loin derrière, -14 LUFS) est celui de son-a.py ; les bruitages viennent de son-a, b, g et h.
"""
import importlib.util, json
from pathlib import Path
import numpy as np

ICI = Path(__file__).resolve().parent


def charge(nom):
    spec = importlib.util.spec_from_file_location(nom.replace('-', '_'), ICI / f'{nom}.py')
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    return m


H = charge('son-h')
G, A, B = H.G, H.A, H.B
SR, choc, ting, eclats, souffle, plop, tic, papier, froisse, caisse, glisse, bruit, rampe, secondes = (getattr(A, n) for n in 'SR choc ting eclats souffle plop tic papier froisse caisse glisse bruit rampe secondes'.split())


class Film:
    """Les temps d'un film, comme dans film-<cle>.js. clac, silences et morceaux se comptent en temps de musique."""

    def __init__(self, cle, images, battements, clac, morceaux, silences, plein, pause=(6, 'beat.')):
        T = json.loads((ICI / f'temps-{cle}.json').read_text())
        self.FIN, self.TEMPS = images / 30, images / 30 / battements
        A.T, A.FIN, A.BATTEMENTS, A.TEMPS = T, self.FIN, battements, self.TEMPS
        mot = next(m for m in T['mots'] if m[0] == pause[1] and m[3] == pause[0])
        A.T_PAUSE, A.PAUSE = mot[2] - .02, self.FIN - T['duree']
        A.CLAC = A.BEAT = self.CLAC = clac * self.TEMPS
        A.MORCEAUX, A.SANS_BASSE = morceaux, []
        self.silences, self.plein = silences, plein
        plans = sorted({m[3] for m in T['mots']})
        A.MOTS = self.MOTS = {p: [A.film(m[1]) for m in T['mots'] if m[3] == p] for p in plans}
        A.PLANS = self.PLANS = [A.film(v) for v in T['plans']] + [self.FIN]
        A.w = self.w = lambda plan, i: self.MOTS[plan][i]
        A.lire = B.lire_a

    def musique(self, f, n):
        melodie, basse = G.musique_a(f, n)
        t = np.arange(n) / SR / self.TEMPS
        k = np.ones(n)
        for a, b in self.silences:
            k *= np.interp(t, [a - .06, a, b - .008, b - .002], [1, 0, 0, 1])
        s = np.arange(n) / SR                      # les derniers mots passent, puis la musique prend toute la place, pile sur un temps
        k *= np.interp(s, [self.CLAC - .01, self.CLAC, self.plein * self.TEMPS - .03, self.plein * self.TEMPS - .004], [1, .2, .2, 1])
        return melodie * k[:, None], basse * k[:, None]

    def lance(self, bruitages, argv):
        def tout(n):
            p = Piste(n)
            bruitages(p)
            return p.son[:n]
        A.musique, A.bruitages = self.musique, tout
        if argv:
            A.main(*argv)


class Piste:
    def __init__(self, n):
        self.son = np.zeros((n + SR * 2, 2))

    def pose(self, t, s, db, cote=0., cale=False):
        """cote : -1 à gauche, 1 à droite. cale : c'est le plus fort du son, pas son début, qui tombe sur t."""
        s = s if s.ndim == 2 else np.stack([s * np.sqrt((1 - cote) / 2), s * np.sqrt((1 + cote) / 2)], 1) * 1.2
        a = int(t * SR) - (int(np.abs(s).sum(1).argmax()) if cale else 0)
        s = s[max(0, -a):]
        a = max(0, a)
        s = s[:max(0, len(self.son) - a)]
        self.son[a:a + len(s)] += s * 10 ** (db / 20)

    def S(self, t, db=-22, **k):                    # une image qui passe
        self.pose(t, souffle(**k), db, cale=True)

    def coup(self, t, db=-13, cote=0.):             # une grosse lettre qui tombe
        self.pose(t, choc(140, 42, .32, .5), db, cote)

    def lourd(self, t, db=-8, cote=0.):             # un gros personnage qui se pose
        self.pose(t, choc(90, 27, .55, .6), db, cote)

    def compte(self, a, b, k0=1500, k1=2800, nb=24, db=-31):
        for k in np.linspace(0, 1, nb):
            self.pose(a + (b - a) * k ** .8, tic(k0 + (k1 - k0) * k), db + 3 * k)

    def air(self, a, b, db, de=240, vers=800):      # le vent, entre deux instants
        v = B.vent(b - a + .05, de, vers)
        u = np.arange(len(v)) / SR
        self.pose(a, v * np.interp(u, [0, .15, b - a - .1, b - a + .02], [0, 1, 1, 0])[:, None], db)

    def tictac(self, a, b, pas, db=-24):            # le réveil qui avance
        t, i = a, 0
        while t < b - .02:
            self.pose(t, choc(900 if i % 2 else 1200, 500, .05, .9), db, .3)
            t, i = t + pas, i + 1

    def prises(self, temps, clac, TEMPS, colle, versions=(4, 6)):
        """Le passage Stalak : les prises filmées, les téléphones qui se collent, le clap, puis une vidéo neuve sur le rythme."""
        for i, a in enumerate(temps):
            self.pose(a, choc(150 + 8 * i, 46, .24, .4), -13)
            self.S(a, -24, d=.16, de=700, vers=3000)
            self.pose(a, tic(2400 + 200 * i), -21)
        for i in range(3):
            self.pose(colle + .08 + .12 * i, plop([523, 659, 784][i], .16), -16 - 2 * i, [-.5, 0, .5][i])
        self.S(clac, -25, d=.24, de=400, vers=3000, sommet=.9)
        self.pose(clac, A.claquoir(), -8)
        for i, k in enumerate(versions):
            self.S(clac + k * TEMPS, -20 + i, d=.24, de=500, vers=3200, sommet=.85)
            self.pose(clac + k * TEMPS, tic(2600), -17 + 2 * i)
        for i in range(8):
            self.pose(clac + 3.5 * TEMPS + .05 * i, plop(523 * [1, 1.26, 1.5, 2, 2.52, 3, 4, 5][i], .1), -26, .6 * np.sin(i * 2))
