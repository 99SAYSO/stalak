#!/usr/bin/env python3
"""Change la voix des films e (SAINT KID), g (Don Toliver) et h (le manager) sans refaire leur montage.

  python3 promo/questions-rap/change-voix.py h voix-réglée.mp3 voix-finale.mp3 [--queue .65]

Règle du propriétaire (29/12/2026) : toute la voix d'une vidéo est dite d'un seul trait, « Comment SNIPPET » comprise. La voix réglée vient de
voix.py, ses mots de cale-mots.py. Ici : 1. chaque phrase est ramenée vers le même volume (-3 à +4 dB) ; 2. un petit silence est ajouté à la
fin ; 3. temps-<film>.json est refait (temps.py) ; 4. la durée du film (IMAGES), l'instant du refrain (BEAT) et la GRILLE de la musique sont
réécrits dans film-<film>.js. Tout le reste, images et bruitages, est calé sur les mots et suit tout seul ; son-<film>.py lit ces valeurs.
"""
import argparse, json, re, shutil, subprocess, sys
from pathlib import Path
import numpy as np

ICI = Path(__file__).resolve().parent
sys.path.insert(0, str(ICI))
from voix import ffmpeg  # noqa: E402

SR, TM = 48000, 60 / 135
# chute : l'instant du refrain, à partir du silence c qui suit le mot de la pause ; reprise : la voix repart tant de temps après lui ;
# grille : [à partir de, instant, temps du morceau joué à cet instant], w(plan, mot) donne le début du mot et B l'instant du refrain ;
# fin : la fin du film, quand une coupe ou la boucle en dépend (m : la voix + la queue + la pause, la règle sinon) ;
# accord : le nombre de temps entre le premier mot (de la vidéo qui recommence) et le second doit tomber juste, la pause s'ajuste de quelques millièmes.
FILMS = {
    'h': dict(nom='rap-05-manager', pause='8:beat.', chute=lambda c: c - .047, reprise=4, grille=lambda w, B, F: [
        [0, w(3, 0), 352], [w(5, 5) - .03, w(6, 3), 128], [w(7, 10) - .03, B, 96], [w(9, 15) - .03, w(11, 8), 256], [w(12, 3) + .3, w(13, 0), 192], [w(13, 11) - .06, F + w(3, 0), 352]]),
    'g': dict(nom='rap-09-don-toliver', pause='6:beat.', chute=lambda c: c - .08, reprise=4, fin=lambda w, m: w(12, 0) - .05 + 14 * TM - w(2, 0), grille=lambda w, B, F: [
        [0, w(2, 0), 352], [w(2, 19) + .035, w(3, 14) + .04, 96], [w(4, 0) - .28, w(4, 4) + .02, 128], [w(5, 5) - .06, B, 96], [w(7, 0) - .02, w(7, 9), 256],
        [w(10, 12) - 6 * TM - .05, w(10, 12), 352], [w(11, 0), F + w(2, 0), 352]]),
    'e': dict(nom='rap-02-one-song-470-times', pause='5:time.', chute=lambda c: c + .05 - 3 * TM, reprise=7, fin=lambda w, m: w(8, 6) - w(2, 0) + np.ceil((m + w(2, 0) - w(8, 6)) / TM) * TM, accord=((2, 0), (8, 6)), grille=lambda w, B, F: [
        [0, w(2, 0), 352], [w(2, 8), w(4, 7), 96], [w(5, 0), B, 96], [w(6, 11), w(8, 6), 256]]),
}


def lit(f):
    return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', str(f), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).astype(float)


def egalise(s, mots):
    """Le même volume du début à la fin : 70 % de l'écart de chaque phrase, entre -3 et +4 dB."""
    P, i = [], 0
    for j, m in enumerate(mots):
        if m['mot'][-1] in '.!?…' or j == len(mots) - 1:
            q = s[int(mots[i]['debut'] * SR):int(m['fin'] * SR)]
            e = np.sqrt(np.convolve(q ** 2, np.ones(960) / 960, 'same'))
            P.append((mots[i]['debut'], m['fin'], 20 * np.log10(np.sqrt(np.mean(q[e > .1 * e.max()] ** 2)))))
            i = j + 1
    milieu = np.median([p[2] for p in P])
    pts, val = [], []
    for a, b, g in P:
        d = float(np.clip((milieu - g) * .7, -3, 4))
        pts += [a, max(b, a + .02)]
        val += [d, d]
    print('volume des phrases :', ' '.join(f'{g - milieu:+.0f}' for _, _, g in P), '| corrections :', ' '.join(f'{v:+.1f}' for v in val[::2]))
    return s * 10 ** (np.interp(np.arange(len(s)) / SR, pts, val) / 20)


def main():
    p = argparse.ArgumentParser()
    p.add_argument('film', choices=FILMS)
    p.add_argument('entree')
    p.add_argument('sortie')
    p.add_argument('--queue', type=float, default=.65, help='le silence de la fin, en secondes')
    o = p.parse_args()
    R, js, temps = FILMS[o.film], ICI / f'film-{o.film}.js', ICI / f'temps-{o.film}.json'
    v = json.load(open(o.entree.rsplit('.', 1)[0] + '.json', encoding='utf-8'))
    s = egalise(lit(o.entree), v['mots'])

    def ecrit(queue):
        ffmpeg(np.concatenate([s, np.zeros(round(queue * SR))]).astype(np.float32), 'alimiter=limit=0.84:level=false', o.sortie)
        shutil.copy(o.entree.rsplit('.', 1)[0] + '.json', o.sortie.rsplit('.', 1)[0] + '.json')
        r = subprocess.run([sys.executable, str(ICI / 'temps.py'), R['nom'], o.sortie, str(temps), R['pause']], capture_output=True, text=True)
        if r.returncode:
            sys.exit(r.stdout + r.stderr)
        return json.loads(temps.read_text()), r.stdout

    T, _ = ecrit(o.queue)
    plan, mot = R['pause'].split(':')
    i = [k for k, m in enumerate(T['mots']) if m[3] == int(plan) and m[0] == mot][-1]
    c = T['mots'][i][2] - .02
    B = R['chute'](c)
    P = B + R['reprise'] * TM - T['mots'][i + 1][1]
    w = lambda pl, n: (lambda a: a + P if a > c else a)([m[1] for m in T['mots'] if m[3] == pl][n])
    images = round(30 * R.get('fin', lambda w, m: m)(w, len(s) / SR + o.queue + P))
    if 'accord' in R:
        d = images / 30 + w(*R['accord'][0]) - w(*R['accord'][1])
        P += d - round(d / TM) * TM
    T, dit = ecrit(images / 30 - P - len(s) / SR)
    F = images / 30
    P = F - T['duree']
    G = [[round(q, 4) if isinstance(q, float) else q for q in d] for d in R['grille'](w, B, F)]
    src = js.read_text()
    for motif, neuf in ((r'IMAGES = \d+', f'IMAGES = {images}'), (r'BEAT = [\d.]+;', f'BEAT = {B:.4f};'), (r'GRILLE = \{ bpm: 135, departs: \[\[.+?\]\] \}', 'GRILLE = { bpm: 135, departs: ' + json.dumps(G) + ' }')):
        src, n = re.subn(motif, neuf, src, count=1)
        assert n == 1, motif
    js.write_text(src)
    print(dit)
    print(f'film {o.film} : {images} images ({F:.2f} s), pause {P:.3f} s, queue {F - P - len(s) / SR:.2f} s, refrain à {B:.3f} s, la voix repart à {w(int(plan) + 1, 0):.3f} s')
    print('grille', G)


if __name__ == '__main__':
    main()
