#!/usr/bin/env python3
"""Le son du reel « Don't delete BandLab » : voix, beat « Emotions » et bruitages, posés sur les images.

    python3 promo/hook-bandlab/son.py <dossier de sortie> [voix-calee.wav]

La voix calée vient de voix.py. Sans elle, on obtient la musique et les bruitages seuls, pour tout préparer d'avance.
Les temps des bruitages sont les numéros d'images de film.js. Même construction que l'original : la voix est seule au début, le beat
tombe sur « Not yet », il se tait sur « By January 21st », et tout retombe quand le logo éclate.
Mélange validé par le propriétaire le 29/12 : le beat tel quel (ni filtre ni basse renforcée), -15 dB sous la voix, -10 dB sans voix, total -14 LUFS.
"""
import json, subprocess, sys
from pathlib import Path
import numpy as np
from scipy.ndimage import maximum_filter1d
from scipy.signal import butter, sosfilt, sosfiltfilt

SR, FIN, IPS = 48000, 21.7, 30
FICHIERS = Path('/mnt/project-files')
BEAT = FICHIERS / 'videos-explicatives/musique/originaux/emotions-che-type-beat.mp3'
BANQUE = FICHIERS / 'banque-sons'
TEMPS, DEBUT = 60 / 135, .092                       # un temps du beat, et la place du premier dans le fichier
MUSIQUE, MUSIQUE_EN_GRAND, SOMMET = -15, -10, -2.   # dB, par rapport à la voix ; SOMMET : pointes maximales du fichier final
# (de, à, temps du beat, à la seconde…, fondu d'entrée, fondu de sortie) : roulement, refrain, puis la montée sans basse qui retombe sur l'éclatement
MORCEAUX = [(1.20, 1.767, 352, 1.767, .25, .004), (1.767, 16.47, 96, 1.767, .002, .06), (16.47, FIN, 352, 19.533, .04, .16)]
EN_GRAND = [(19.95, FIN)]                           # plus personne ne parle

im = lambda n: n / IPS
hasard = np.random.default_rng(7)


def lire(f, voies=2):
    b = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(f), '-ac', str(voies), '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(b, np.float32).reshape(-1, voies).astype(np.float64)


def ecrire(f, s):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', 'pcm_s24le', str(f)], input=s.astype(np.float32).tobytes(), check=True)


def filtre(s, genre, f, ordre=4):
    return sosfilt(butter(ordre, f, genre, fs=SR, output='sos'), s, axis=0)


# ---------- les bruitages calculés (ce que la banque n'a pas : le papier qu'on arrache, les éclats, l'air qui glisse) ----------
secondes = lambda d: np.arange(int(d * SR)) / SR


def bruit(d, bas, haut):
    s = filtre(hasard.standard_normal(int(d * SR) + 2000), 'bandpass', [bas, haut], 2)[2000:]
    return s / np.abs(s).max()


def bords(s, a=.003, b=.03):
    n, m = int(a * SR), int(b * SR)
    s[:n] *= np.linspace(0, 1, n)
    s[-m:] *= np.linspace(1, 0, m)
    return s


def papier(d=.24):
    t = secondes(d)
    return bords(bruit(d, 1800, 8200) * (.45 + .55 * np.abs(np.sin(2 * np.pi * 17 * t + 1))) * np.exp(-t * 11))


def debris(n=34, d=.7):
    s = np.zeros(int((d + .4) * SR))
    for i in range(n):
        f, t = hasard.uniform(1500, 5200), secondes(.2)
        q = bords(sum(a * np.sin(2 * np.pi * f * k * t) * np.exp(-t * (26 + 9 * k)) for k, a in ((1, 1), (1.504, .6), (2.13, .35))) + .5 * bruit(.2, 1200, 7000) * np.exp(-t * 60)) * hasard.uniform(.3, 1)
        a = int(d * (i / n) ** 1.7 * SR)
        s[a:a + len(q)] += q
    return s / np.abs(s).max()


def air(d=.3, de=500, vers=2600, sommet=.7):
    n, k = int(d * SR), 24
    b, s = hasard.standard_normal(n + 4000), np.zeros(n)
    for i in range(k):
        f = de * (vers / de) ** (i / (k - 1))
        s += filtre(b, 'bandpass', [f * .75, f * 1.35], 2)[4000:] * np.exp(-((np.arange(n) / n * (k - 1) - i) / 1.6) ** 2)
    u = np.arange(n) / n
    return s / np.abs(s).max() * np.where(u < sommet, (u / sommet) ** 2, ((1 - u) / (1 - sommet)) ** 1.5)


