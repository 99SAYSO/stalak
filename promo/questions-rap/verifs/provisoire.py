"""Des minutages provisoires, sans voix, pour fabriquer des images fixes : provisoire.py <script.txt> <temps-x.json>
Une phrase par ligne = un plan. 3,7 mots par seconde. À remplacer par les vrais minutages (temps.py) dès que la voix est faite."""
import json, math, sys

t, plans, mots = 0.0, [], []
for i, ligne in enumerate(l.strip() for l in open(sys.argv[1]) if l.strip()):
    plans.append(round(t, 3))
    for m in ligne.split():
        d = 1 / 3.7
        mots.append([m, round(t + .02, 3), round(t + d - .02, 3), i + 1])
        t += d
bouche = [round(.5 + .5 * math.sin(k * .9), 3) for k in range(int(t * 30) + 4)]
json.dump({'duree': round(t, 3), 'plans': plans, 'mots': mots, 'bouche': bouche, 'provisoire': True,
           'appel': {'images': math.ceil((t + .6) * 30), 'temps': (t + .6) / .4444}}, open(sys.argv[2], 'w'), ensure_ascii=False)
print(f'{t:.1f} s, {len(mots)} mots')
