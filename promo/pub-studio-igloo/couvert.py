"""Mots couverts par la musique ou un bruitage : couvert.py 1|2 <dossier du son>. Sous 0 dB, baisser le bruitage. (Même mesure que promo/questions-rap/verifs/couvert.py.)"""
import json, subprocess, sys
from pathlib import Path
import numpy as np
from scipy.signal import butter, sosfiltfilt

n, d = sys.argv[1], Path(sys.argv[2])
sos, F = butter(4, [500, 4200], 'band', fs=48000, output='sos'), {}
for p in ('voix', 'musique', 'bruitages'):
    s = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', str(d / f'{p}.wav'), '-ac', '1', '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32)
    F[p] = 10 * np.log10(np.convolve(sosfiltfilt(sos, s) ** 2, np.ones(2400) / 2400, 'same')[::480] + 1e-18)
V, reste = F['voix'], 10 * np.log10(10 ** (F['musique'] / 10) + 10 ** (F['bruitages'] / 10))
parle = V > np.percentile(V, 85) - 12
print(f'voix à {np.median((V - reste)[parle]):.0f} dB au-dessus du reste')
for mot, a, b in json.loads((Path(__file__).parent / f'mots-{n}.json').read_text()):
    if n == '1' and a > 32.42: a, b = a + 1.15, b + 1.15
    i, j = int(a * 100), int(b * 100) + 1
    e = (V - reste)[i:j][parle[i:j]]
    if len(e) and np.median(e) < 5:
        print(f'  {a:.2f} « {mot} » : {np.median(e):.0f} dB, {"bruitage" if F["bruitages"][i:j].max() > F["musique"][i:j].max() else "musique"}')
