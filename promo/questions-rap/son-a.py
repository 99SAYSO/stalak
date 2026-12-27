"""Le son de la vidéo A « Are rappers actually rich? » : la voix, la musique de Stalak et les bruitages, calés sur les mots.

    python3 promo/questions-rap/son-a.py <voix-entiere.mp3> <musique.mp3> <dossier de sortie>

La musique de Stalak s'appelle « Sous l'eau » : un instru de rap fait exprès (ElevenLabs), choisi par le propriétaire le 24/12, et le
même d'une vidéo à l'autre. Le fichier d'origine est dans /mnt/project-files/videos-explicatives/musique/originaux/sous-l-eau.mp3.
Tant que la mascotte parle, la mélodie reste sans ses aigus et bien plus bas que la voix ; la grosse basse, elle, reste présente,
parce qu'elle ne gêne aucun mot. Le « clac » du montage coupe la musique net, et le beat retombe en grand pile sur le mot « beat ». La basse se tait
aussi avant « a hundred thousand dollars » et sur la dernière phrase, puis revient juste après la première image : la vidéo tourne en
boucle sans qu'on entende la couture. Les bruitages sont calculés ici, sans aucun fichier extérieur. Les temps viennent de
temps-a.json, comme dans film-a.js.
"""
import json, subprocess, sys
from pathlib import Path
import numpy as np
from scipy.ndimage import maximum_filter1d
from scipy.signal import butter, sosfilt, sosfiltfilt

SR = 48000
ICI = Path(__file__).resolve().parent
# Le morceau : son tempo et la place de son premier temps fort (en secondes), mesurés sur le fichier, puis quel temps du film joue
# quel temps du morceau. Un couplet commence tous les 8 temps. Le temps 95 du morceau est le dernier avant un grand départ : il joue à
# la fois à la toute fin et à la toute première image, et la boucle ne s'entend pas.
BPM, DEBUT, MORCEAUX = 156., -.0009, [(0, 95), (1, 32), (95, 96), (112, 91)]
T = json.loads((ICI / 'temps-a.json').read_text())
FIN, BATTEMENTS = 44.333, 116                      # comme dans film-a.js
TEMPS = FIN / BATTEMENTS
CLAC, BEAT = 93 * TEMPS, 95 * TEMPS                # le clap de cinéma, puis le mot « beat »
SANS_BASSE = [(57, 65), (93, 95), (112, BATTEMENTS + 1)]   # en temps du film ; 65 : « a hundred thousand dollars »
i_beat = next(i for i, m in enumerate(T['mots']) if m[0] == 'beat,')
T_PAUSE, PAUSE = T['mots'][i_beat][2] - .02, FIN - T['duree']


def film(v):
    """Un instant de la voix, dans le temps du film (la pause musicale décale la suite)."""
    return v + PAUSE if v > T_PAUSE else v


MOTS = {p: [film(m[1]) for m in T['mots'] if m[3] == p] for p in range(1, 13)}
PLANS = [film(v) for v in T['plans']] + [FIN]
w = lambda plan, i: MOTS[plan][i]


# La musique par rapport à la voix : la mélodie et la basse sous les phrases, puis les mêmes pendant les 2 temps sans voix.
MELODIE, BASSE, MELODIE_EN_GRAND, BASSE_EN_GRAND = (10 ** (db / 20) for db in (-17, -7, -2, -3))


# ---------- outils ----------
def lire(f, voies=2, vitesse=1.):
    b = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(f), '-af', f'aresample={SR},asetrate={round(SR * vitesse)},aresample={SR}', '-ac', str(voies), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(b, np.float32).reshape(-1, voies).astype(np.float64)


def ecrire(f, s):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', 'pcm_s24le', str(f)], input=s.astype(np.float32).tobytes(), check=True)


def filtre(s, genre, f, ordre=4):
    return sosfilt(butter(ordre, f, genre, fs=SR, output='sos'), s, axis=0)


def secondes(d):
    return np.arange(int(d * SR)) / SR


def rampe(s, a=.002, b=.01):
    n, m = int(a * SR), int(b * SR)
    s[:n] *= np.linspace(0, 1, n)
    s[-m:] *= np.linspace(1, 0, m)
    return s


