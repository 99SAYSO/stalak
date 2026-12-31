#!/usr/bin/env python3
"""Pose la voix sur le minutage de l'original, phrase par phrase, sans changer son timbre.

    python3 promo/hook-bandlab/voix.py <prise-entière.mp3> <mots.json> <voix-calee.wav>

mots.json : [["Don't", début, fin], …], les minutages rendus avec la voix (ils peuvent se tromper de 0,4 s : les coupes se font toujours dans
le creux le plus calme entre deux phrases). Une seule prise pour tout le script : rien n'est redit à part, donc la voix ne change pas.
"""
import json, re, subprocess, sys, tempfile
from pathlib import Path
import numpy as np

SR, FIN = 48000, 21.7
# chaque phrase, avec son début et sa fin dans l'original (en secondes)
PHRASES = [("Don't delete BandLab", .12, 1.34), ('Not yet', 1.80, 2.34), ('First', 2.78, 3.20), ('get your songs out', 3.28, 4.06), ('Every single one', 4.28, 5.28),
           ('Then bring them to Stalak', 5.52, 6.98), ('All of them', 7.16, 7.70), ('Because', 7.84, 8.10), ('January 22nd', 8.12, 9.40), ('the studio goes behind a membership', 9.48, 11.24),
           ('Now film', 11.52, 12.20), ('your takes', 12.27, 13.05), ('We sync them', 13.38, 14.12), ('We cut them', 14.22, 14.98), ('Snippets', 15.14, 15.80), ('Done', 15.94, 16.40),
           ('By January 21st', 16.60, 17.78), ('Okay', 18.06, 18.42), ('now you can delete it', 18.74, 19.94)]
LENT, VITE = .90, 1.22          # on n'étire ni ne presse jamais une phrase plus que cela


def lire(f, filtre=None):
    b = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(f), *(['-af', filtre] if filtre else []), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(b, np.float32).astype(np.float64)


def ecrire(f, s):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'pcm_s24le', str(f)], input=s.astype(np.float32).tobytes(), check=True)


def force(s):
    """La force de la voix, une mesure par 5 ms."""
    p = np.convolve(s ** 2, np.ones(720) / 720, 'same')[::240]
    return 10 * np.log10(p + 1e-10)


def main(prise, mots, sortie):
    s, M = lire(prise), json.loads(Path(mots).read_text())
    e = force(s)
    seuil = np.percentile(e, 90) - 32
    # 1. ranger les mots dans les phrases, en comptant les mots
    i, bornes = 0, []
    for texte, _, _ in PHRASES:
        n = len(texte.split())
        bornes.append((M[i][1], M[i + n - 1][2], ' '.join(m[0] for m in M[i:i + n])))
        i += n
    assert i == len(M), f'{i} mots attendus, {len(M)} reçus'
    # 2. couper dans le creux le plus calme entre deux phrases
    coupes = [0.]
    for (_, fin, _), (deb, _, _) in zip(bornes, bornes[1:]):
        a, b = int((min(fin, deb) - .12) * 200), int((max(fin, deb) + .10) * 200)
        a = max(a, int(coupes[-1] * 200) + 4)
        calme = np.convolve(e[a:b], np.ones(5) / 5, 'same')
        coupes.append((a + int(calme.argmin())) / 200)
    coupes.append(len(s) / SR)
    # 3. poser chaque phrase à sa place
    x = np.zeros(round(FIN * SR))
    for k, (texte, d, f) in enumerate(PHRASES):
        a, b = int(coupes[k] * 200), int(coupes[k + 1] * 200)
        ou = np.where(e[a:b] > seuil)[0]
        a, b = max(a, a + ou[0] - 3), min(b, a + ou[-1] + 9)
        q = s[a * 240:b * 240].copy()
        for n, sens in ((round(.006 * SR), 1), (round(.025 * SR), -1)):
            r = np.linspace(0, 1, n)
            if sens > 0:
                q[:n] *= r
            else:
                q[-n:] *= r[::-1]
        vite = float(np.clip(len(q) / SR / (f - d), LENT, VITE))
        if abs(vite - 1) > .015:
            with tempfile.TemporaryDirectory() as t:
                ecrire(f'{t}/a.wav', np.pad(q, (2400, 2400)))
                q = lire(f'{t}/a.wav', f'rubberband=tempo={vite}:formant=preserved:pitchq=quality:transients=smooth')
                q = q[round(2400 / vite):len(q) - round(2400 / vite)]
        i = round((d - .015) * SR)
        libre = round((PHRASES[k + 1][1] - .02) * SR) - i if k + 1 < len(PHRASES) else len(x) - i
        alerte = f'  DÉBORDE de {(len(q) - libre) / SR:.2f} s' if len(q) > libre else ''
        q = q[:len(x) - i]
        x[i:i + len(q)] += q
        print(f'{d:5.2f} s  {bornes[k][2]:<40} dite en {(b - a) / 200:.2f} s, voulue {f - d:.2f} s, vitesse x{vite:.2f}{alerte}')
    ecrire(sortie, x)


if __name__ == '__main__':
    main(*sys.argv[1:4])
