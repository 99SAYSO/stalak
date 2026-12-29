#!/usr/bin/env python3
"""Pose une voix d'une seule prise sur un NOUVEAU reel (pas encore monté) :

  python3 -I promo/questions-rap/pose_voix.py <film> <fiche> <voix réglée.mp3, avec son .json> <voix de sortie.mp3> <plan:mot de la pause> <pause en s> <plan:n du dernier départ de la musique>

1. ramène chaque phrase vers le même volume ; 2. ajoute un silence à la fin, pour laisser lire « Comment SNIPPET » et finir pile sur un temps à 135 ;
3. écrit temps-<film>.json, avec le nombre d'images du film. Le reste du montage suit tout seul : les scènes et le son lisent les mots.
"""
import json, os, subprocess, sys, tempfile
from pathlib import Path
import numpy as np
ICI = Path(__file__).resolve().parent
sys.path.insert(0, str(ICI))
from voix import ffmpeg
SR, TM = 48000, 60 / 135
x, fiche, voix, sortie, pause, P, dep = sys.argv[1:8]
P, (dp, dn) = float(P), map(int, dep.split(':'))
lit = lambda f: np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).astype(float)
s, dits = lit(voix), json.load(open(voix.rsplit('.', 1)[0] + '.json'))['mots']
gains, i = [], 0
for j, m in enumerate(dits):
    if m['mot'][-1] in '.!?…':
        a, b = dits[i]['debut'], m['fin']
        gains.append((a, b, 20 * np.log10(np.sqrt(np.mean(s[int(a * SR):int(b * SR)] ** 2)))))
        i = j + 1
milieu, pts, val = np.median([g[2] for g in gains]), [], []
for a, b, g in gains:
    d = float(np.clip((milieu - g) * .7, -3, 4)); pts += [a, max(b, a + .02)]; val += [d, d]
s = s * 10 ** (np.interp(np.arange(len(s)) / SR, pts, val) / 20)
print('volume des phrases :', ' '.join(f'{g[2] - milieu:+.0f}' for g in gains))
tmp = Path(tempfile.mkdtemp()) / 't.json'
subprocess.run([sys.executable, '-I', str(ICI / 'temps.py'), fiche, voix, str(tmp), pause], check=True, stdout=subprocess.DEVNULL)
T = json.loads(tmp.read_text()); mots = T['mots']
d, fin = [m for m in mots if m[3] == dp][dn][1] + P, len(s) / SR + P
k = int(np.ceil((fin + .6 - d) / TM)); images = round((d + k * TM) * 30); FIN = images / 30
s = np.concatenate([s, np.zeros(int((FIN - fin) * SR))])
ffmpeg(s.astype(np.float32), 'alimiter=limit=0.84:level=false', sortie)
s = lit(sortie); n = int(np.ceil(len(s) / SR * 30))
niveau = [np.sqrt(np.mean(s[max(0, i * SR // 30 - 1200):i * SR // 30 + 1200] ** 2) + 1e-12) for i in range(n)]
T.update(duree=round(FIN - P, 5), bouche=[round(float(b), 2) for b in np.clip((20 * np.log10(niveau) + 37.8) / 25.8, 0, 1)], appel=dict(images=images, temps=FIN / TM))
T['plans'][-1] = round(T['plans'][-1] - .04, 3)
(ICI / f'temps-{x}.json').write_text(json.dumps(T, ensure_ascii=False, separators=(',', ':')))
print(f'{images} images, {FIN:.2f} s, queue {FIN - fin:.2f} s')