def courbe(points, n):
    """Une courbe de volume : [(temps, gain), …], en échantillons."""
    t, g = zip(*points)
    return np.interp(np.arange(n) / SR, t, g)[:, None]


# ---------- bruitages (calculés, toujours les mêmes) ----------
hasard = np.random.default_rng(7)


def bruit(d, bas, haut):
    s = filtre(hasard.standard_normal(int(d * SR) + 2000), 'bandpass', [bas, haut], 2)[2000:]
    return s / np.abs(s).max()


def ting(f=2637., d=.45, clair=1.):
    """Une pièce ou un maillon en or : quelques notes aiguës qui ne sont pas des multiples exacts."""
    t = secondes(d)
    s = sum(a * np.sin(2 * np.pi * f * k * t + p) * np.exp(-t * (7 + 5 * k)) for k, a, p in [(1, 1, 0), (1.504, .6, 1), (2.13, .38 * clair, 2), (2.91, .22 * clair, 3)])
    return rampe(s / 1.9, .0008, .02)


def eclats(n, d, bas=2900, haut=6200, f=None):
    """Plusieurs pièces : une chaîne qui bouge, une pluie d'or."""
    s = np.zeros(int((d + .5) * SR))
    for i in range(n):
        q = ting(f[i % len(f)] if f else hasard.uniform(bas, haut), .32) * hasard.uniform(.35, 1)
        a = int((d * (i / n) + hasard.uniform(0, d / n)) * SR)
        s[a:a + len(q)] += q
    return s / max(1, np.abs(s).max())


def souffle(d=.3, de=500, vers=2600, sommet=.7):
    """Un passage d'air dont la hauteur glisse ; sommet : moment du plus fort, entre 0 et 1."""
    n, k = int(d * SR), 24
    b, s = hasard.standard_normal(n + 4000), np.zeros(n)
    for i in range(k):                              # bandes voisines, fondues l'une dans l'autre
        f = de * (vers / de) ** (i / (k - 1))
        s += filtre(b, 'bandpass', [f * .75, f * 1.35], 2)[4000:] * np.exp(-((np.arange(n) / n * (k - 1) - i) / 1.6) ** 2)
    u = np.arange(n) / n
    return s / np.abs(s).max() * np.where(u < sommet, (u / sommet) ** 2, ((1 - u) / (1 - sommet)) ** 1.5)


def choc(f0=150, f1=44, d=.3, clic=.35):
    t = secondes(d)
    s = np.sin(2 * np.pi * (f1 * t + (f0 - f1) / 26 * (1 - np.exp(-t * 26)))) * np.exp(-t * 12)
    q = bruit(.04, 700, 3800) * np.exp(-secondes(.04) * 130)
    s[:len(q)] += q * clic
    return rampe(s, .001, .03)


def plop(f=420, d=.12):
    t = secondes(d)
    return rampe(np.sin(2 * np.pi * (f * t + f * 5 * t ** 2)) * np.exp(-t * 32), .002, .02)


def tic(f=3200):
    t = secondes(.02)
    return np.sin(2 * np.pi * f * t) * np.exp(-t * 320)


def claquoir():
    """Le « clac » du clap de cinéma : deux planches de bois, puis le choc."""
    t = secondes(.12)
    s = sum(a * np.sin(2 * np.pi * f * t) * np.exp(-t * q) for f, a, q in [(1130, 1, 70), (2310, .8, 95), (3870, .5, 130)]) + 1.2 * bruit(.12, 900, 6000) * np.exp(-t * 110)
    r = np.zeros(int(.34 * SR))
    r[:len(s)] += s / np.abs(s).max()
    c = choc(170, 48, .3, 0)
    r[:len(c)] += .8 * c
    return r / np.abs(r).max()


def papier(d=.2):
    t = secondes(d)
    return rampe(bruit(d, 1800, 8200) * (.45 + .55 * np.abs(np.sin(2 * np.pi * 17 * t + 1))) * np.exp(-t * 11), .004, .03)


def froisse(d=.4, n=60):
    s = np.zeros(int((d + .05) * SR))
    for _ in range(n):
        q = bruit(.012, 1800, 9000) * np.exp(-secondes(.012) * 330) * hasard.uniform(.2, 1)
        a = int(hasard.uniform(0, d) * SR)
        s[a:a + len(q)] += q
    return s / np.abs(s).max()


