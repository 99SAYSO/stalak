#!/usr/bin/env python3
"""Règle le gabarit (mémoire spacing-reels) plan par plan : cadre.py <film> <mesures.jsonl> [corrections.json] -> écrit « cadre » dans temps-<film>.json.
Les mesures viennent de : node rendu-film.mjs /tmp/x --film <film> --q .25 --mesure 0.2,0.5,…  (faites sans « cadre »).
Les yeux du personnage principal vont vers Y 665, les titres tiennent entre X 165 et 915 et commencent à Y 225 (ou sous le bandeau)."""
import json, sys, statistics as st
f, m = sys.argv[1:3]; corr = json.load(open(sys.argv[3])) if len(sys.argv) > 3 else {}
P = {}
for l in open(m):
    d = json.loads(l); P.setdefault(d['plan'], []).append(d)
out = []
for i in range(max(P) + 1):
    L = P.get(i, []); c = {**corr.get(str(i), {})}
    if c.pop('neutre', None): out.append({'a': 1, 'b': 0, 'ta': 1, 'tb': 0}); print(i, L and L[0]['de'], 'neutre'); continue
    if not L: out.append(c); print(i, 'pas de mesure'); continue
    T = [t for d in L for t in d['titres'] if 60 < t[1] < 700 and t[2] < 1100]
    ta, tb, bas = .77, 60, 225
    if T:
        haut0 = 312 if any(d['bandeau'] for d in L) else 228
        dem = sorted(max(abs(t[0] - 540) + t[2] / 2, 1) for t in T); dem = dem[int(.8 * (len(dem) - 1))]
        ta = min(.95, 375 / dem); R = [t for t in T if t[3] < 250] or T
        y0 = st.quantiles([t[1] - .5 * t[3] for t in R], n=10)[0] if len(R) > 1 else R[0][1] - .5 * R[0][3]
        y1 = sorted(t[1] + .6 * t[3] for t in R)[int(.9 * (len(R) - 1))]; ta = c.get('ta', ta); tb = haut0 - ta * y0; bas = ta * y1 + tb
    # le personnage principal : la plus grande tête visible, au milieu des mesures
    G = [max((g for g in d['gens'] if -200 < g[1] < 1700), key=lambda g: g[2] - g[1], default=None) for d in L]; G = [g for g in G if g]
    E = c.pop('E', None)
    if len(G) * 2 >= len(L) and G:
        h = st.median(g[2] - g[1] for g in G); e = st.median(g[1] + .5 * (g[2] - g[1]) for g in G); E0 = E or 665
        a = (E0 - bas + 30) / (.5 * h)
        if a < .8 and not E: E0 = min(715, bas - 30 + .8 * .5 * h); a = (E0 - bas + 30) / (.5 * h)
        a = c.get('a', max(.74, min(.94, a))); b = E0 - a * e
    else: h = e = 0; a = c.get('a', .8); b = (E or 780) - a * 1000
    r = {'a': round(a, 3), 'b': round(b), 'ta': round(ta, 3), 'tb': round(tb)}; r.update(c); out.append(r)
    print(i, L[0]['de'], L[0]['a'], L[0]['lieu'], 'tete', round(h), 'yeux', round(e), 'bas du titre', round(bas), r)
p = f'temps-{f}.json'; D = json.load(open(p)); D['cadre'] = out; json.dump(D, open(p, 'w'), ensure_ascii=False)
