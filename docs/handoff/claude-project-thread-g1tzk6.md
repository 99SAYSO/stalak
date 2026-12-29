# Reel « How to blow up so STUPIDLY fast » (29/12/2026)

Branche `claude/project-thread-g1tzk6`. Rien à mettre en ligne sur le site : ce sont les outils d'une vidéo que le propriétaire poste lui-même.

## Ce que c'est
Le reel de @iamalex.prod (instagram.com/reels/DhcuReaKvbz) refait avec la mascotte : elle parle dans une voiture garée sous la neige.
Script validé le 29/12 à 9 h 44. Consignes reçues pendant la fabrication et appliquées : les rappeurs cités sont en 3D, le contour noir des écritures
est plus fin, la vidéo finit par « Comment SNIPPET and I'll send you the link », et la description commence par cette phrase.

## Les fichiers
- `promo/questions-rap/film-blow-up.js`, `son-blow-up.py`, `temps-blow-up.json` : l'image, le son, les minutages de la voix. 1 773 images, 59,1 s.
- `promo/questions-rap/scripts_bandlab.py` : le script (`BLOW_UP`).
- `tools/mascotte3d/rappeurs-cites.js` : Central Cee, Lil Yachty, MF DOOM, Lil Nas X, Pop Smoke et Playboi Carti en 3D, d'après leurs photos. `rappeur(font, 'mf-doom')`.
- `tools/mascotte3d/decors-rue.js` : le décor `habitacle` (l'intérieur de la voiture).
- `outils-film.js`, `troupe.js`, `serie-bandlab.js`, `objets.js` : contour fin des écritures, repris de `claude/project-thread-f74h4t` (commit 8fb6362).
- Livraison : `/mnt/project-files/reel-blow-up/video/`.

## Refaire la vidéo
```
python3 promo/questions-rap/son-blow-up.py <voix-entiere-D-v3.mp3> <emotions-che-type-beat.mp3> <dossier du son>
promo/questions-rap/verifs/rendre.sh blow-up <dossier des images> 1773
promo/questions-rap/export.sh <dossier des images> <dossier du son>/son-final.wav <sortie.mp4>
```
La voix est faite, ne pas la refaire : `voix-entiere-D-v3.mp3` (la fin est la phrase commune de voix/fin-snippet : la première prise recollée sonnait différemment, ressemblance 0,41 contre 0,74). Contrôle : verifs/meme-voix.py. L'exemple Stalak est sa vidéo exemples-stalak/stalak-v3-916.mp4 (option « drop » de passageStalak, images dans /tmp/film/exemple).

## Version 4 (29/12, vers 12 h 30)
- Éléments replacés selon la règle de spacing : titres Y 225 à 412, yeux vers 655, sous-titres centrés à 1050, photos et téléphones entre 1158 et 1600, rien à moins de 150 px des bords. `sousTitres` accepte { XS, YS, LS }, `passageStalak` accepte TX, TY, kT.
- Extrait Stalak : images 324 à 381 de sa vidéo (10,8 à 12,7 s), soit une coupe normale, le clignotement, puis le plan dehors posé sur un demi-temps. Le clap est avancé d'un temps (90 au lieu de 91) dans film-blow-up.js et son-blow-up.py. Voix inchangée.
- Les versions 1 à 3 sont dans `ancienne-version/`, à ne pas poster.