def caisse():
    """La caisse enregistreuse : un ressort, deux cloches, des pièces."""
    s = np.zeros(int(1.1 * SR))
    for a, q, g in [(0, papier(.06), .5), (.05, ting(2093, .7), .9), (.05, ting(3136, .7), .6), (.13, ting(4186, .8), .8), (.16, eclats(9, .3), .55)]:
        i = int(a * SR)
        s[i:i + len(q)] += q * g
    return s / np.abs(s).max()


def foule(d, mains=46):
    """Des applaudissements : beaucoup de petites claques, chacune à son rythme."""
    s = np.zeros((int((d + .1) * SR), 2))
    for _ in range(mains):
        t, pas, f, cote = hasard.uniform(0, .25), hasard.uniform(.2, .3), hasard.uniform(900, 2300), hasard.uniform(.15, .85)
        while t < d:
            q = bruit(.02, f * .7, f * 1.6) * np.exp(-secondes(.02) * 210) * hasard.uniform(.3, 1)
            a = int(t * SR)
            s[a:a + len(q), 0] += q * (1 - cote)
            s[a:a + len(q), 1] += q * cote
            t += pas * hasard.uniform(.88, 1.12)
    u = np.linspace(0, 1, len(s))[:, None]
    return s / np.abs(s).max() * np.minimum(1, np.minimum(u * 7, (1 - u) * 4))


def glisse(f0, f1, d):
    t = secondes(d)
    f = f0 * (f1 / f0) ** (t / d)
    p = 2 * np.pi * np.cumsum(f) / SR
    return rampe((np.sin(p) + .3 * np.sin(2 * p)) * (1 - t / d) ** .6, .008, .05)


