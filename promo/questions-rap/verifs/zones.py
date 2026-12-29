"""Les zones où placer chaque élément (sa règle du 29/12/2026, 11 h 49, mesurée sur le reel qu'il a envoyé), dessinées sur une image pour la relire.
Utilisé par feuilles.py et mosaique.py quand la variable ZONES vaut 1 : ZONES=1 bash verifs/vue.sh g 3.1,3.3 /tmp/vue.jpg"""
import os
from PIL import Image, ImageDraw

TITRE, YEUX, SOUS_TITRES, OBJET = (225, 412), (616, 718), (980, 1120), (1158, 1480)
HAUT, BAS, GAUCHE, DROITE = 210, 1600, 150, 930


def zones(image):
    if os.environ.get('ZONES') != '1':
        return image
    im = image.convert('RGB')
    kx, ky = im.width / 1080, im.height / 1920
    voile = Image.new('RGBA', im.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(voile)
    r = lambda x0, y0, x1, y1, c: d.rectangle((x0 * kx, y0 * ky, x1 * kx, y1 * ky), fill=c)
    for z in ((0, 0, 1080, HAUT), (0, BAS, 1080, 1920), (0, HAUT, GAUCHE, BAS), (DROITE, HAUT, 1080, BAS)):
        r(*z, (255, 0, 30, 52))
    r(GAUCHE, YEUX[0], DROITE, YEUX[1], (0, 255, 90, 46))
    r(GAUCHE, SOUS_TITRES[0], DROITE, SOUS_TITRES[1], (255, 210, 0, 52))
    for y0, y1 in (TITRE, OBJET):
        d.rectangle((165 * kx, y0 * ky, 915 * kx, y1 * ky), outline=(40, 255, 110, 255), width=2)
    return Image.alpha_composite(im.convert('RGBA'), voile).convert('RGB')
