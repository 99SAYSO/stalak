# Reel « Don't delete BandLab » (31/12/2026)

- Demande du propriétaire : refaire le hook de instagram.com/reel/Dhjv01ys0Me (@trakrec, 21,7 s) avec Stalak : même débit, durée, plans et minutage.
- Code : `promo/hook-bandlab/film.js` (10 plans en three.js, minutage dans `C` et `TITRES`), `rendu.mjs` (images).
- Refaire les images : `npm i` dans le dossier, extraire sa vidéo stalak-v3-916.mp4 dans `/tmp/ex` (`fps=30,scale=540:-1`, `%04d.jpg`), puis `NODE_PATH=/opt/node-tools/node_modules node rendu.mjs /tmp/img --de 0 --a 651`. Environ 6 min avec 4 processus et `--liste`.
- Passages de sa vidéo à ne pas utiliser ici : images 319 à 460 (gestes ambigus vus en petit).
- Polices Archivo (licence OFL). Logo BandLab : simple-icons.
- Voix et son : à faire après son accord sur le script.
