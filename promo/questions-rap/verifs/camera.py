"""La caméra tremble-t-elle ? Sa remarque du 29/12/2026, 2 h 21 : « il y a trop de vibrations de caméra ».
  node rendu-film.mjs <dossier> --film h --camera && python3 verifs/camera.py <dossier>        (10 s : rien n'est dessiné)
On suit cinq points du décor, à la distance de ce que la caméra regarde, d'une image à l'autre, plan par plan :
  - une VIBRATION : le même point part d'un côté, revient, puis repart, en moins d'un tiers de seconde ; ou un seul demi-tour, mais brutal. Il en faut zéro ;
  - un À-COUP : la vitesse change de plus de 40 px par image d'un seul coup. À regarder : soit un vrai mouvement de cinéma, soit une clé trop courte (0,3 à 0,4 s au moins)."""
import json, math, os, sys
import numpy as np
W, H, IPS = 1080, 1920, 30

def repere(c):
    p, v = np.array(c['pos'], float), np.array(c['vise'], float); z = p - v; z /= np.linalg.norm(z)
    x = np.cross([0, 1, 0], z); x /= np.linalg.norm(x); y = np.cross(z, x); a = c['roulis']
    return p, x * math.cos(a) + y * math.sin(a), y * math.cos(a) - x * math.sin(a), z
def projette(c, P):
    p, x, y, z = repere(c); d = P - p; f = H / 2 / math.tan(math.radians(c['fov']) / 2); q = -(d @ z)
    return np.stack([540 - c['decale'][0] * W + f * (d @ x) / q, 960 - c['decale'][1] * H - f * (d @ y) / q], -1)
def points(c):  # le point regardé, et quatre autres à 400 px autour
    p, x, y, z = repere(c); v = np.array(c['vise'], float); u = 400 * 2 * np.linalg.norm(p - v) * math.tan(math.radians(c['fov']) / 2) / H
    return np.array([v, v + u * (x + y), v + u * (y - x), v + u * (x - y), v - u * (x + y)])

if __name__ == '__main__':
    d = json.load(open(os.path.join(sys.argv[1], 'camera.json'))); o = d['cameras']; N = len(o); V = [None] * N
    for i in range(N - 1):
        if o[i]['k'] == o[i + 1]['k']: P = points(o[i]); V[i] = projette(o[i + 1], P) - projette(o[i], P)
    ar, ac, der = [], [], {}
    for i in range(1, N - 1):
        a, b = V[i - 1], V[i]
        if a is None or b is None: der = {}; continue
        r, q = np.where(a * b < 0, np.minimum(abs(a), abs(b)), 0), float(abs(b - a).max())
        for p in zip(*np.nonzero(r > 3)):  # un demi-tour de ce point, à plus de 3 px par image de chaque côté
            j = der.get(p); der[p] = i
            if r[p] > 20 or (j is not None and i - j <= 10): ar.append((i, float(r[p])))
        if q > 40: ac.append((i, q))
    def groupes(l):
        g = []
        for i, v in l:
            if g and i - g[-1][1] <= 10: g[-1][1] = i; g[-1][2] = max(g[-1][2], v); g[-1][3] += 1
            else: g.append([i, i, v, 1])
        return g
    for nom, l in (('VIBRATIONS', groupes(ar)), ('À-COUPS', groupes(ac))):
        print(f'{nom} : {len(l)}, sur {sum(b - a + 1 for a, b, *_ in l)} images')
        for a, b, v, n in l: print(f'   images {a} à {b}, {a / IPS:.2f} s, plan {o[a]["k"]} ({d["plans"][o[a]["k"]][0]}) : {v:.0f} px')
    b = [abs(projette(o[0], points(o[-1])) - projette(o[-1], points(o[-1]))).max()]; print(f'BOUCLE : {b[0]:.1f} px entre la dernière et la première image'); sys.exit(1 if ar else 0)
