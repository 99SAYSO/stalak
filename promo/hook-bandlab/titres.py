# python3 titres.py <Archivo variable.ttf> : fabrique assets/titres/*.ttf et assets/titres.json, les titres du film à l'identique de l'original.
# Mesures relevées sur la vidéo de @trakrec (720 x 1280) avec releve/suivi/titres_fit8.py et titres_fit9.py : largeur de police, corps, x du premier trait, ligne de base.
# Dans l'original : Archivo, graisse 718, lettres rapprochées de 0,025 em, 0,05 em en plus entre les mots, crénage de la police (espaces compris : « F » puis espace se rapproche).
import io, json, os, sys
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from fontTools import subset
ICI = os.path.dirname(os.path.abspath(__file__)); SORTIE = os.path.join(ICI, 'assets/titres'); G, S, M = 718, -.025, .05
SA = {  # les siens
 'DON’T DELETE': (62.49, 123.15, 42.64, 203.05), 'BANDLAB.': (92.87, 123.94, 39.89, 331.96), 'NOT YET.': (74.1, 174.5, 38.9, 245.2), 'First,': (124.85, 211.37, 29.55, 275.53),
 'get your': (112.11, 136.55, 46.62, 213.91), 'SONGS out.': (75.2, 136.43, 44.13, 355.87), 'EVERY': (125, 137.45, 36.06, 214.61), 'SINGLE ONE.': (65.01, 136.25, 44.56, 356.59), 'Then': (124.96, 200.05, 43.33, 266.58),
 'SCREENSHOT': (69.76, 117.91, 45.02, 198.31), 'your presets.': (80.39, 117.95, 48.18, 321.76), 'ALL OF THEM.': (62.3, 130.3, 48.1, 208.6), 'Because': (89.04, 160.59, 38.37, 233.36), 'JANUARY 22.': (63.1, 136.3, 45.7, 213.9),
 'the STUDIO': (72, 142.11, 46.38, 218.9), 'goes behind a': (73.3, 118.66, 47.2, 198.6), 'MEMBERSHIP.': (67.48, 117.64, 42.49, 321.69), 'Now bring': (81.48, 150.91, 39.87, 225.57), 'it ALL': (124.35, 177.79, 34.77, 406.26),
 'to TrakRec.': (72.74, 146.3, 46.6, 222.01), 'Your PRESETS?': (62.3, 118.2, 47.47, 198.9), 'We REBUILD them.': (62, 98.86, 47.82, 181.98), 'The STUDIO?': (64, 135.51, 46.32, 213.63), 'JANUARY 21.': (64.2, 136.2, 45.55, 213.93),
 'Okay.': (124.81, 188.02, 38.77, 256.05), 'NOW': (110, 219.8, 31.2, 283.05), 'NOW you can': (68.4, 130.75, 41.75, 208.7), 'DELETE it.': (90.99, 130.46, 39.96, 344.62)}
# nos lignes dont les mots changent : même corps, même ligne de base et mêmes bords gauche et droit que la sienne ; la largeur de police remplit l'espace
NOUS = {'BRING THEM': 'SCREENSHOT', 'to STALAK.': 'your presets.', 'Now FILM': 'Now bring', 'your TAKES.': 'to TrakRec.', 'We SYNC them.': 'Your PRESETS?', 'We CUT them.': 'We REBUILD them.', 'SNIPPETS?': 'The STUDIO?'}
FIN = ('Comment SNIPPET', 69.97, 1017.25, 66.6, 653.2, 900, -.031, .0525)  # à la place de « January 21. Free. » : corps, ligne de base, bords, graisse, interlettrage, espace en plus
DEUX = {'your TAKES.|2': ('it ALL', 62)}  # deuxième ligne sous « Now FILM », à la place de « it ALL »

var = sys.argv[1]; _f = {}
def fonte(w):
    w = round(min(125, max(62, w)), 2)
    if (w, G) not in _f: _f[(w, G)] = instancer.instantiateVariableFont(TTFont(var), {'wght': G, 'wdth': w}, inplace=False)
    return _f[(w, G)]
