#!/usr/bin/env python3
"""La fin commune à toutes les vidéos (règle du 29/12) : « Comment SNIPPET, and I'll send you the LINK. »

  python3 -I promo/questions-rap/appel.py <film> <voix du film> <voix de l'appel> <seconde où couper> <images d'avant> <temps d'avant> <sortie.mp3>

Coupe la voix du film à la seconde donnée (juste après la dernière réponse), y colle l'appel, récrit temps-<film>.json (les mots de l'appel
deviennent le dernier plan, « appel » donne images et temps musicaux). La vitesse de la musique et le blanc du clap ne bougent pas : toutes les
images d'avant la coupe restent bonnes.
"""
import json, subprocess, sys
from pathlib import Path
import numpy as np

SR, IPS, TM, ECART, RESTE = 48000, 30, 60 / 135, .07, .42
ICI = Path(__file__).resolve().parent


def lire(f):
    return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).astype(float)


x, voix, appel, coupe, images, temps, sortie = sys.argv[1:8]
coupe, images, temps = float(coupe), int(images), int(temps)
f = ICI / f'temps-{x}.json'
T = json.loads(f.read_text())
if 'appel' in T:
    sys.exit(f'{f.name} a déjà son appel : remettre l\'ancien fichier d\'abord')
pause = images / IPS - T['duree']
v, a = lire(voix)[:int(coupe * SR)], lire(appel)
v[-1920:] *= np.linspace(1, 0, 1920)
a = a * 10 ** (4.2 / 20)                                  # l'appel sort plus doux que les autres phrases
a = np.tanh(a * 1.05) / 1.05 if np.abs(a).max() > .95 else a
de = coupe + ECART
fin = de + len(a) / SR + pause + RESTE
n = int(np.ceil(fin * IPS))
duree = n / IPS - pause
son = np.zeros(int(round(duree * SR)))
son[:len(v)] = v
i = int(de * SR)
son[i:i + len(a)] += a[:len(son) - i]
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', '256k', sortie], input=son.astype(np.float32).tobytes(), check=True)
p = len(T['plans']) + 1
T['mots'] = [m for m in T['mots'] if m[1] < coupe - .02]
T['mots'][-1][2] = min(T['mots'][-1][2], round(coupe, 3))
T['mots'] += [[m['mot'], round(de + m['debut'], 3), round(de + m['fin'], 3), p] for m in json.loads(Path(appel).with_suffix('.json').read_text())['mots']]
T['plans'].append(round(de, 3))
k = int(np.ceil(duree * IPS))
niveau = [np.sqrt(np.mean(son[max(0, j * SR // IPS - 1200):j * SR // IPS + 1200] ** 2) + 1e-12) for j in range(k)]
T['bouche'] = T['bouche'][:int(coupe * IPS)] + [round(float(b), 2) for b in np.clip((20 * np.log10(niveau) + 37.8) / 25.8, 0, 1)][int(coupe * IPS):]
T['duree'], T['appel'] = round(duree, 5), dict(images=n, temps=n * temps / images)
f.write_text(json.dumps(T, ensure_ascii=False))
print(f'{f.name} : {n} images ({n / IPS:.2f} s), appel à {de + pause:.2f} s du film, dernier mot fini à {de + pause + len(a) / SR:.2f} s')
