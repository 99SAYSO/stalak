#!/usr/bin/env python3
"""Recoupe une voix déjà faite, sans la refaire : on garde des morceaux de la même prise, dans l'ordre voulu, coupés dans les silences.
Sert à la règle du 30/12 : dans un reel « A contre B », la comparaison (« Rapper A ») commence vers 2,2 s, comme dans « 97 views ».

python3 recoupe.py <voix.mp3> <mots.json> <sortie.wav> <mots-sortie.json> a-b [a-b…] [s0.03 = silence ajouté]"""
import json, subprocess, sys
import numpy as np
SR = 48000


def main(voix, mots, sortie, mots_s, *plan):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', voix, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    x, m, bouts, neuf, t = np.frombuffer(r, np.float32), json.load(open(mots)), [], [], 0.
    f = int(.006 * SR); monte = np.linspace(0, 1, f)
    for p in plan:
        if p[0] == 's': bouts.append(np.zeros(int(float(p[1:]) * SR), np.float32)); t += len(bouts[-1]) / SR; continue
        a, b = (float(v) if v else None for v in p.split('-')); a = a or 0.; b = len(x) / SR if b is None else b
        y = x[int(a * SR):int(b * SR)].copy()
        if a > 0: y[:f] *= monte
        if b < len(x) / SR - .01: y[-f:] *= monte[::-1]
        # un mot appartient au morceau qui contient son milieu
        neuf += [[w, round(max(d, a) - a + t, 3), round(min(e, b) - a + t, 3), *q] for w, d, e, *q in m if a <= (d + e) / 2 < b]
        bouts.append(y); t += len(y) / SR
    z = np.concatenate(bouts); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'pcm_s24le', sortie], input=z.astype(np.float32).tobytes(), check=True)
    json.dump(neuf, open(mots_s, 'w'), ensure_ascii=False, indent=0)
    print(f'{len(z) / SR:.3f} s, {len(neuf)} mots sur {len(m)}'); print(' | '.join(f'{w[0]} {w[1]}-{w[2]}' for w in neuf))


main(*sys.argv[1:5], *sys.argv[5:])
