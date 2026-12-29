# Reel « Do NOT drop your song before you do these three things » (29/12/2026)

Branche `claude/project-thread-f74h4t`, partie de `claude/project-thread-0e4074`. Rien ne touche au site ni à l'app : ne pas publier.

- Script et images validés par le propriétaire le 29/12 à 9 h 46. Voix générée une seule fois : `/mnt/project-files/reel-ne-poste-pas/voix/`.
- Film : `promo/questions-rap/film-v.js`, `son-v.py`, `temps-v.json`, `scripts_ne_sors_pas.py`. 1160 images, 87 temps à 135 BPM (38,7 s).
- Règles du 29/12 à 9 h 55, à garder pour tous les reels :
  - le rappeur est créé en 3D : `tools/mascotte3d/rappeurs.js` (`rappeur(o)` : corps commun ; `kodakBlack()`, `travisScott()`), essais avec `casting-rappeurs.js` ;
  - contour des écritures fin : `TRAIT_MOTS` dans `objets.js`, `relief()` et `texte()` dans `outils-film.js`. Vaut pour tous les films recalculés depuis cette branche.
- Règle du 29/12 à 10 h 04 : la vidéo finit par « Comment SNIPPET and I'll send you the link », voix et écran (plan 14). La légende commence par « Comment SNIPPET and I'll send you the link in DM ».
- Kodak et Travis ne sont jamais à l'écran pendant l'étape Stalak.

Refaire le son : `python3 son-v.py <voix-cta.mp3> <emotions-che-type-beat.mp3> /tmp/son-v`.
Refaire les images : `verifs/rendre.sh v /tmp/film/v 1160` (7 à 8 min). Puis `export.sh /tmp/film/v /tmp/son-v/son-final.wav sortie.mp4`.

Version 2 (29/12, 10 h 45) :
- l'exemple Stalak est sa vidéo `/mnt/project-files/exemples-stalak/stalak-v3-916.mp4`, à la place de fflex (`EX`, `PRISES`, `passageStalak` dans `troupe.js` ; images à ressortir avec la commande en tête de `rendu-film.mjs`). La coupe après l'effet qui clignote (image 196) tombe sur le temps `clac + neufs[0]` ;
- la phrase SNIPPET vient d'une autre prise, dite dans la continuité de « Number TWO in the country », descendue de 0,7 demi-ton et réglée au même volume. Ressemblance avec la voix du film mesurée avec `/mnt/project-files/videos-explicatives/voix/fin-snippet/identite-voix.py`.

Version 3 (29/12, 11 h 40), sa remarque : « trop d'effets sur l'extrait, choisis un moment plus chill ».
- L'extrait montré va de l'image 396 à la fin de sa vidéo (13,2 à 15 s) : visage visible, une seule coupe (image 436), sur le temps `clac + 3`. Plus de cœurs ni de battement du téléphone.

Version 4 (29/12, midi), zones du reel qu'il a envoyé (« Tiens pour le spacing des vidéos ») : titres 225 à 480, yeux vers 655, sous-titres à 1050, pancarte à 1405, textes entre X 150 et 930, rien d'important sous 1600.
- `film-v.js` : dernier argument de `plan(…)` = de combien l'image monte ; `YT(t)` = hauteur des titres, plus bas quand l'étiquette STEP est là. `sousTitres(…, { X, Y, larg })`, `bandeau(…, Y)`, `troisPrises(…, true)` et `montage(…, { z: true })` : sans eux, les anciens films ne changent pas.

Version 5 (29/12, 12 h 20), sa précision : « pas blindé d'effets, mais il y en a quand même ». Extrait montré : images 331 à 385 de sa vidéo (11 à 12,8 s), une coupe normale, le clignotement, puis la coupe pile sur le temps fort (24,00 s).
