"""Mots de la voix couverts par la musique ou les bruitages : couvert.py <film> <dossier du son>
Le dossier du son est celui où son-<film>.py a écrit voix.wav, musique.wav et bruitages.wav. On écoute la bande de la parole (500 à 4 200 Hz) :
un mot est signalé quand la voix passe à moins de 5 dB au-dessus du reste. Un écart sous 0 dB s'entend : baisser le bruitage nommé."""
import importlib.util
import sys
from pathlib import Path
import numpy as np
from scipy.signal import butter, sosfiltfilt

film, dossier = sys.argv[1], Path(sys.argv[2])
spec = importlib.util.spec_from_file_location('son', Path(__file__).resolve().parent.parent / f'son-{film}.py')
module = importlib.util.module_from_spec(spec)
spec.loader.exec_module(module)
SON = module.A  # son-a.py, réglé pour ce film : ses temps, sa lecture des sons

parole = butter(4, [500, 4200], 'band', fs=48000, output='sos')
force = {}
for piste in ('voix', 'musique', 'bruitages'):
    s = SON.lire(str(dossier / f'{piste}.wav')).mean(1)
    puissance = np.convolve(sosfiltfilt(parole, s) ** 2, np.ones(2400) / 2400, 'same')[::480]  # une mesure par centième de seconde
    force[piste] = 10 * np.log10(puissance + 1e-18)
voix = force['voix']
reste = 10 * np.log10(10 ** (force['musique'] / 10) + 10 ** (force['bruitages'] / 10))
fort = np.percentile(voix, 85)
parle = voix > fort - 12
print(f'La voix est à {np.median((voix - reste)[parle]):.0f} dB au-dessus du reste (médiane).')

mots = [(SON.film(m[1]), m[0]) for m in SON.T['mots']]
mal = parle & (voix - reste < 5)
i = 0
while i < len(mal):
    if not mal[i]:
        i += 1
        continue
    j = i
    while j + 1 < len(mal) and (mal[j + 1] or mal[min(j + 3, len(mal) - 1)]):
        j += 1
    if j - i >= 3:
        k = i + int((reste - voix)[i:j + 1].argmax())
        mot = ([m for t, m in mots if t <= i / 100 + .03] or [mots[0][1]])[-1]
        cause = 'bruitage' if force['bruitages'][k] > force['musique'][k] else 'musique'
        print(f'  {i / 100:.2f} à {j / 100:.2f} s, « {mot} » : {(voix - reste)[k]:.0f} dB ({cause})')
    i = j + 1
