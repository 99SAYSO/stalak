"""Planches de lecture, l'heure écrite sur chaque image : feuilles.py <dossier des images> <début du nom des planches> <de> <à> <pas> [colonnes] [lignes]
Exemple : feuilles.py images /tmp/lecture 0 1338 6   (une image toutes les 0,2 s). ZONES=1 devant la commande : les zones de zones.py en plus."""
import os
import sys
from PIL import Image, ImageDraw, ImageFont
from zones import zones

dossier, nom, de, a, pas = sys.argv[1], sys.argv[2], *map(int, sys.argv[3:6])
colonnes = int(sys.argv[6]) if len(sys.argv) > 6 else 8
lignes = int(sys.argv[7]) if len(sys.argv) > 7 else 4
L = 2000 // colonnes
H = L * 16 // 9
police = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 20)
numeros = [i for i in range(de, a, pas) if os.path.exists(f'{dossier}/{i:04d}.jpg')]
for p in range(0, len(numeros), colonnes * lignes):
    lot = numeros[p:p + colonnes * lignes]
    planche = Image.new('RGB', (L * colonnes, H * lignes), 'white')
    dessin = ImageDraw.Draw(planche)
    for k, i in enumerate(lot):
        x, y = (k % colonnes) * L, (k // colonnes) * H
        planche.paste(zones(Image.open(f'{dossier}/{i:04d}.jpg').convert('RGB').resize((L - 4, H - 4), Image.LANCZOS)), (x, y))
        dessin.rectangle((x, y, x + 74, y + 24), fill='black')
        dessin.text((x + 4, y + 1), f'{i / 30:05.2f}', fill='#ffe14d', font=police)
    fichier = f'{nom}-{p // (colonnes * lignes):02d}.jpg'
    planche.save(fichier, quality=86)
    print(fichier, f'{lot[0] / 30:.2f} à {lot[-1] / 30:.2f} s')