def avances(f, mot):
    # largeur d'un mot, crénage compris, en em (sans l'interlettrage)
    import uharfbuzz as hb
    if not hasattr(f, '_hb'):
        b = io.BytesIO(); f.save(b); f._hb = hb.Font(hb.Face(b.getvalue()))
    q = hb.Buffer(); q.add_str(mot); q.guess_segment_properties(); hb.shape(f._hb, q, {'kern': True, 'liga': False}); return [p.x_advance / f['head'].unitsPerEm for p in q.glyph_positions]
def bords(f, c):
    g = f.getBestCmap()[ord(c)]; t = f['glyf'][g]; u = f['head'].unitsPerEm; t.recalcBounds(f['glyf']); return t.xMin / u, t.xMax / u
def pose(f, texte):
    # x de chaque mot, puis bords de l'encre, en em
    a = avances(f, texte); x, mots, deb = 0, [], 0
    for i, c in enumerate(texte + ' '):
        if c == ' ': mots.append((texte[deb:i], X)); deb = i + 1
        elif i == deb: X = x
        if i < len(texte): d = x; x += a[i] + S + (M if c == ' ' else 0)
    return mots, bords(f, texte[0])[0], d + bords(f, texte[-1])[1]
def encre(texte, w, c, x): _, a, b = pose(fonte(w), texte); return x + a * c, x + b * c

T = {}
for t, (w, c, x, y) in SA.items():
    if t in NOUS.values() or t in ('it ALL',): continue
    T[t] = (t, w, c, x, y)
def remplir(t, c, g, d):
    # la largeur d'une ligne suit presque en ligne droite la largeur de police : quelques pas suffisent
    L = lambda v: (lambda q: (q[2] - q[1]) * c)(pose(fonte(v), t)); lo, hi, vl, vh = 62., 125., L(62.), L(125.); m = 62.
    for _ in range(5 if vl < d - g else 0):
        m = lo + (hi - lo) * (d - g - vl) / (vh - vl); v = L(m)
        if abs(v - d + g) < .15: break
        if v > d - g: hi, vh = m, v
        else: lo, vl = m, v
    w = round(m, 2); _, a, b = pose(fonte(w), t); c = min(c, (d - g) / (b - a)) if w <= 62.05 else c; return w, c, g - a * c
for t, s in NOUS.items(): w, c, x, y = SA[s]; g, d = encre(s, w, c, x); w, c, x = remplir(t, c, g, d); T[t] = (t, w, c, x, y)
for k, (s, w) in DEUX.items(): t = k.split('|')[0]; ws, c, x, y = SA[s]; g, d = encre(s, ws, c, x); w, c, x = remplir(t, c, g, d); T[k] = (t, w, c, x, y - .5 * .82 * (SA[s][1] - c))
os.makedirs(SORTIE, exist_ok=True); [os.remove(os.path.join(SORTIE, f)) for f in os.listdir(SORTIE)]; J = {}
def ecrire(k, t, w, c, x, y):
    f = fonte(w); mots, a, b = pose(f, t); q = io.BytesIO(); f.save(q); q.seek(0); g = TTFont(q); o = subset.Options(); o.layout_features = ['kern']; o.name_IDs = [1, 2]; o.hinting = False; o.notdef_outline = True; u = subset.Subsetter(o); u.populate(text=t); u.subset(g); nom = f't{len(J):02d}'; g.save(os.path.join(SORTIE, nom + '.ttf'))
    J[k] = dict(p=nom, c=round(c * 1.5, 3), s=round(S * c * 1.5, 3), y=round(y * 1.5, 3), m=[[m, round((x + u * c) * 1.5, 3)] for m, u in mots]); print(f'{k:18s} largeur {w:6.2f}  corps {c:6.2f}  encre {x + a * c:6.1f} à {x + b * c:6.1f}  base {y:6.1f}')
for k, l in T.items(): ecrire(k, *l)
t, c, y, g, d, G, S, M = FIN; w, c, x = remplir(t, c, g, d); ecrire(t, t, w, c, x, y)
json.dump(J, open(os.path.join(ICI, 'assets/titres.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
