"""Où tombent à l'écran les yeux des personnages et chaque texte, plan par plan, et ce qui sort des zones (zones.py).
  node promo/questions-rap/rendu-film.mjs /tmp/pl --film g --place 3 && python3 promo/questions-rap/verifs/place.py /tmp/pl/place.json [plan,plan,…] [--monde]
Une ligne par personnage : place des yeux en pixels (du début à la fin du plan) et taille d'une unité de sa tête. « !! » : hors zone plus de 0,15 s de suite. --monde : la place des yeux dans le décor, pour viser."""
import json
import sys
from zones import BAS, DROITE, GAUCHE, HAUT, SOUS_TITRES, YEUX

args = [a for a in sys.argv[1:] if not a.startswith('--')]
monde = '--monde' in sys.argv
r = json.load(open(args[0]))
voulus = {int(k) for k in args[1].split(',')} if len(args) > 1 else None
im = r['images']
pas = im[1]['t'] - im[0]['t'] if len(im) > 1 else .1
TOL = 6


def suite(l, f):
    """La plus longue durée d'affilée où f est vrai."""
    n = m = 0
    for v in l:
        n = n + 1 if f(v) else 0
        m = max(m, n)
    return m * pas


pire = 0
for k, (lieu, de, a) in enumerate(r['plans']):
    if voulus is not None and k not in voulus:
        continue
    l = [i for i in im if i['k'] == k]
    if not l:
        continue
    print(f'--- plan {k} · {lieu} · {de:.2f} à {a:.2f} s')
    noms = []
    for i in l:
        for j, y in enumerate(i['yeux']):
            if (y[0], sum(z[0] == y[0] for z in i['yeux'][:j])) not in noms:
                noms.append((y[0], sum(z[0] == y[0] for z in i['yeux'][:j])))
    for n, q in noms:
        v = [[y for y in i['yeux'] if y[0] == n] for i in l]
        v = [y[q] if len(y) > q else None for y in v]
        s = [y for y in v if y]
        m = s[len(s) // 2]
        hors = suite(v, lambda y: y and (not YEUX[0] - 25 <= y[2] <= YEUX[1] + 25))
        cache = suite(v, lambda y: y and SOUS_TITRES[0] - 40 < y[2] < SOUS_TITRES[1] + 40)
        print(f'   {n:9s} yeux X {s[0][1]:5.0f} {m[1]:5.0f} {s[-1][1]:5.0f}  Y {s[0][2]:5.0f} {m[2]:5.0f} {s[-1][2]:5.0f}  tête {m[3]:4.0f} px/unité'
              + ('  <- sous les sous-titres %.1f s' % cache if cache > .15 else '  <- hors de la bande %.1f s' % hors if hors > .15 else '')
              + ('   monde %s puis %s' % (*[[round(c, 2) for c in s[j][4:7]] for j in (0, -1)],) if monde else ''))
    textes = {}
    for n, i in enumerate(l):
        for s, x0, x1, y0, y1 in i['mots'] + i['plat']:
            textes.setdefault(s, {}).setdefault(n, (x0, x1, y0, y1))
    for s, d in textes.items():
        v = [d.get(n) for n in range(len(l))]
        hors = suite(v, lambda b: b and b[3] - b[2] > 26 and (b[0] < GAUCHE - TOL or b[1] > DROITE + TOL or b[2] < HAUT - TOL or b[3] > BAS + TOL))
        b = sorted(d.values(), key=lambda b: b[1] - b[0])[len(d) // 2]
        if hors > .15:
            pire += 1
        if hors > .15 or voulus is not None:
            print(f"   {'!!' if hors > .15 else '  '} « {s} »  X {b[0]:.0f}-{b[1]:.0f}  Y {b[2]:.0f}-{b[3]:.0f}" + (f'  hors zone {hors:.1f} s' if hors > .15 else ''))
print(f'{pire} textes hors des zones')
