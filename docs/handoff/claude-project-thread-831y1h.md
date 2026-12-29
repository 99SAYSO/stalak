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
