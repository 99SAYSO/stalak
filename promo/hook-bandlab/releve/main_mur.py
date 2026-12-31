# Relève la main et le mur d'icônes des plans A et J sur les images 720x1280 de l'original (dossier donné en premier) et les range dans vol.json.
import cv2, numpy as np, json, sys
IM, OUT = sys.argv[1], sys.argv[2]
g = lambda n: cv2.cvtColor(cv2.imread(f'{IM}/{n:04d}.png'), cv2.COLOR_BGR2GRAY).astype(np.float32)
def suit(ref, im, box, rx, ry):
    x0, y0, x1, y1 = box; t = ref[y0:y1, x0:x1]; X, Y = max(0, x0 - rx), max(0, y0 - ry)
    r = cv2.matchTemplate(im[Y:y1 + ry, X:min(720, x1 + rx)], t, cv2.TM_CCOEFF_NORMED); _, v, _, p = cv2.minMaxLoc(r); return p[0] + X - x0, p[1] + Y - y0, v
ref, BX, BY = g(22), 562, 450  # bout de l'index sur l'image 22
A = {0: (600, 598), 1: (588, 580), 2: (584, 567), 3: (581, 559), 4: (583, 556), 5: (590, 556), 6: (595, 554), 7: (590, 545), 8: (580, 533), 9: (568, 515), 55: (704, 566), 56: (850, 680)}
for n in range(10, 55): dx, dy, v = suit(ref, g(n), (515, 625, 640, 745), 60, 70); A[n] = (BX + dx, BY + dy); print(n, dx, dy, round(v, 2), end=' | ')
J = {563: (800, 680), 564: (750, 640), 565: (706, 610), 566: (673, 556), 567: (634, 516), 568: (600, 487)}
for n in range(569, 586): dx, dy, v = suit(ref, g(n), (515, 625, 640, 745), 75, 90); J[n] = (BX + dx, BY + dy)
# mur : agrandissement et décalage du point (240, 386) par rapport à l'image 20
F = [0, 4, 8, 12, 16, 20, 24, 28, 32, 36, 40, 44, 48, 52, 56, 60, 64, 80]; FJ = [538, 542, 546, 550, 554, 558, 562, 566, 570, 574, 578, 582, 586]
mur = [[F, [38, 28, 21, 11.5, 5, 0, -6, -8, -11, -12, -13.5, -13, -13, -13.5, -20, -20, -20, -20], [4.5, 4.5, 3.5, 3.5, .5, 0, -1.5, -3.5, -5, -7, -7.5, -8, -9, -9, -14, -19, -19, -19], [.95, .956, .966, .976, .99, 1, 1.012, 1.02, 1.026, 1.036, 1.043, 1.045, 1.05, 1.05, 1.07, 1.09, 1.095, 1.095]],
       [FJ, [-42, -39, -31, -25, -21, -18, -18, -18, -18, -19, -18, -17.5, -17], [5.5, 6.5, 5, 4, 1.5, .5, -2, -4, -6, -7.5, -9, -10, -11], [.955, .96, .967, .976, .988, .994, 1.008, 1.02, 1.028, 1.035, 1.042, 1.048, 1.052]]]
d = json.load(open(OUT)); d['main'] = [{'a': min(q), 'v': [list(map(float, q[n])) for n in sorted(q)]} for q in (A, J)]; d['mur'] = mur
json.dump(d, open(OUT, 'w'), separators=(',', ':'))
