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


TM, DEBUT = 60 / 135, .0885      # « Emotions » : 135 temps par minute, premier temps à 0,0885 s


def filtre(s, genre, f, ordre):
    return A.filtre(s, genre, f, ordre)


class Rythme:
    """« Emotions » (choisie le 29/12 à 1 h 35) posée sur un film, à sa vraie vitesse.

    Les plans restent écrits comme pour « Sous l'eau » : 32 calme avec la basse, 96 fort, 88 et moins de 32 sans basse ni batterie.
    Le morceau (en temps) : 0 à 31 sans basse, 32 à 60 basse seule, 64 à 159 et 192 à 319 tout, 320 à 351 sans basse.
    Après chaque silence, la musique repart sur le premier temps d'une mesure, pile sur l'image. Sans silence, un changement attend le temps
    suivant et garde sa place dans la mesure : la caisse claire ne se décale jamais. « courbe » dit aux images où on en est dans le rythme.
    """
    PLACES = {'fort': [96, 128, 256, 192], 'calme': [32, 44, 40], 'vide': [320]}      # jamais 61 à 64 : la voix du producteur

    def __init__(self, morceaux, silences, fin):          # tout en secondes
        role = lambda m: 'fort' if 96 <= m < 128 else 'calme' if 32 <= m < 88 else 'vide'
        roles = [(t, role(m)) for t, m in morceaux]
        en_cours = lambda t: [r for d, r in roles if d <= t + .02][-1]
        departs = [0.] + [b for _, b in silences]
        arrets = [a for a, _ in silences] + [fin]
        tour, self.morceaux, self.courbe, n = dict.fromkeys(self.PLACES, 0), [], [], 0
        for k, (d, a) in enumerate(zip(departs, arrets)):
            if a == fin:
                a = d + int((fin - d) / TM + .12) * TM      # finir sur un temps, pour que la boucle reparte juste
                a = min(a, fin)
            coupes = [(d, en_cours(d))]
            for t, r in roles:
                if d + .02 < t < a - .3:
                    g = d + round((t - d) / TM) * TM
                    if g > coupes[-1][0] + .1:
                        coupes.append((g, r))
            for (g, r), g2 in zip(coupes, [g for g, _ in coupes[1:]] + [a]):
                long, liste = (g2 - g) / TM + round((g - d) / TM) % 4, self.PLACES[r]
                if r == 'calme':
                    liste = [m for m in liste if m + long <= 60.5] or liste[:1]
                m = liste[tour[r] % len(liste)] + round((g - d) / TM) % 4
                assert m + (g2 - g) / TM <= 60.6 or m >= 65, (g, m)
                self.morceaux.append((g, g2, m))
                tour[r] += 1
            v = n + (a - d) / TM
            self.courbe += [[round(d, 4), n], [round(a, 4), round(v, 4)]]
            suivant = departs[k + 1] if k + 1 < len(departs) else fin
            n = max(int(np.ceil(v - 1e-6)), round(v + (suivant - a) / TM))
        self.courbe.append([round(fin, 4), n + n % 2])

    def pose(self, f, n):
        son, piste = A.lire(f, 1), np.zeros((n, 2))
        if son.shape[1] == 1:
            son = son.repeat(2, 1)
        for g, g2, m in self.morceaux:
            i, j = max(0, round(g * SR) - 96), min(n, round(g2 * SR))
            k = round((m * TM + DEBUT) * SR) - (round(g * SR) - i)
            s = son[k:k + j - i].copy()
            if 32 <= m < 61:
                s *= 10 ** (-2.5 / 20)               # la basse y est seule et plus grosse : ramenée au même niveau que le reste (modèle « What song? »)
            if i:
                s[:96] *= np.linspace(0, 1, 96)[:, None]
            s[-480:] *= np.linspace(1, 0, 480)[:, None]
            piste[i:j] += s
        return piste


class Film:
    """Les temps d'un film, comme dans film-<cle>.js. clac, silences et morceaux se comptent en temps de musique."""

    def __init__(self, cle, images, battements, clac, morceaux, silences, plein, pause=(6, 'beat.'), couverts=()):
        self.cle, T = cle, json.loads((ICI / f'temps-{cle}.json').read_text())
        self.appel = 'appel' in T                 # la fin commune « Comment SNIPPET » (appel.py) : le film est plus long, la musique garde sa vitesse
        if self.appel:
            images, battements = T['appel']['images'], T['appel']['temps']
        self.FIN, self.TEMPS = images / 30, images / 30 / battements
        A.T, A.FIN, A.BATTEMENTS, A.TEMPS = T, self.FIN, battements, self.TEMPS
        mot = next(m for m in T['mots'] if m[0] == pause[1] and m[3] == pause[0])
        A.T_PAUSE, A.PAUSE = mot[2] - .02, self.FIN - T['duree']
        A.CLAC = A.BEAT = self.CLAC = clac * self.TEMPS
        U = self.TEMPS
        if self.appel:                            # tout le beat repart quand la mascotte demande le commentaire
            morceaux = [*morceaux, ((T['plans'][-1] + A.PAUSE) / U, 96)]
        self.TM, self.rythme = TM, Rythme([(a * U, m) for a, m in morceaux], [(a * U, b * U) for a, b in silences], self.FIN)
        self.silences, self.plein, self.couverts = silences, plein, couverts     # couverts : en secondes, là où une caisse claire cachait un mot (couvert.py)
        plans = sorted({m[3] for m in T['mots']})
        A.MOTS = self.MOTS = {p: [A.film(m[1]) for m in T['mots'] if m[3] == p] for p in plans}
        A.PLANS = self.PLANS = [A.film(v) for v in T['plans']] + [self.FIN]
        A.w = self.w = lambda plan, i: self.MOTS[plan][i]
        A.lire = B.lire_a

    def musique(self, f, n):
        m = self.rythme.pose(f, n)
        s = np.arange(n) / SR
        for c in self.couverts:                    # le beat baisse de 6 dB, juste le temps d'un petit mot qu'il cachait
            m = m * np.interp(s, [c - .12, c - .05, c + .08, c + .16], [1, .5, .5, 1])[:, None]
        return m, np.zeros((n, 2))

    def lance(self, bruitages, argv):
        def tout(n):
            p = Piste(n)
            bruitages(p)
            if self.appel:
                t, m = self.PLANS[-2], self.MOTS[max(self.MOTS)]
                p.S(t - .04, -24, d=.2, de=500, vers=2600)
                p.coup(m[0] + .03, -14)
                p.lourd(m[1] + .02, -11)
                p.pose(m[3] - .05, glisse(500, 1500, .2), -27)
                for i in range(3):                # le message arrive
                    p.pose(m[7] - .06 + .07 * i, plop([784, 988, 1319][i], .14), -21, .4)
            return p.son[:n]
        if argv:
            f = ICI / f'temps-{self.cle}.json'      # le film lit le rythme avec les minutages
            T = json.loads(f.read_text())
            T['rythme'] = dict(temps=TM, courbe=self.rythme.courbe)
            f.write_text(json.dumps(T, ensure_ascii=False))
            A.musique, A.bruitages = self.musique, tout
            A.CLAC = A.BEAT = self.CLAC + self.plein * TM     # le beat monte quand la voix a fini « on the beat », pile sur un temps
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
