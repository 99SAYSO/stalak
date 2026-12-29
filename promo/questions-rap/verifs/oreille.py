#!/usr/bin/env python3
"""Ce qu'une machine comprend dans une voix ou dans un mélange, sans rien envoyer dehors.

  python3 promo/questions-rap/verifs/oreille.py son-final.wav [voix.mp3 …]        (une quinzaine de secondes par fichier)

À lire en face du script : un mot faux ou absent, c'est un mot mal dit, ou couvert par la musique. Avec --temps, l'heure de chaque mot.
Une fois, dans son bac à sable (le modèle pèse 630 Mo : jamais dans le dépôt) :
  pip install sherpa-onnx numpy && mkdir -p /tmp/asr/modele
  curl -L https://github.com/k2-fsa/sherpa-onnx/releases/download/asr-models/sherpa-onnx-nemo-parakeet-tdt-0.6b-v2-int8.tar.bz2 | tar xj -C /tmp/asr/modele
"""
import glob
import subprocess
import sys

import numpy as np
import sherpa_onnx


def modele():
    dossiers = glob.glob('/tmp/asr/modele/*/')
    if not dossiers:
        sys.exit("Le modèle n'est pas là : les deux lignes à lancer sont en tête de ce fichier.")
    d = dossiers[0]
    return sherpa_onnx.OfflineRecognizer.from_transducer(encoder=d + 'encoder.int8.onnx', decoder=d + 'decoder.int8.onnx', joiner=d + 'joiner.int8.onnx',
                                                         tokens=d + 'tokens.txt', num_threads=3, model_type='nemo_transducer')


def lit(fichier):
    brut = subprocess.run(['ffmpeg', '-v', 'error', '-i', fichier, '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(brut, np.float32)


def entend(r, fichier):
    """Rend le texte entendu et la liste (mot, heure)."""
    s = r.create_stream()
    s.accept_waveform(16000, lit(fichier))
    r.decode_stream(s)
    mots = []
    for bout, heure in zip(s.result.tokens, s.result.timestamps):
        if not mots or bout[0] in ' ▁':
            mots.append([bout.strip(' ▁'), heure])
        else:
            mots[-1][0] += bout
    return s.result.text, mots


if __name__ == '__main__':
    fichiers, temps = [a for a in sys.argv[1:] if a != '--temps'], '--temps' in sys.argv
    r = modele()
    for f in fichiers:
        texte, mots = entend(r, f)
        print(f'\n## {f.split("/")[-1]}\n{texte}')
        if temps:
            print(' '.join(f'{m}@{h:.2f}' for m, h in mots))