# ---------- la piste des bruitages ----------
def bruitages(n):
    piste, cat, tenus = np.zeros((n + 4 * SR, 2)), {s['num']: s for s in json.loads((BANQUE / 'catalogue.json').read_text())}, {}

    def poser(t, s, cote):
        s = s if s.ndim == 2 else np.stack([s * np.sqrt((1 - cote) / 2), s * np.sqrt((1 + cote) / 2)], 1) * 1.41
        a = round(t * SR)
        s, a = s[max(0, -a):], max(0, a)
        piste[a:a + len(s)] += s

    def calcule(t, s, db, cote=0., pic=False):
        """Un son calculé : son plus fort (pic) ou son début tombe sur t."""
        poser(t - (np.abs(s).argmax() / SR if pic else 0), s * 10 ** (db / 20), cote)

    def banque(t, num, db, cote=0., vite=1., coupe=None, bas=None):
        """Un son de la banque : son moment le plus fort tombe sur t, à db (force, pas pointe). vite : plus aigu. coupe : durée gardée après le choc."""
        c = cat[num]
        if num not in tenus:
            tenus[num] = lire(BANQUE / 'wav' / c['fichier'])
        s, pic = tenus[num] * 10 ** ((db - c['rms_max_db']) / 20), c['pic_s']
        if vite != 1:
            x = np.arange(0, len(s) - 1, vite)
            s, pic = np.stack([np.interp(x, np.arange(len(s)), s[:, j]) for j in (0, 1)], 1), pic / vite
        if coupe:
            s = s[:round((pic + coupe) * SR)].copy()
            m = min(len(s), round(.6 * coupe * SR))
            s[-m:] *= np.linspace(1, 0, m)[:, None] ** 1.5
        if bas:
            s = filtre(s, 'lowpass', bas, 2)
        poser(t - pic, s * [np.sqrt(1 - max(0, cote)), np.sqrt(1 + min(0, cote))], 0)

    CLIC, POP, GRAVE = 21, (22, 23, 24), 7
    # A. Le doigt touche la croix, elle se retourne et s'envole vers nous.
    banque(im(53.8), CLIC, -27)
    banque(im(65), 14, -27)
    # B. Les sons sortent du logo et se rangent dans la liste : une note de plus à chaque ligne.
    for i, f in enumerate((95, 101, 106, 112, 118, 122, 128, 143, 145, 148, 149, 152, 154, 156, 159, 161)):
        banque(im(f), POP[1], -31 + (f > 140) * 1, .25, .85 + .045 * i)
    # C. Le téléphone arrive, sa carte passe devant, il sort par la gauche, puis l'éventail s'ouvre.
    banque(im(165), 13, -29)
    banque(im(177), 14, -29, .2, 1.1)
    banque(im(213), 14, -26, -.4)
    for i, f in enumerate((214, 219, 226, 228)):
        calcule(im(f), papier(.16), -29, (-.3, .3, -.5, .5)[i])
        banque(im(f + 2), POP[0], -31, (-.3, .3, -.5, .5)[i], .9 + .1 * i)
    # D. Deux pages arrachées, et le 22 qui tombe.
    for f in (239.5, 247.5):
        calcule(im(f), papier(.3), -23, -.2)
        calcule(im(f + 3), air(.26, 700, 2600, .5), -29, -.3, True)
    banque(im(249), GRAVE, -25, coupe=.6)
    # E. Le rideau de fer descend, claque, puis la pancarte se plante dessus.
    banque(im(299), 25, -26, vite=.8)
    banque(im(308), 25, -24, vite=.95)
    banque(im(314), GRAVE, -21, coupe=.7)
    calcule(im(314), debris(14, .12), -29)
    banque(im(321.5), 16, -22, vite=.9)
    # F. Tout est avalé par le logo, qui fait un tour dans un éclat de lumière.
    for i, f in enumerate((359, 361, 363, 366, 368, 371, 374, 376, 379, 381, 383, 386, 388, 391, 393, 396, 398)):
        banque(im(f), POP[1], -32, (-.4, .4)[i % 2], .8 + .04 * i)
    banque(im(379), 15, -26)
    # G. La barre lumineuse balaie l'écran, puis les vignettes se posent en rafale.
    calcule(im(401.5), air(.64, 900, 3600, .62), -25)
    banque(im(420.5), 34, -28)
    banque(im(427), 13, -28)
    for f in (431, 435, 439):
        for i in range(4):
            banque(im(f + i * .8), 18, -29, -.4 + .27 * i, 1 + .06 * i)
    banque(im(443.5), 34, -28, vite=1.12)
    # H. Le snippet arrive, deux autres sortent de derrière, et DONE tombe.
    banque(im(454), 13, -27)
    banque(im(475.5), 14, -26)
    banque(im(478.5), GRAVE, -21, coupe=.7)
    for i in range(4):
        calcule(im(478 + i), debris(5, .05), -29, -.45 + .3 * i)
    banque(im(488), 35, -28)
    # I. Le calendrier du 19 au 21.
    for f in (498.5, 503.5):
        calcule(im(f), papier(.26), -23, -.2)
    banque(im(506), GRAVE, -26, coupe=.5)
    # J. La croix revient, le doigt appuie.
    banque(im(549), POP[2], -25, .3)
    banque(im(585), CLIC, -22)
    # K. Le logo éclate, le nôtre sort en tournant, les téléphones suivent, puis la notification du commentaire.
    banque(im(586.4), 8, -19, coupe=1.3)
    banque(im(586.4), 16, -23)
    calcule(im(586.4), debris(46, .8), -26)
    banque(im(592), 15, -26)
    banque(im(603), 13, -24)
    banque(im(601), 36, -21)
    return piste[:n]


