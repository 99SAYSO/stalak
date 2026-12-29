#!/usr/bin/env python3
"""La fin de toutes les vidéos (sa règle du 29/12/2026) : « Comment SNIPPET, and I'll send you the LINK. », posée sur une voix déjà faite.

  /chemin/python -I promo/questions-rap/fin.py <film> <voix du film> <prise.mp3> <mots de la prise.json> <images du film> <sortie.mp3>
        --coupe 34.15 --debut 34.25 --prise 4.74 [--ton -0.75] [--blanc yours,:0.22] [--niveau -14.3]

Il a entendu « les voix changent » (January 22, 29/12 à 10 h 32) : la phrase n'est donc pas enregistrée toute seule. On fait redire à la même
voix les deux ou trois dernières phrases du script suivies de l'appel, en trois prises, et on garde la prise la plus proche du film
(ressemblance mesurée par verifs/meme-voix.py : la même phrase, dans sa propre prise, donne 0,59 à 0,67 ; il faut faire au moins aussi bien).
Le collage tombe entre deux phrases, jamais au milieu.

--coupe : où la voix du film s'arrête (le moment le plus calme) ; --debut : où commence le premier mot gardé de la prise, dans la voix du film ;
--prise : où commence ce mot dans la prise ; --ton : demi-tons à ajouter pour retrouver la hauteur du film ; --blanc : silence ajouté après un mot.
Réécrit temps-<film>.json : l'appel est le dernier plan ; « images » donne la durée du film, le blanc du clap ne bouge pas.
"""
import argparse, json, re, subprocess, sys
from pathlib import Path
import numpy as np

SR, IPS, ICI = 48000, 30, Path(__file__).resolve().parent
db = lambda v: 20 * np.log10(v + 1e-9)


def sox(x, filtre, *sortie):
    """Le son x passé dans un filtre de ffmpeg."""
    p = subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', *(['-af', filtre] if filtre else []),
                        *(sortie or ['-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'])], input=x.astype(np.float32).tobytes(), capture_output=True, check=True)
    return np.frombuffer(p.stdout, np.float32).astype(float)


def lire(f):
    return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).astype(float)


