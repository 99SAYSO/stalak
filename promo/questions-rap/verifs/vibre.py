"""Ce qui tremble encore à l'écran, caméra ou objets : vibre.py <dossier des images> <nombre d'images>
Pour chaque seconde, la part de l'image où un point part puis revient aussitôt (une image dans un sens, la suivante dans l'autre).
Au-dessus de 6 % pendant plus d'une seconde, l'écran semble trembler : regarder ce passage. Un mot qui claque ou un éclat fait une pointe d'une ou
deux images, c'est normal. Repères du 29/12 (film h) : 13 % au début avec les secousses, 9,5 % quand 150 téléphones vibraient encore, moins de 5 % calmé."""
import sys
from concurrent.futures import ProcessPoolExecutor
import numpy as np
from PIL import Image

dossier, total = sys.argv[1], int(sys.argv[2])


def lire(i):
    im = Image.open(f'{dossier}/{i % total:04d}.jpg')
    im.draft('L', (270, 480))
    return np.asarray(im.convert('L').resize((135, 240), Image.BOX)).astype(np.int16)


def bloc(bornes):
    a, b = bornes
    avant, ici, parts = lire(a - 1), lire(a), []
    for i in range(a, b):
        apres = lire(i + 1)
        u, v = ici - avant, apres - ici
        parts.append(((u * v < 0) & (np.minimum(abs(u), abs(v)) > 22)).mean())
        avant, ici = ici, apres
    return parts


if __name__ == '__main__':
    moitie = (total + 1) // 2
    with ProcessPoolExecutor(2) as deux:
        p = np.array(sum(deux.map(bloc, [(0, moitie), (moitie, total)]), []))
    # médiane : une pointe d'une image (un mot qui claque) ne compte pas
    s = [100 * float(np.median(p[k:k + 30])) for k in range(0, total, 30)]
    print('part de l\'image qui va et vient, seconde par seconde (%)')
    print(' '.join(f'{k}s:{v:.1f}' for k, v in enumerate(s)))
    fort = [f'{k} s ({v:.0f} %)' for k, v in enumerate(s) if v > 6]
    print('à regarder :', ', '.join(fort) if fort else 'rien, tout est calme')