def bruitages(n):
    piste = np.zeros((n + SR * 2, 2))

    def pose(t, s, db, cote=0., cale=False):
        """cote : -1 à gauche, 1 à droite. cale : c'est le plus fort du son, pas son début, qui tombe sur t."""
        s = s if s.ndim == 2 else np.stack([s * np.sqrt((1 - cote) / 2), s * np.sqrt((1 + cote) / 2)], 1) * 1.2
        a = int(t * SR) - (int(np.abs(s).sum(1).argmax()) if cale else 0)
        s = s[max(0, -a):]
        a = max(0, a)
        piste[a:a + len(s)] += s * 10 ** (db / 20)

    S = lambda t, db=-21, **k: pose(t, souffle(**k), db, cale=True)
    # 1. La question : la chaîne et la grosse pièce dès la première image, puis on plonge dans l'or.
    pose(0, choc(140, 42, .34, .2), -13)
    pose(.02, ting(2349, .7), -19)
    pose(.10, eclats(7, .4), -25, .2)
    pose(w(1, 2), choc(170, 60, .16, .3), -20)
    pose(w(1, 3), choc(150, 44, .28, .4), -15)
    pose(w(1, 3) + .02, eclats(5, .24), -28, -.3)
    S(PLANS[1], -19, d=.34, de=300, vers=3400, sommet=.8)
    # 2. Le roi : deux éclats sur les gros plans, le cadran qui brille, la couronne qui se pose.
    for i, f in ((9, 2794), (10, 3322)):
        S(w(2, i) - .06, -24, d=.24, de=700, vers=3000)
        pose(w(2, i) + .02, ting(f, .6), -21, .2)
    pose(4.16, ting(5274, .4), -28, .2)
    S(w(2, 11) - .04, -26, d=.24, de=2600, vers=700, sommet=.4)
    pose(w(2, 14) + .2, eclats(5, .22, f=[2637, 3322, 3951, 5274, 6645]), -25)
    pose(w(2, 14) + .03, choc(190, 70, .16, .3), -19)
    # 3. « Borrowed » : le coup de tampon, l'or qui s'en va, la dette qui grimpe.
    pose(w(3, 2), choc(150, 40, .36, .8), -10)
    S(w(3, 3) + .02, -25, d=.5, de=2600, vers=380, sommet=.35)
    pose(w(3, 3) - .1, eclats(16, .5), -30, -.3)
    a, b = w(3, 5), w(3, 9)
    for k in np.linspace(0, 1, 26):
        pose(a + (b - a) * k ** .8, tic(1500 + 1300 * k), -33 + 3 * k)
    pose(b, choc(130, 36, .42, .5), -11)
    pose(b + .04, glisse(330, 92, .42), -25)
    # 4. Le miroir : chaque main qui vole un morceau, puis le dernier maillon qui tombe.
    vols = [w(4, 1) + .12, w(4, 2) + .12, w(4, 3) + .15, w(4, 4) + .2, w(4, 6) + .1, w(4, 8) + .1, w(4, 10) + .15, w(4, 11) + .2]
    for i, t in enumerate(vols):
        cote = .5 if i % 2 else -.5
        pose(t - .1, souffle(.2, 600, 2200), -30, cote)
        pose(t, eclats(3, .06), -28, cote)
    S(w(4, 7), -29, d=.24, de=500, vers=2200)
    S(w(4, 12) + .02, -29, d=.26, de=2400, vers=500, sommet=.4)
    pose(w(4, 14) + .28, ting(3520, .5), -20)
    pose(w(4, 14) + .42, ting(3951, .4), -26)
    # 5. Le chèque : le nœud qui éclate, le tampon « ADVANCE », la porte, les trois coups de corde.
    pose(PLANS[4] + .14, plop(360), -19)
    pose(w(5, 4), eclats(4, .16, f=[2637, 3322, 3951, 5274]), -25)
    pose(w(5, 7), plop(620), -15)
    pose(w(5, 7) + .01, papier(.22), -23)
    pose(w(5, 10), choc(150, 40, .36, .8), -10)
    S(w(5, 11), -22, d=.36, de=300, vers=1300)
    for i, t in enumerate((w(5, 14), w(5, 17), w(5, 18))):
        S(t + .04, -21, d=.22, de=500, vers=1800 + 500 * i)
        pose(t, choc(120, 60, .16, .2), -18)
        pose(t + .06, plop([523, 659, 784][i], .14), -24, .4)
    pose(PLANS[5] - .1, froisse(.24), -24)
    pose(PLANS[5] + .02, choc(110, 38, .3, .6), -14)
    # 6. Nipsey : la boule froissée s'ouvre en CD.
    pose(w(6, 4) - .22, froisse(.32, 80), -28)
    pose(w(6, 4) + .14, eclats(6, .3, f=[2637, 3136, 3951, 4699, 5274, 6272]), -28)
    pose(w(6, 5), choc(150, 44, .3, .5), -13)
    pose(w(6, 6), choc(170, 50, .28, .5), -14)
    # 7. Les mille CD : le tampon « FREE », le mur qui se remplit, l'étiquette, la caisse, la journée qui passe.
    S(PLANS[6], -24, d=.3, de=400, vers=2400)
    pose(w(7, 3), choc(160, 46, .3, .8), -12)
    S(w(7, 5), -21, d=.4, de=2800, vers=420, sommet=.3)
    a, b = w(7, 5) + .22, w(7, 9)
    for k in np.linspace(0, 1, 22):
        pose(a + (b - a) * k ** .85, tic(1900 + 900 * k), -30 + 3 * k, .5 * np.sin(k * 9))
    pose(b, plop(520), -17)
    pose(w(7, 13), choc(160, 46, .3, .7), -13)
    pose(w(7, 16), eclats(24, .62, 2600, 5200), -30)
    S(w(7, 16) + .28, -27, d=.3, de=600, vers=2800)
    pose(w(7, 19) - .05, caisse(), -14)
    S(w(7, 20) + .35, -31, d=.8, de=300, vers=1100, sommet=.5)
    # 8. Les lectures fondent, les vrais fans sortent de la neige.
    pose(PLANS[7] + .1, eclats(14, .4, 1500, 2600), -30)
    S(w(8, 3) + .16, -30, d=.7, de=260, vers=1300, sommet=.4)
    S(w(8, 5) + .1, -27, d=.55, de=1800, vers=240, sommet=.3)
    for i in range(9):
        pose(w(8, 8) - .36 + i * .055, plop(330 + 55 * i, .1), -24, .7 * np.sin(i * 2.1))
    pose(w(8, 9) - .1, foule(PLANS[8] - w(8, 9) + 2.9), -29)
    # 9. Le concert : la foule, un zoom sur « Again », un autre sur « again », puis on plonge dans l'écran.
    for i in (6, 8):
        S(w(9, i) - .02, -21, d=.22, de=500, vers=2600)
        pose(w(9, i), choc(140, 48, .24, .4), -16)
    S(PLANS[9], -18, d=.36, de=300, vers=3600, sommet=.85)
    # 10. Trois prises (do, mi, sol), le nom, puis le « clac » et une page par jour.
    S(PLANS[9] + .1, -31, d=.36, de=2600, vers=460, sommet=.15)
    for i, a in enumerate((PLANS[9] + .4, w(10, 2) + .08, w(10, 4))):
        pose(a, plop([523, 659, 784][i], .16), [-20, -17, -17][i], [-.5, 0, .5][i])
    pose(w(10, 5), choc(180, 70, .16, .3), -19)
    pose(w(10, 7), eclats(4, .16, f=[2093, 2637, 3136, 4186]), -21)
    S(CLAC, -20, d=.3, de=400, vers=3000, sommet=.9)
    pose(CLAC, claquoir(), -8)
    for i, m in enumerate((17, 19, 21)):
        pose(w(10, m) - .03, papier(.2), -27, [-.5, 0, .5][i])
        pose(w(10, m), choc(190, 90, .12, .4), -20, [-.5, 0, .5][i])
    for i in (1, 2):
        pose(w(10, 21) + .1 + .17 * i, papier(.14), -26, .3 * (-1) ** i)
        pose(w(10, 21) + .12 + .17 * i, choc(200, 100, .1, .4), -24)
    # 11. Portée par la foule, puis la chaîne « BORROWED » qui retombe et disparaît dans son dos.
    pose(PLANS[10] - .1, foule(w(11, 8) - PLANS[10] + .3), -29)
    pose(PLANS[10] + .02, choc(160, 48, .26, .5), -16)
    pose(PLANS[10] + .03, papier(.24), -26)
    S(w(11, 8) - .02, -21, d=.26, de=500, vers=2800)
    pose(w(11, 12), eclats(8, .22), -21)
    pose(w(11, 12) + .1, choc(150, 40, .34, .8), -11)
    S(w(11, 14) + .1, -22, d=.26, de=2600, vers=600, sommet=.4)
    # 12. Elle plonge vers nous et la question revient, lettre après lettre.
    S(FIN - 1.1, -22, d=.5, de=300, vers=1600)
    for i, a in enumerate((-1.02, -.84, -.62, -.36)):
        pose(FIN + a, choc(150 + 14 * i, 48, .22, .5), -17)
    return piste[:n]


