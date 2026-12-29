"""Colle des images côte à côte pour les relire : mosaique.py <planche.jpg> <largeur d'une image> <image> <image> …"""
import sys
from PIL import Image
from zones import zones

planche, largeur = sys.argv[1], int(sys.argv[2])
images = [Image.open(f).convert('RGB') for f in sys.argv[3:]]
images = [im.resize((largeur, round(im.height * largeur / im.width)), Image.LANCZOS) for im in images]
images = [zones(im) for im in images]
colonnes = min(len(images), 5)
hauteur = max(im.height for im in images)
lignes = -(-len(images) // colonnes)
fond = Image.new('RGB', (colonnes * (largeur + 8) - 8, lignes * (hauteur + 8) - 8), 'white')
for k, im in enumerate(images):
    fond.paste(im, ((k % colonnes) * (largeur + 8), (k // colonnes) * (hauteur + 8)))
fond.save(planche, quality=90)
