"""« Emotions », la musique de toutes les vidéos rap (choix du propriétaire, le 29/12 à 1 h 35), posée sur un film qui a une GRILLE.

Le morceau reste tel quel, à sa vraie vitesse : ni filtre, ni basse renforcée, ni saturation (son avis du 29/12 à 1 h 52, mélange validé
à 1 h 56 sur « What song? »). Il se tait seulement là où l'histoire veut un silence, puis repart pile sur l'image. Son volume est réglé par
son-a.py. Fichier : /mnt/project-files/videos-explicatives/musique/originaux/emotions-che-type-beat.mp3 ; plan du morceau : notes du projet,
musique-videos-rap. À éviter : les temps 61 à 64, où une voix parle.
"""
import json, re
from pathlib import Path
import numpy as np

ICI = Path(__file__).resolve().parent
BPM, DEBUT, SR = 135, .092, 48000                  # premier temps du morceau à 0,092 s
T = 60 / BPM


def grille(film):
    """La GRILLE écrite dans film-<film>.js : [à partir de, instant, temps du morceau joué à cet instant]."""
    return json.loads(re.search(r'GRILLE = \{ bpm: 135, departs: (\[\[.+?\]\]) \}', (ICI / f'film-{film}.js').read_text())[1])


def reperes(film):
    """La durée du film et l'instant où le refrain retombe (BEAT), écrits dans film-<film>.js par change-voix.py."""
    js = (ICI / f'film-{film}.js').read_text()
    return int(re.search(r'IMAGES = (\d+)', js)[1]) / 30, float(re.search(r'BEAT = ([\d.]+);', js)[1])


def musique(film, morceaux, lire, couverts=()):
    """Rend la fonction musique(fichier, n) attendue par son-a.py.

    morceaux : [(début, fin, instant, temps du morceau joué à cet instant), …], en secondes du film. Deux morceaux qui se touchent
    s'enchaînent sans trou ; sinon la musique se tait entre les deux. couverts : les instants où un coup cachait un petit mot (couvert.py),
    le beat y baisse de 6 dB le temps du mot.
    """
    g = grille(film)
    for a, b, t, m in morceaux:                    # le son et les images battent ensemble, à 6 ms près
        for u in (a + .01, b - .01):
            _, gt, gm = [d for d in g if d[0] <= u][-1]
            ecart = (m + (u - t) / T - gm - (u - gt) / T + .5) % 1 - .5
            assert abs(ecart) * T < .006, f'film {film}, {u:.2f} s : la musique est décalée de {ecart * T * 1000:.0f} ms par rapport aux images'
        d, f = (m + (v - t) / T for v in (a, b))
        assert d >= 0 and (f <= 61 or d >= 64.2), f'film {film}, {a:.2f} s : la voix du producteur'

    def joue(fichier, n):
        son, piste = lire(fichier), np.zeros((n, 2))
        for k, (a, b, t, m) in enumerate(morceaux):
            colle_avant = k and abs(morceaux[k - 1][1] - a) < .001
            colle_apres = k + 1 < len(morceaux) and abs(morceaux[k + 1][0] - b) < .001
            # Un enchaînement se croise sur 25 ms, finies 2 ms avant le temps ; un départ s'ouvre en 6 ms, 2 ms avant l'attaque ; un arrêt se ferme en 60 ms.
            ouvre, ferme = (1200 if colle_avant else 288), (1200 if colle_apres else 2880)
            i = max(0, round(a * SR) - 96 - ouvre) if a > 0 else 0
            j = min(n, round(b * SR) - (96 if colle_apres else 0))
            debut = round((DEBUT + (m - t / T) * T) * SR) + i
            s = son[debut:debut + j - i].copy()
            if a > 0:
                s[:ouvre] *= np.sin(np.linspace(0, np.pi / 2, ouvre))[:, None]
            if j < n:
                s[-ferme:] *= np.cos(np.linspace(0, np.pi / 2, ferme))[:, None]
            piste[i:j] += s
        q = np.arange(n) / SR
        for c in couverts:
            piste *= np.interp(q, [c - .12, c - .05, c + .08, c + .16], [1, .5, .5, 1])[:, None]
        return piste, np.zeros((n, 2))
    return joue