# ---------- la musique ----------
def musique(f, n):
    """Le morceau posé sur les temps du film, à son tempo (moins de 1 % d'écart), couplet après couplet. Rend la mélodie et la basse."""
    son, piste = lire(f, vitesse=60 / TEMPS / BPM), np.zeros((n, 2))
    fondu = np.sin(np.linspace(0, np.pi / 2, 1200))[:, None]     # 25 ms, finis 2 ms avant le temps : l'attaque reste entière
    for (a, m), (b, _) in zip(MORCEAUX, MORCEAUX[1:] + [(BATTEMENTS, None)]):
        avant, apres = (1296 if a else 0), (96 if b < BATTEMENTS else 0)
        i, j = round(a * TEMPS * SR) - avant, min(n, round(b * TEMPS * SR) - apres)
        k = round((m + DEBUT * BPM / 60) * TEMPS * SR) - avant
        s = son[k:k + j - i].copy()
        if a:
            s[:1200] *= fondu
        if b < BATTEMENTS:
            s[-1200:] *= fondu[::-1]
        piste[i:j] += s
    basse = filtre(piste, 'lowpass', 150, 4)
    temps = np.arange(n) / SR / TEMPS
    joue = np.ones(n)
    for a, b in SANS_BASSE:
        for tour in (0, BATTEMENTS):                             # la fin du film déborde sur son début
            joue *= np.interp(temps, [a - tour, a - tour + .1, b - tour - .03, b - tour - .005], [1, 0, 0, 1])
    return piste - basse, filtre(basse, 'highpass', 35, 2) * joue[:, None]


