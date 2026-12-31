# Reel « Don't delete BandLab » (31/12/2026)

- Demande du propriétaire : refaire le hook de instagram.com/reel/Dhjv01ys0Me (@trakrec, 21,7 s) avec Stalak : même débit, durée, plans, minutage et mouvements.
- **Script validé par lui le 31/12** : « Don't delete BandLab. Not yet. First, get your songs out. Every single one. Then bring them to Stalak. All of them. Because January 22nd, the studio goes behind a membership. Now film your takes. We sync them. We cut them. Snippets? Done. By January 21st. Okay, now you can delete it. » « Comment SNIPPET » écrit à la fin, pas dit.
- Même message : « notre logo ne bouge pas comme le sien, refais vraiment pareil sur les mouvements ». Fait : chaque objet suit une piste relevée image par image sur l'original (`promo/hook-bandlab/releve/LISEZ-MOI.md`). Contrôle du 31/12 au matin, contours de l'original posés sur les nôtres dans tous les plans : corrigés le logo et le téléphone du plan B, la croix (plans A et J), la sortie du téléphone et l'éventail (plan C), la barre lumineuse (plan G), les téléphones de côté (plan H). Son accord sur les images (version 3) est attendu.
- Code : `promo/hook-bandlab/film.js` (10 plans en three.js, minutage dans `C` et `TITRES`), `rendu.mjs` (images).
- Refaire les images : `npm i` dans le dossier, extraire sa vidéo stalak-v3-916.mp4 dans `/tmp/ex` (`fps=30,scale=540:-1`, `%04d.jpg`), puis `NODE_PATH=/opt/node-tools/node_modules node rendu.mjs /tmp/img --de 0 --a 651`. Environ 7 min avec 4 processus et `--liste` (`releve/suivi/plein.sh`).
- Export : ajouter `-vf scale=out_color_matrix=bt709:out_range=tv -colorspace bt709 -color_primaries bt709 -color_trc bt709`, sinon les couleurs changent sur téléphone.
- Écarts voulus avec l'original : titres un peu plus petits et lettres « DONE » un peu plus hautes, pour rester dans la zone lisible d'Instagram.
- Passages de sa vidéo à ne pas utiliser ici : images 319 à 460 (gestes ambigus vus en petit).
- Polices Archivo (licence OFL). Logo BandLab : simple-icons.
- Son : `voix.py` pose la prise entière sur le minutage de l'original, phrase par phrase ; `son.py` ajoute le beat « Emotions » (il entre sur « Not yet », se tait sur « By January 21st », retombe sur l'éclatement) et les bruitages. Prêts et essayés le 31/12, sans la voix.
- Reste à faire après son oui sur les images : voix D en une seule prise, puis `voix.py` et `son.py` ; couverture ChatGPT ; légende. Il poste lui-même.
