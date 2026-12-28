"""Prépare les fonds et les personnages du dessin animé à partir des images de ChatGPT (recopiées par captures d'écran).
colle(sortie, [(fichier, y), …]) ; cle(planche) : fond vert vers transparent, une image par pose."""
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as N

L, H = 941, 1672


def colle(tranches):
    im = Image.new("RGB", (L, H))
    for f, y in tranches:
        s = Image.open(f).convert("RGB")
        h = min(s.height, H - y)
        im.paste(s.crop((0, 0, L, h)), (0, y))
    return im


def cle(im):
    """Fond vert vers transparent, avec un bord doux et sans reflet vert."""
    a = np.asarray(im).astype(np.float32)
    r, v, b = a[..., 0], a[..., 1], a[..., 2]
    vert = v - np.maximum(r, b)
    alpha = np.clip(1 - (vert - 25) / 130, 0, 1)
    v2 = np.minimum(v, np.maximum(r, b))
    bord = alpha < .999
    out = np.stack([r, v2, b], -1)
    k = np.maximum(alpha, .15)[..., None]
    out = np.where(bord[..., None], np.clip(out / np.maximum(k, .6), 0, 255) * alpha[..., None], out)   # vers le noir du contour
    return np.dstack([out, alpha * 255]).astype(np.uint8)


def poses(rgba, noms, mini=6000, marge=7):
    """Sépare les poses (dans l'ordre de lecture) et les range chacune dans son image, taillée au plus juste."""
    plein = rgba[..., 3] > 60
    et, n = N.label(N.binary_dilation(plein, iterations=marge))
    boites = [(s, i + 1) for i, s in enumerate(N.find_objects(et)) if (plein[s] & (et[s] == i + 1)).sum() > mini]
    boites.sort(key=lambda q: (q[0][0].start + q[0][0].stop > H, q[0][1].start))
    if len(boites) != len(noms):
        raise SystemExit(f"{len(boites)} poses au lieu de {len(noms)} : {[b[0] for b in boites]}")
    out = {}
    for (s, i), nom in zip(boites, noms):
        q = rgba[s].copy()
        q[..., 3] = np.where(et[s] == i, q[..., 3], 0)
        out[nom] = Image.fromarray(q)
    return out