# ---------- la musique ----------
def musique(n):
    son, piste = lire(BEAT), np.zeros((n, 2))
    for a, b, temps, ici, entre, sort in MORCEAUX:
        i, j = round(a * SR), min(n, round(b * SR))
        k = round((DEBUT + temps * TEMPS + a - ici) * SR)
        s = son[k:k + j - i].copy()
        for m, sens in ((round(entre * SR), 1), (round(sort * SR), -1)):
            r = np.sin(np.linspace(0, np.pi / 2, m))[:, None]
            if sens > 0:
                s[:m] *= r
            else:
                s[-m:] *= r[::-1]
        piste[i:j] += s
    return piste


def main(sortie, voix=None):
    sortie = Path(sortie)
    sortie.mkdir(parents=True, exist_ok=True)
    n = round(FIN * SR)
    v = np.zeros((n, 2))
    if voix:
        q = filtre(lire(voix, 1), 'highpass', 80, 2)[:n]
        v[:len(q)] = q * .72 / np.abs(q).max()
    parle = np.sqrt(filtre(v[:, :1] ** 2, 'lowpass', 5, 1).clip(0))
    u = parle[:, 0] / max(parle.max(), 1e-9)
    tenue = sosfiltfilt(butter(1, 4, 'lowpass', fs=SR, output='sos'), maximum_filter1d(u, round(.35 * SR))).clip(0, 1)
    fort = lambda s, quand: np.sqrt((filtre(s, 'bandpass', [250, 4000], 2)[quand] ** 2).mean())   # ce qu'un téléphone fait entendre
    m, dit = musique(n), u > .3 if voix else np.abs(musique(n)).sum(1) > 0
    voix_dite = fort(v, dit) if voix else 10 ** (-19 / 20)
    grand = np.zeros(n)
    for a, b in EN_GRAND:
        grand = np.maximum(grand, np.interp(np.arange(n) / SR, [a - .05, a + .05, b, b + .01], [0, 1, 1, 1]))
    g = 10 ** (MUSIQUE / 20) * (1 - .4 * tenue ** .5) * (1 - grand) + 10 ** (MUSIQUE_EN_GRAND / 20) * grand
    m = m * voix_dite / fort(m, dit) * g[:, None]
    f = bruitages(n) * (1 - .42 * u ** .5)[:, None]              # la voix passe toujours devant
    x = v + m + f
    x[-96:] *= np.linspace(1, 0, 96)[:, None]
    for nom, s in (('voix', v), ('musique', m), ('bruitages', f), ('melange', x)):
        ecrire(sortie / f'{nom}.wav', s)
    r = subprocess.run(['ffmpeg', '-hide_banner', '-i', str(sortie / 'melange.wav'), '-af', 'loudnorm=print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr
    q = json.loads(r[r.rindex('{'):])
    monte = -14 - float(q['input_i'])
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(sortie / 'melange.wav'), '-af', f'volume={monte}dB,aresample=192000,alimiter=limit={10 ** (SOMMET / 20)}:attack=5:release=80:level=false:latency=true,aresample={SR}', '-c:a', 'pcm_s24le', str(sortie / 'son-final.wav')], check=True)
    print(f'{n / SR:.2f} s, {q["input_i"]} LUFS avant réglage ({monte:+.1f} dB), pointes {float(q["input_tp"]) + monte:.1f} dB avant le limiteur')


if __name__ == '__main__':
    main(*sys.argv[1:3])
