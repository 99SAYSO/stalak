# Reel « Do NOT use the Carti method » (29/12/2026)

Demande : refaire instagram.com/reels/DhdV7x0TWTd (@sykehelpsartists) pour Stalak, image collée en haut dès le hook. Script et images validés le 29/12 à 11 h 35.

- Film : `promo/questions-rap/film-carti.js` (1 080 images, 36 s), son : `son-carti.py`, minutages : `temps-carti.json`, écrans de l'appli : `ecrans-carti/`.
- Voix : une seule prise, faite, à ne pas refaire (`/mnt/project-files/reel-carti/video/voix-entiere-D.mp3`).
- Refaire les minutages : `python3 -I temps.py rap-20-carti-method <voix.mp3> temps-carti.json 9:different.`
- Images : `verifs/rendre.sh carti <dossier> 1080`, ou un passage avec `rendu-film.mjs <dossier> --film carti --de i --a j`. Il faut les images de sa vidéo d'exemple dans `/tmp/film/exemple` (commande en tête de `rendu-film.mjs`).
- Export : `promo/questions-rap/export.sh <images> <son-final.wav> <sortie.mp4>`.
- Exemple Stalak (version 2, sa précision du 29/12 à 12 h 11 : des coupures normales ET des effets) : images 285 à 382 au milieu, 178 à 240 à gauche, 306 à 336 à droite. Éviter 148 à 158 et 383 à 423 : vus petits, les gestes ressemblent à un doigt d'honneur.
- « Make the pack » n'existe que sur ordinateur ; sur téléphone le bouton dit « Make my 30 videos ».
- Tommy Richman en 3D : `tools/mascotte3d/rappeurs-cites.js`, réutilisable.
- Livraison : `/mnt/project-files/reel-carti/video/`. Pas publié, rien dans le site ne change.

## Version 3 (29/12, 12 h 45) : une action 3D par phrase

Son avis de 12 h 15 : la version 1 ne bougeait pas assez. Voix, textes et image du haut inchangés ; tous les plans fixes remplacés dans `film-carti.js` (fonction `scene`) :
bombe qui explose et fait voler Carti ; mascotte à lunettes devant un public qui s'en va ; Tommy qui tombe du ciel ; studio où les amis arrivent ; compteur à 9 500 000 ; bloc qui monte à la place 2 ; mascotte qui se filme puis 30 téléphones ; mascotte qui se sert de Stalak (lance le son, lance les prises, saute sur « Make the pack », remplit le mois) ; elle tape SNIPPET et envoie LINK.
Aucune secousse de caméra. Bruitages recalés sur les actions dans `son-carti.py`. Livré : `carti-method-v3.mp4` ; versions 1 et 2 dans `ancienne-version/`.

## Version 4 (29/12) : la pancarte du haut

Son avis de 12 h 44 : le bandeau du haut « coupe trop ». Il est remplacé par une pancarte de glace en 3D suspendue à deux cordes (`pancarte` dans `film-carti.js`, réutilisable), avec le décor visible autour. Elle se retourne quand son image change. Livré : `carti-method-v4.mp4`.