def spectre(x, n=4096):
    sp = sum(np.abs(np.fft.rfft(x[i:i + n] * np.hanning(n))) ** 2 for i in range(0, len(x) - n, n // 4) if np.sqrt(np.mean(x[i:i + n] ** 2)) > .02)
    f, c = np.fft.rfftfreq(n, 1 / SR), 60 * 2 ** (np.arange(0, 8.4, 1 / 3))
    return c, np.array([10 * np.log10(sp[(f >= k * 2 ** (-1 / 3)) & (f < k * 2 ** (1 / 3))].mean() + 1e-15) for k in c]) - 10 * np.log10(sp.sum())


def couleur(x, ref, maxi=3, force=.6):
    """Rapproche le timbre de x de celui du film, en douceur : 3 dB au plus par bande."""
    c, a = spectre(x)
    d = np.clip((spectre(ref)[1] - a) * force, -maxi, maxi)
    n = 4096
    h = np.roll(np.fft.irfft(10 ** (np.interp(np.log(np.maximum(np.fft.rfftfreq(n, 1 / SR), 20)), np.log(c), d) / 20)), n // 2) * np.hanning(n)
    return np.convolve(x, h)[n // 2:][:len(x)]


def fort(x):
    """Le niveau de la voix quand elle parle."""
    r = np.sqrt(np.convolve(x ** 2, np.ones(960) / 960, 'same'))
    return db(np.sqrt(np.mean(x[r > r.max() * .1] ** 2)))


def main():
    p = argparse.ArgumentParser()
    for a in 'film voix prise_mp3 mots images sortie'.split():
        p.add_argument(a)
    for a, d in (('coupe', None), ('debut', None), ('prise', None), ('ton', 0.), ('niveau', None)):
        p.add_argument('--' + a, type=float, default=d)
    p.add_argument('--blanc')
    o = p.parse_args()
    f = ICI / f'temps-{o.film}.json'
    T = json.loads(f.read_text())
    if T['mots'][-1][0] == 'LINK.':
        sys.exit(f'{f.name} a déjà son appel : remettre l\'ancien fichier d\'abord')
    images = int(o.images)
    v, y = lire(o.voix), lire(o.prise_mp3)
    mots = [m for m in json.loads(Path(o.mots).read_text())[Path(o.prise_mp3).stem] if m[1] >= o.prise - .02]
    # la prise : coupée à ses bords, à la hauteur, au timbre et au niveau du film
    r = np.sqrt(np.convolve(y ** 2, np.ones(480) / 480, 'same'))
    bout = np.flatnonzero(r > 10 ** (-58 / 20))[-1] + int(.04 * SR)
    y = y[int((o.prise - .012) * SR):bout].copy()
    y[:288] *= np.linspace(0, 1, 288)
    y[-960:] *= np.linspace(1, 0, 960)
    mots = [[m[0], m[1] - o.prise, m[2] - o.prise] for m in mots]
    mots[0][1] = 0.
    if o.ton:
        y = sox(y, f'rubberband=pitch={2 ** (o.ton / 12):.6f}:pitchq=quality:formant=preserved')
    if o.blanc:                                     # un souffle de plus après un mot, posé sur le vrai silence
        mot, d = o.blanc.rsplit(':', 1)
        i = next(i for i, m in enumerate(mots) if m[0] == mot)
        r = np.sqrt(np.convolve(y ** 2, np.ones(480) / 480, 'same'))
        a, b = int((mots[i][2] - .08) * SR), int((mots[i + 1][1] + .02) * SR)
        c, n = a + int(r[a:b].argmin()), int(float(d) * SR)
        g, h = y[:c].copy(), y[c:].copy()
        g[-240:] *= np.linspace(1, 0, 240)
        h[:240] *= np.linspace(0, 1, 240)
        print(f'  souffle de {n / SR:.2f} s après « {mot} », à {db(r[a:b].min()):.0f} dB')
        y = np.concatenate([g, np.zeros(n), h])
        mots = [m if j <= i else [m[0], m[1] + n / SR, m[2] + n / SR] for j, m in enumerate(mots)]
    y = couleur(y, v)
    cible = o.niveau if o.niveau is not None else fort(v)
    y = sox(y * 10 ** ((cible - fort(y)) / 20), 'alimiter=limit=0.82:attack=4:release=70:level=disabled:latency=1')
    print(f'  niveau : film {fort(v):.1f} dB, phrase {fort(y):.1f} dB, crête {db(np.abs(y).max()):.1f} dB')
    # la voix du film, puis la phrase
    avant = json.loads(subprocess.run(['git', '-C', str(ICI), 'show', f'HEAD:./temps-{o.film}.json'], capture_output=True, text=True, check=True).stdout)['duree']
    pause = int(re.search(r'IMAGES = (\d+)', subprocess.run(['git', '-C', str(ICI), 'show', f'HEAD:./film-{o.film}.js'], capture_output=True, text=True, check=True).stdout)[1]) / IPS - avant
    duree = images / IPS - pause
    son = np.zeros(int(round(duree * SR)))
    k = min(len(v), int(o.coupe * SR))
    son[:k] = v[:k]
    son[k - 480:k] *= np.linspace(1, 0, 480)
    i = int((o.debut - .012) * SR)
    son[i:i + len(y)] += y[:len(son) - i]
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', '256k', o.sortie], input=son.astype(np.float32).tobytes(), check=True)
    T['mots'] = [m for m in T['mots'] if m[1] < o.debut - .03]
    n = T['mots'][-1][3]
    appel = next(j for j, m in enumerate(mots) if m[0].lower() == 'comment')
    T['plans'] = T['plans'][:n]
    for j, m in enumerate(mots):
        if j == 0 or j == appel:
            n += 1
            T['plans'].append(round(o.debut + m[1], 3))
        T['mots'].append([m[0], round(o.debut + m[1], 3), round(o.debut + m[2], 3), n])
    niveau = [np.sqrt(np.mean(son[max(0, j * SR // IPS - 1200):j * SR // IPS + 1200] ** 2) + 1e-12) for j in range(int(np.ceil(duree * IPS)))]
    q = int((o.debut - .1) * IPS)
    T['bouche'] = T['bouche'][:q] + [round(float(b), 2) for b in np.clip((20 * np.log10(niveau) + 37.8) / 25.8, 0, 1)][q:]
    T['duree'] = round(duree, 5)
    f.write_text(json.dumps(T, ensure_ascii=False, separators=(',', ':')))
    print(f"{f.name} : {images} images ({images / IPS:.3f} s), {n} plans, appel à {o.debut + mots[appel][1] + pause:.3f} s du film, dernier son à {o.debut + len(y) / SR + pause:.3f} s, silence final {images / IPS - (o.debut + len(y) / SR + pause):.2f} s")


if __name__ == '__main__':
    main()
