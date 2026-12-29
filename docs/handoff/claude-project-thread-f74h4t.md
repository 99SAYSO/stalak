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
