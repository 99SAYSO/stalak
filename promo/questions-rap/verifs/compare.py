"""Compare des petites images aux images finales du même numéro : compare.py <petites> <finales>. Donne celles qui diffèrent, avec l'endroit."""
import glob
import os
import sys
from PIL import Image, ImageChops, ImageFilter

petites, finales = sys.argv[1], sys.argv[2]
flou = ImageFilter.BoxBlur(2)
fichiers = sorted(glob.glob(f'{petites}/*.jpg'))
autres = []
for f in fichiers:
    a = Image.open(f).convert('RGB')
    b = Image.open(f'{finales}/{os.path.basename(f)}').convert('RGB').resize(a.size, Image.LANCZOS)
    ecart = ImageChops.difference(a.filter(flou), b.filter(flou)).convert('L').point(lambda v: 255 if v > 40 else 0)
    points = ecart.histogram()[255]
    if points > 150:
        autres.append((os.path.basename(f)[:4], points, ecart.getbbox()))
print(len(fichiers), 'images comparées,', len(autres), 'différentes')
for numero, points, zone in autres:
    print(f'  image {numero} ({int(numero) / 30:.2f} s) : {points} points, zone {zone}')
