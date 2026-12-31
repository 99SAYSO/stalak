# Reel « before / after » des effets (31/12/2026)
Demande : annoncer les effets, une prise sans coupe en haut (BEFORE), puis la version montée avec effets en bas (AFTER).
- Vidéo : /mnt/project-files/reel-effets-before-after/ (13,8 s, « PRÊTE »). Rien ne change sur le site.
- Prises : `site_src/demo/example/` (« neva die », 576 x 1024, agrandies). Haut : take2, son de 6,115 à 10,7 s. Bas : les 3 prises, même passage, puis la suite, coupes sur le beat (157 BPM).
- Effets rendus par le vrai code de l'appli (`Sortie.film`) : Nuit, Ralenti, Depth map (rien d'écrit dessus), Clones, Éclats, Billets.
- Refaire (chemins /tmp/w) : recadrer les prises en 1080 x 886 (crop 576x472, y = 80, 100, 24) en c1, c2, c3.mp4 ; images de la prise du haut dans b/ ; `node srv.js`, `node apres.js 1`, `python3 son.py`, `python3 monte.py`. Dans apres.js : `Styles.force` et `Ralenti.force`, sinon pas de ralenti sans carte graphique.

## Reel « edit battle » (31/12, remplace le before / after)
Prises neutres : `/mnt/project-files/exemples-stalak/prises-voiture/` (prise-1 parking, prise-2 voiture, calées entre elles, 165 BPM, premier temps à 1,25 s). Résultat : `/mnt/project-files/reel-edit-battle/`.
1. Convertir les prises en H.264 (`/tmp/w/k1.mp4`, `k2.mp4`), lancer `node srv.js`.
2. `node edit.js 1 0/3` (puis 1/3 et 2/3 en même temps) : le snippet avec le moteur de l'appli. Effets et coupes en haut du fichier, en temps.
3. `/tmp/w/fond.jpg` : dernière image du snippet, floutée. `node dm.js 1 84`, `2 66`, `3 87` : DM, retour au DM, fin (dessin dans `dm.html`).
4. `python3 son-edit.py`, puis `bash assemble.sh`.
