"""Images isolées : sauts.py <dossier des images> <nombre d'images>
Une image qui ne ressemble ni à celle d'avant ni à celle d'après, alors que ces deux-là se ressemblent, est souvent un défaut (objet qui saute,
pièce qui disparaît). Une secousse de caméra en donne aussi : regarder chaque image signalée avant de conclure."""
import sys
import numpy as np
from PIL import Image

dossier, total = sys.argv[1], int(sys.argv[2])


def lire(i):
    im = Image.open(f'{dossier}/{i % total:04d}.jpg')
    im.draft('RGB', (270, 480))
    return np.asarray(im.convert('RGB').resize((135, 240), Image.BOX)).astype(np.int16)


def ecart(a, b):
    return (np.abs(a - b).max(2) > 38).mean()


avant, ici, trouvees = lire(-1), lire(0), 0
for i in range(total):
    apres = lire(i + 1)
    a, b, voisines = ecart(ici, avant), ecart(ici, apres), ecart(avant, apres)
    if min(a, b) > .06 and min(a, b) > 1.5 * voisines:
        print(f'image {i} ({i / 30:.2f} s) : {a:.0%} de changé avec celle d\'avant, {b:.0%} avec celle d\'après, {voisines:.0%} entre les deux')
        trouvees += 1
    avant, ici = ici, apres
print(trouvees, 'images isolées')
