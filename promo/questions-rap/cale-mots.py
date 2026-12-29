#!/usr/bin/env python3
"""Recale les mots d'une voix sur ce qu'on entend vraiment, sans rien envoyer dehors (pocketsphinx, en local).

  pip install pocketsphinx          # une fois
  python3 promo/questions-rap/cale-mots.py voix.mp3        # lit voix.json (écrit par voix.py), le réécrit ; l'original reste dans voix-elevenlabs.json

Les minutages d'ElevenLabs sont en retard d'environ 0,06 s, et de 0,2 à 0,4 s sur le dernier mot des phrases : le mot s'affichait après
avoir été dit. Ici, chaque mot est posé là où sa voix commence ; quand les deux mesures sont proches, on garde leur milieu.
"""
import json, os, re, subprocess, sys
import numpy as np
import pocketsphinx as ps

SR = 16000
PLUS = {'stalak': 'S T AA L AA K', 'toliver': 'T AA L IH V ER', 'budden': 'B AH D AH N', "puddle's": 'P AH D AH L Z', "handin'": 'HH AE N D IH N', 'dms': 'D IY EH M Z', 'whoa': 'W OW',
        'cd': 'S IY D IY', 'cds': 'S IY D IY Z', 'dj': 'D IY JH EY', 'djs': 'D IY JH EY Z', 'octane': 'AA K T EY N', 'nitrous': 'N AY T R AH S', "scott's": 'S K AA T S'}
RETARD, MARGE, PROCHE = .06, .02, .1


def entendu(x, mots):
    base = os.path.join(ps.get_model_path(), 'en-us')
    d = ps.Decoder(ps.Config(hmm=os.path.join(base, 'en-us'), dict=os.path.join(base, 'cmudict-en-us.dict'), lm=None, samprate=float(SR), loglevel='FATAL'))
    for m, sons in PLUS.items():
        if d.lookup_word(m) is None:
            d.add_word(m, sons, False)
    L = [(i, q.strip("'")) for i, m in enumerate(mots) for q in re.sub(r"[^A-Za-z0-9' ]", ' ', m['mot'].replace('’', "'")).lower().split()]
    inconnus = sorted({q for _, q in L if d.lookup_word(q) is None})
    if inconnus:
        sys.exit(f'mots inconnus, à ajouter dans PLUS avec leur prononciation : {inconnus}')
    d.set_align_text(' '.join(q for _, q in L))
    d.start_utt(); d.process_raw(x.tobytes(), full_utt=True); d.end_utt()
    S = [(s.start_frame / 100, (s.end_frame + 1) / 100) for s in d.seg() if s.word[0] not in '<[']
    assert len(S) == len(L), 'le texte et la voix ne se suivent pas'
    R = {}
    for (i, _), (a, b) in zip(L, S):
        R[i] = (R[i][0] if i in R else a, b)
    return R


def main(voix):
    f = voix.rsplit('.', 1)[0]
    brut = f + '-elevenlabs.json' if os.path.exists(f + '-elevenlabs.json') else f + '.json'
    v = json.load(open(brut, encoding='utf-8'))
    if brut == f + '.json':
        json.dump(v, open(f + '-elevenlabs.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', voix, '-ac', '1', '-ar', str(SR), '-f', 's16le', '-'], capture_output=True, check=True).stdout, np.int16)
    R, M = entendu(x, v['mots']), v['mots']
    neufs = []
    for i, m in enumerate(M):
        a, b = R[i][0] + MARGE, m['debut'] - RETARD
        neufs.append([(a + b) / 2 if abs(a - b) < PROCHE else a, R[i][1]])
    for i, (m, (a, b)) in enumerate(zip(M, neufs)):
        a = max(a, neufs[i - 1][0] + .04) if i else max(0, a)
        neufs[i][0] = a
        suivant = neufs[i + 1][0] if i + 1 < len(M) else len(x) / SR
        if abs(a - m['debut'] + RETARD) >= PROCHE:
            print(f"  {m['mot']:14s} {m['debut']:6.2f} -> {a:6.2f}")
        m['debut'], m['fin'] = round(a, 3), round(max(a + .04, min(b, suivant)), 3)
    v['cale'] = True
    json.dump(v, open(f + '.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print(f'{f}.json : {len(M)} mots recalés')


if __name__ == '__main__':
    main(sys.argv[1])