# ---------- le mélange ----------
def main(voix, morceau, sortie):
    sortie = Path(sortie)
    sortie.mkdir(parents=True, exist_ok=True)
    n = round(FIN * SR)

    v = filtre(lire(voix, 1), 'highpass', 80, 2)
    c, p = round(T_PAUSE * SR), round(PAUSE * SR)
    a, b = v[:c].copy(), v[c:].copy()
    a[-480:] *= np.linspace(1, 0, 480)[:, None]
    b[:240] *= np.linspace(0, 1, 240)[:, None]
    v = np.concatenate([a, np.zeros((p, 1)), b])[:n]
    v = np.pad(v, ((0, n - len(v)), (0, 0))).repeat(2, 1)
    v *= .72 / np.abs(v).max()

    melodie, basse = musique(morceau, n)
    parle = np.sqrt(filtre(v[:, :1] ** 2, 'lowpass', 5, 1).clip(0))
    # La mélodie se tasse sous les phrases, sans remonter entre deux mots : les petits mots passent aussi.
    tenue = sosfiltfilt(butter(1, 4, 'lowpass', fs=SR, output='sos'), maximum_filter1d(parle[:, 0] / parle.max(), round(.35 * SR)))[:, None].clip(0, 1)
    creux = 1 - .4 * tenue ** .5
    ferme = T_PAUSE + PAUSE
    dit = parle[:, 0] > .3 * parle.max()
    fort = lambda s, quand, bas, haut: np.sqrt((filtre(s, 'bandpass', [bas, haut], 2)[quand] ** 2).mean())
    voix_dite = fort(v, dit, 250, 4000)                          # 250 à 4000 Hz : ce qu'un téléphone fait entendre
    grave = np.sqrt((basse[np.abs(basse).sum(1) > 0] ** 2).mean())
    regle = lambda s: s * voix_dite / fort(s, dit, 250, 4000)    # au même niveau que la voix
    fond = regle(filtre(melodie, 'lowpass', 2000, 2))
    fond = regle(np.tanh(fond / voix_dite / 1.6))                # caisse claire arrondie : elle ne couvre pas les petits mots
    grand = slice(round(BEAT * SR), round(ferme * SR))
    k_sous = courbe([(CLAC, 1), (CLAC + .03, 0), (ferme - .09, 0), (ferme + .02, 1)], n)
    k_grand = courbe([(BEAT - .003, 0), (BEAT - .001, 1), (ferme - .09, 1), (ferme + .02, 0)], n)
    m = (fond * MELODIE * creux + basse * voix_dite / grave * BASSE) * k_sous
    m += (melodie * voix_dite / fort(melodie, grand, 250, 4000) * MELODIE_EN_GRAND + basse * voix_dite / grave * BASSE_EN_GRAND) * k_grand

    f = bruitages(n) * (1 - .42 * (parle / parle.max()) ** .5)   # et les bruitages aussi : la voix passe toujours devant
    # Une boucle sans clic : la toute fin rejoint le tout début.
    x = v + m + f
    x[-96:] *= np.linspace(1, 0, 96)[:, None]
    x[:48] *= np.linspace(0, 1, 48)[:, None]
    for nom, s in (('voix', v), ('musique', m), ('bruitages', f), ('melange', x)):
        ecrire(sortie / f'{nom}.wav', s)
    # Volume final des réseaux : -14 LUFS, en deux passes, sans écraser.
    final = 'loudnorm=I=-14:TP=-1.2:LRA=11'
    r = subprocess.run(['ffmpeg', '-hide_banner', '-i', str(sortie / 'melange.wav'), '-af', final + ':print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr
    q = json.loads(r[r.rindex('{'):])
    suite = f"{final}:measured_I={q['input_i']}:measured_TP={q['input_tp']}:measured_LRA={q['input_lra']}:measured_thresh={q['input_thresh']}:offset={q['target_offset']}:linear=true"
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(sortie / 'melange.wav'), '-af', suite, '-ar', str(SR), '-c:a', 'pcm_s24le', str(sortie / 'son-final.wav')], check=True)
    print(f'{n / SR:.3f} s, {q["input_i"]} LUFS avant réglage, clac à {CLAC:.2f} s, beat en grand de {BEAT:.2f} à {ferme:.2f} s')


if __name__ == '__main__':
    main(*sys.argv[1:4])
