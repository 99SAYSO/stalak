# Demande du Chef → App : les 4 filigranes « pochoir » validés par le propriétaire

Statut : À FAIRE (App), après `app/exports-par-visite` — 02/12/2026
Branche : `app/filigranes-formules` (déjà ouverte). Remplace la proposition des 4 badges du 2/12 matin.

## Ce que le propriétaire a validé (2/12, 7 h)
- **Style** : pochoir blanc, une seule couleur, formes pleines, un peu transparent, comme le filigrane actuel. Pas de couleur, pas de traits fins. Esprit sticker rap (la mascotte avec de l'attitude).
- **« stalak.app » écrit sous le badge**, en Lilita One, toujours.
- **4 badges**, dessinés avec lui (ChatGPT, d'après la planche officielle de la mascotte) : `docs/marque/filigranes/`
  - `stalak-badge-glace.png` (pistolet à glace), `stalak-badge-gun.png` (faux pistolet), `stalak-badge-dollars.png`, `stalak-badge-spirale.png` ;
  - PNG blancs à fond transparent, environ 800 à 840 px de large, « stalak.app » inclus ; les mêmes `-sans-texte.png` si tu préfères écrire le texte en code ;
  - aperçu sur une vraie vidéo : `essai-sur-video.png`.
- **Taille** : environ 15 % de la largeur de la vidéo (le filigrane actuel fait 14 %). Il ne doit pas gêner la vidéo.
- **Lisible partout** : sur fond clair, le blanc disparaît. Ajoute un contour sombre doux autour (dans l'essai : la forme agrandie de quelques pixels, floutée, encre `#0a0d14` à 60 %), en plus ou à la place de l'ombre actuelle de `wmSprite`.
- **Zones sûres** : garder `WM_SAFE` et le saut de coin toutes les 5 s pour le gratuit.

## Étape 1 (cette demande)
- **Gratuit** : à chaque export, un des badges tiré au hasard (pas de choix, pas de stockage). Le lot du gratuit = `glace`, `dollars`, `spirale`. **`gun` n'est pas dans le lot du gratuit pour l'instant** : le Chef vérifie d'abord les règles des pubs TikTok et Meta sur les armes dessinées (les vidéos sont parfois boostées en pub).
- **Pro et Creator Plus** : sans filigrane par défaut (promesse de l'offre) ; à l'étape Montage, choix « Aucun » ou un des 4 badges, fixe dans un coin.
- Pas de pseudo sur un badge. Maquette iPhone d'abord, puis planche contact sur une vraie vidéo exportée.

## Étapes suivantes (ne pas coder maintenant, juste ne pas les bloquer)
- Nouveaux badges ajoutés régulièrement, avec des raretés et un taux de drop à l'export ; les abonnés gardent ceux qu'ils ont débloqués (collection, avec Comptes) ; message « passe Pro pour le garder » en gratuit ; badges en collab avec des artistes.
- Les drops restent gratuits : on ne vend jamais une chance de drop.
- Prévois donc une liste de badges facile à allonger (un fichier + un nom + une rareté), pas 4 images codées en dur.
