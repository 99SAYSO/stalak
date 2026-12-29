# La mascotte et les décors 3D, en code

Pour les vidéos « questions rap » (point D du 23/12/2026). Les films qui s'en servent : `promo/questions-rap/film-a.js` et `film-b.js`. Les planches de présentation des personnages : `promo/questions-rap/casting.js`. Tout est calculé ici avec three.js : aucun crédit, aucune image générée. Rien ici ne touche au site ni à l'app.

| Fichier | Rôle |
|---|---|
| `mascotte.js` | la mascotte : 10 visages, 6 poses, 2 styles (`dessin`, `figurine`), bras, jambes, tête et locks articulés |
| `decors.js` | les 3 décors : `iglooStudio`, `banquise`, `montagne`, chacun avec ses lumières et son animation (neige, aurores, eau) |
| `jeu.js` | le jeu d'acteur : enchaîne les poses avec élan et rebond, respiration, clignements |
| `objets.js` | lettres en relief, chaîne, médaillon, couronne, montre, pièces, étiquettes, éclats |
| `accessoires.js` | trône, table, miroir de glace, mains, chèque, porte du label, mur de disques, foule de bonshommes, téléphone, calendrier |
| `personnages.js` | les personnages inventés : `lilPuddle` (gonfle, perd ses boules, finit en flaque), `misterTwenty` et sa mallette, `patron` (le morse du label). Même façon de poser que la mascotte : `pose(p)`, `visage(nom, parle, cligne)` |
| `objets-disque.js` | le disque d'or en chocolat (entier ou croqué), ses miettes, sa plaque au mur |
| `objets-argent.js` | l'argent des histoires : billets, compteur géant, dollar de glace, sacs, sèche-cheveux « TAXES », tiroir-caisse, tampon, loupe, facture qui se déroule |
| `encre.js` | le trait noir entre les pièces (plus épais sur le contour de la mascotte, plus fin sur ses petits détails et dans le décor), et le halo des lumières |
| `scene.js` | réunit le tout ; `image({ lieu, pose, visage, parle, t, … })` dessine une image. Même temps, même image |
| `visionneuse/` | la page où on fait tourner la mascotte ; mise en ligne avec `app.js` (fabriqué), les 4 images d'`assets/` et les JPG de `docs/marque/mascotte/3d/` à côté |
| `rendu.mjs`, `planche.py` | les images fixes et les planches, dans `images/` |

```
npm install && npm run build && npm run images && python3 planche.py
```

- three.js reste en 0.187.0. `rendu.mjs` a besoin de Playwright avec Chromium.
- Référence du dessin : `docs/marque/mascotte/reference-360-expressions.png`. Images montrées au propriétaire : `docs/marque/mascotte/3d/`.
- Une pièce 3D = un trait autour : `userData.piece` regroupe des morceaux, `userData.sansTrait` enlève le trait, `userData.fin` l'affine (perles, dreads, semelles). Épaisseur générale : `trait` dans `encre.js` (0,108 depuis le 24/12, choix du propriétaire : style `dessin`, trait plus gros).
- Le visage et les locks suivent la planche officielle (`docs/marque/mascotte/reference-360-expressions.png`) : raie au milieu, 4 mèches courtes sur le front, 7 longues ; yeux à paupière droite, grand noir et bande blanche penchée. `images/dessin-et-3d.png` met les deux face à face : à regarder après chaque retouche.
- `assets/prise1-3.jpg` : images des prises de 99Sayso déjà sur le site (`public/demo/example`).
