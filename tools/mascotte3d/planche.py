"""Assemble les images de images/ en deux planches : la mascotte (vues, poses, visages) et la comparaison avec le dessin officiel."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
ICI = Path(__file__).parent; IM = ICI / 'images'; POLICE = ICI.parent.parent / 'site_src/fonts/lilitaone.ttf'
INK = (10, 13, 20); BLEU = (31, 111, 214); FOND = (143, 196, 245)
f = lambda s: ImageFont.truetype(str(POLICE), s)

def rang(page, y, items, w, h, taille):
    d = ImageDraw.Draw(page); x0 = (page.width - len(items) * w) // 2
    for i, (n, txt) in enumerate(items):
        im = Image.open(IM / f'{n}.png').convert('RGB'); im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS); page.paste(im.crop((0, 0, w, h)), (x0 + i * w, y))
        d.text((x0 + i * w + w // 2, y + h + 8), txt, font=f(taille), fill=INK, anchor='mt')

def titre(page, y, t, s=64): ImageDraw.Draw(page).text((page.width // 2, y), t, font=f(s), fill='white', stroke_width=7, stroke_fill=INK, anchor='mt')

p = Image.new('RGB', (2160, 2990), FOND)
titre(p, 40, 'LA MASCOTTE STALAK EN 3D', 92)
rang(p, 170, [('vue-face', 'Face'), ('vue-trois-quarts', 'Trois quarts'), ('vue-profil', 'Profil'), ('vue-dos', 'Dos')], 520, 760, 40)
titre(p, 1020, '10 VISAGES')
V = [('malicieux', 'Malicieux'), ('fier', 'Fier'), ('neutre', 'Neutre'), ('parle', 'Parle'), ('crie', 'Crie'), ('rire', 'Rire'), ('surpris', 'Surpris'), ('colere', 'Colère'), ('triste', 'Triste'), ('clin', "Clin d'œil")]
V = [('visage-' + a, b) for a, b in V]; rang(p, 1110, V[:5], 420, 420, 36); rang(p, 1600, V[5:], 420, 420, 36)
titre(p, 2100, '6 POSES')
rang(p, 2190, [('pose-' + a, b) for a, b in [('debout', 'Debout'), ('coucou', 'Coucou'), ('pointe', 'Montre'), ('fete', 'Fête'), ('croise', 'Bras croisés'), ('explique', 'Explique')]], 355, 519, 36)
p = p.crop((0, 0, 2160, 2790)); p.save(IM / 'planche-mascotte.png')

# Le dessin officiel et la 3D, l'un au-dessus de l'autre.
M = ICI.parent.parent / 'docs/marque/mascotte'; W = 500; ref = Image.open(M / 'reference-360-expressions.png').convert('RGB')
s = Image.new('RGB', (W * 4 + 100, 1340), FOND); d = ImageDraw.Draw(s); titre(s, 24, 'LE DESSIN', 64); titre(s, 660, 'LA 3D', 64)
dessins = [Image.open(M / 'reference-pose.png').convert('RGB').crop((345, 20, 1085, 760))] + [ref.crop((x + 3, y + 3, x + 152, y + 152)) for x, y in [(505, 447), (820, 720), (977, 447)]]
for i, (im, n, txt) in enumerate(zip(dessins, ['tete-coucou', 'visage-fier', 'visage-colere', 'visage-clin'], ['Malicieux', 'Fier', 'En colère', "Clin d'œil"])):
    x = 20 + i * (W + 20); s.paste(im.resize((W, round(im.height * W / im.width)), Image.LANCZOS).crop((0, 0, W, 500)), (x, 120))
    s.paste(Image.open(IM / f'{n}.png').convert('RGB').resize((W, W), Image.LANCZOS), (x, 755)); d.text((x + W // 2, 1268), txt, font=f(44), fill=INK, anchor='mt')
s.save(IM / 'dessin-et-3d.png')
