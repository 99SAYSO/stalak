Statut : EN COURS (version de test, à ne pas fusionner avant l'accord du propriétaire)
Branche : claude/project-thread-vver9d
Maquette : https://claude-project-thread-vver9d.stalak-site.pages.dev

Résumé : « un montage qui voit » (point 1 du tour du 22/12, « oui ça me plait » du propriétaire sur la vidéo avant / après). Snippet, coupes « Auto », 2 prises ou plus. Chaque prise est regardée 5 fois par seconde dans l'appareil (visage, bouche, netteté), sans couleur de peau, puis les prises et les coupes sont choisies sur les temps : même nombre de coupes, prises équilibrées, pas de coupe sur une bouche cachée quand c'est possible, visage clair à l'ouverture. Bloc `VOIT` de `src/app.js` ; moteur MediaPipe 1.5.0 (Apache 2.0) dans `site_src/vendor/voit-1/`, chargé seulement quand il sert.
- Actif seulement sur `*.pages.dev` (et `?voit` en local). Sur stalak.app : aucun bouton, aucun fichier chargé, montage inchangé. Un bouton « Test » compare AVANT / APRÈS.
- Si le moteur ne marche pas : montage habituel.
- Mode Clip, « Sur les mots », « Par mesure » et packs : inchangés.
- Corrigé au passage : la case « Meilleure prise auto » reprend au chargement le réglage gardé (la ligne était tombée dans un commentaire).

Chiffres (exemple « neva die », 60 graines, bouche cachée selon mes repères à l'œil) : Normal 27 → 19,5 %, Posé 27 → 21 %, Nerveux 27 → 21 %. Meilleur sur 54, 53 et 44 graines ; moins bien sur 5, 1 et 11.

Fichiers touchés : `src/app.js`, `site_src/vendor/voit-1/`, `public/`, `tools/essais/montage-qui-voit/`.
Migration SQL : aucune
Tests : serveur 174/174, refonte_mobile3_ui 95/95, prises_ui 24/24, apercu_prises_ui 17/17, qualite_export_ui 12/12, export vérifié avec le montage qui voit. `retours_26_11_ui` 0/3, pareil sur main (le test ne trouve plus le bouton de l'exemple). Safari iPhone non testé.
À savoir : `build_site.py` efface de `public/_headers` la règle noindex de `/emoji/*` (absente de `site_src/_headers`) ; remise à la main ici.
Reste au propriétaire : essayer sur son iPhone avec ses prises.
