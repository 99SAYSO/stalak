# Trois reels « méthode » : Lil Baby, Juice WRLD, Lil Uzi Vert (29/12/2026)

Scripts validés par le propriétaire (« nickel »). Aucun changement sur le site : seulement la fabrique de vidéos.

- `promo/questions-rap/serie-pancarte.js` : base commune (pancarte suspendue en 3D, téléphone, démo Stalak, fin SNIPPET). `faitRap(nom)` permet deux rappeurs dans un même film.
- `film-lil-baby.js`, `film-juice.js`, `film-uzi.js` : les scènes. `son-*.py` : le mixage. `temps-*.json` : le minutage de la voix.
- `tools/mascotte3d/rappeurs-cites.js` : personnages `lil-baby`, `juice-wrld`, `lil-uzi-vert`, réutilisables.
- Vidéos, couvertures et légendes : `/mnt/project-files/reel-lil-baby/video/`, `reel-juice-wrld/video/`, `reel-lil-uzi-vert/video/`. Les voix (une seule prise) y sont aussi : ne pas les refaire.

Refaire un film : `son-X.py`, puis `verifs/rendre.sh X <images> <nombre>`, `verifs/feuilles.py`, `verifs/sauts.py`, `export.sh`, et `controle-reel.py` doit dire « PRÊTE ».
Il poste lui-même sur Instagram. Rien à mettre en ligne.
