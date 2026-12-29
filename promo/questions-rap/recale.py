#!/usr/bin/env python3
"""Change la voix d'un reel BandLab sans refaire son montage : la nouvelle voix, dite d'UNE seule traite, remplace l'ancienne.

  python3 -I promo/questions-rap/recale.py <film> <voix réglée par voix.py, avec son .json> <voix de sortie.mp3> [queue mini, en secondes]

Règle du 29/12/2026 (« les voix changent ») : jamais de phrase enregistrée à part puis collée, même celle de la fin.
1. ramène chaque phrase vers le même volume (4 dB au plus) ; 2. ajoute un petit silence à la fin pour laisser lire « Comment SNIPPET » ;
3. réécrit temps-<film>.json (mêmes mots, mêmes plans) ; 4. réécrit les temps de musique de son-<film>.py et le clap de film-<film>.js.
"""
import json, re, subprocess, sys
from pathlib import Path
import numpy as np
sys.path.insert(0, str(Path(__file__).resolve().parent))
from voix import ffmpeg

SR, TM, ICI = 48000, 60 / 135, Path(__file__).resolve().parent
x, voix, sortie = sys.argv[1:4]
mini = float(sys.argv[4]) if len(sys.argv) > 4 else .55
lit = lambda f: np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).astype(float)
s, dits = lit(voix), json.load(open(voix.rsplit('.', 1)[0] + '.json'))['mots']
fT, fS, fF = ICI / f'temps-{x}.json', ICI / f'son-{x}.py', ICI / f'film-{x}.js'
V = json.loads(fT.read_text())
assert [m[0] for m in V['mots']] == [m['mot'] for m in dits]
src, film = fS.read_text(), fF.read_text()
p0 = re.search(r"pause=\((\d+), '([^']+)'\)", src)
pause, mot = int(p0[1]), p0[2]

def coupure(s, mots, i):
    """La fin du mot i et le début du suivant, de part et d'autre du vrai silence : le moment le plus calme avant le début du mot suivant."""
    e = np.sqrt(np.convolve(s ** 2, np.ones(480) / 480, 'same'))
    a, b = int(min(mots[i][1] + .02, mots[i][2] - .06) * SR), int(mots[i + 1][1] * SR)
    c = (a + int(e[a:b].argmin())) / SR
    mots[i][2], mots[i + 1][1] = round(c + .02, 3), round(c + .015, 3)
    print(f"  pause après « {mots[i][0]} » à {c:.3f} s ({20 * np.log10(e[a:b].min() + 1e-9):.0f} dB)")


# 1. le même volume du début à la fin
gains, i = [], 0
for j, m in enumerate(dits):
    if m['mot'][-1] in '.!?…' or m['mot'][-2:] in ('.”', '?”') or j == len(dits) - 1:
        a, b = dits[i]['debut'], m['fin']
        gains.append((a, b, 20 * np.log10(np.sqrt(np.mean(s[int(a * SR):int(b * SR)] ** 2)))))
        i = j + 1
milieu = np.median([g[2] for g in gains])
pts, val = [], []
for a, b, g in gains:
    d = float(np.clip((milieu - g) * .7, -3, 4))
    pts += [a, max(b, a + .02)]; val += [d, d]
s = s * 10 ** (np.interp(np.arange(len(s)) / SR, pts, val) / 20)
print('volume des phrases, avant :', ' '.join(f'{g[2] - milieu:+.0f}' for g in gains), '| corrections :', ' '.join(f'{v:+.1f}' for v in val[::2]))

mots = [[m['mot'], m['debut'], m['fin'], v[3]] for m, v in zip(dits, V['mots'])]
coupure(s, mots, next(i for i, m in enumerate(mots) if m[3] == pause and m[0] == mot))
debut = lambda p: next(m[1] for m in mots if m[3] == p)
nb = max(m[3] for m in mots)

# l'ancien temps du film donne le nouveau, mot par mot
U, FIN0 = V['appel']['images'] / 30 / V['appel']['temps'], V['appel']['images'] / 30
P = FIN0 - V['duree']
def axe(M, P):
    tp = next(m for m in M if m[3] == pause and m[0] == mot)[2] - .02
    f = lambda v: v + P if v > tp else v
    A = [0.]
    for m in M:
        A.append(f(m[1]))
        if m[3] == pause and m[0] == mot:
            A += [tp, tp + P]
    return A
A0, A1 = axe(V['mots'], P), axe(mots, P)
passe = lambda t: float(np.interp(t, A0 + [A0[-1] + 9], A1 + [A1[-1] + 9]))
bloc = re.search(r"F = Film\('%s', [\d.]+, [\d.]+, ([\d.]+),\s*(\[.*?\]),\s*(\[.*?\]), (\d+)" % x, src, re.S)
clac, morceaux, silences = float(bloc[1]), eval(bloc[2]), eval(bloc[3])
r = lambda b: round(passe(b * U) / U, 3)

# 2. la queue : la musique finit pile sur un temps
fin_voix, d = len(s) / SR, r(silences[-1][1]) * U
k = int(np.ceil((fin_voix + mini + P - d) / TM - 1e-9))
images = round((d + k * TM) * 30)
queue = images / 30 - P - fin_voix
s = np.concatenate([s, np.zeros(int(queue * SR))])
ffmpeg(s.astype(np.float32), 'alimiter=limit=0.84:level=false', sortie)
s = lit(sortie)

# 3. les minutages
n = int(np.ceil(len(s) / SR * 30))
niveau = [np.sqrt(np.mean(s[max(0, i * SR // 30 - 1200):i * SR // 30 + 1200] ** 2) + 1e-12) for i in range(n)]
bouche = np.clip((20 * np.log10(niveau) + 37.8) / 25.8, 0, 1)
plans = [0.] + [debut(p) for p in range(2, nb)] + [debut(nb) - .04]
images = round((len(s) / SR + P) * 30)
T = dict(duree=round(len(s) / SR, 5), plans=[round(p, 3) for p in plans], mots=mots, bouche=[round(float(b), 2) for b in bouche],
         appel=dict(images=images, temps=images / 30 / U))
fT.write_text(json.dumps(T, ensure_ascii=False, separators=(',', ':')))

# 4. la musique et le clap
c = r(clac)
neuf = f"F = Film('{x}', {images}, {images / 30 / U:.4f}, {c:g},\n         {[(r(a), m) for a, m in morceaux]},\n         {[(r(a), r(b)) for a, b in silences]}, {bloc[4]}"
src = src[:bloc.start()] + neuf + src[bloc.end():]
src = re.sub(r'couverts=\[([\d., ]+)\]', lambda m: 'couverts=[' + ', '.join(f'{passe(float(v)):.2f}' for v in m[1].split(',')) + ']', src)
fS.write_text(src)
film, nbr = re.subn(r'CLAC = %g \* TEMPS' % clac, f'CLAC = {c:g} * TEMPS', film)
assert nbr == 1
fF.write_text(film)
print(f'{len(s) / SR:.2f} s de voix, queue {queue:.2f} s, pause {P:.2f} s, film {images} images ({images / 30:.2f} s), clap à {c * U:.2f} s')
for p in range(1, nb + 1):
    g = lambda M: ' '.join(f"{m[0]}@{m[1] - next(q[1] for q in M if q[3] == p):.2f}" for m in M if m[3] == p)
    print(f'plan {p}: {plans[p - 1]:.2f}\n   avant {g(V["mots"])}\n   après {g(mots)}')
