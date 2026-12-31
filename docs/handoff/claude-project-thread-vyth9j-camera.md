# Pertes entre les étapes : juste avant de filmer (31/12/2026)

Statut : **EN LIGNE le 31/12 vers 14 h 45**, sur son oui de 14 h 36 (« Mettre en ligne maintenant »). Retour en arrière : `main` `ab4edd4` (`v17`). Branche `claude/project-thread-vyth9j`, partie de `main` `ab4edd4` (`v17`). `VERSION` `v18` (« v2.9 »), pas de migration. Une autre branche publiée avant : fusionner, refabriquer, prendre le numéro suivant.
Test : https://claude-project-thread-vyth9j.stalak-site.pages.dev/fr/

Suite de sa demande du 31/12, 0 h 04 (les pertes entre les 3 premières étapes, « c'est primordial »). La page du son : `claude-project-thread-vyth9j.md`.

## Constat
- D1, iPhone, `v11` à `v17` : 124 visites avec le son et la caméra ouverte ; 41 partent sans toucher « Filmer » ni importer. Des 83 autres, 79 ont une prise. 33 des 86 visites avec une prise viennent de vidéos importées.
- Clarity : 13 enregistrements de personnes parties à cet endroit, comparés à environ 18 de personnes qui ont filmé. Associés aux visites de D1 par l'heure et le pays, donc pas certains un par un.
  - « 60 s » touché : 6 des 13 qui partent, 2 des 18 qui filment. À 60 s, l'app demandait 3 prises, plus de 3 minutes de rap.
  - « J'ai déjà filmé » ouvert puis refermé sans vidéo : 4 des 13, l'un d'eux trois fois. Rien ne disait quoi prendre.
  - « Compte » touché sur la caméra, puis la page de connexion ou « ouvre Stalak dans ton navigateur » : 2 des 13 (bouton en ligne depuis la `v15`).
- PIÈGE Clarity : « Your turn. » et la flèche restent affichés sur la caméra dans les relectures. C'est un défaut de la relecture (attribut `data-p` retiré, non enregistré), pas de l'app.

## Ce qui change
1. 60 s : 2 prises au lieu de 3 (`need()`), textes, traits du haut et cases compris. 15 et 30 s : inchangé.
2. Galerie refermée sans vidéo : une phrase dit quoi prendre, ou de toucher « Filmer ».
3. « Compte » n'est plus sur la caméra tant qu'on n'a pas de snippet (`.has`). Il reste sur l'accueil. Revient en partie sur la `v15`, à lui dire.
4. Compteurs `take_gallery`, `take_pick_none`, `len_30`, `len_60`.

## Essayé
Serveur 186 sur 186. iPhone simulé, 320 à 390 px, français et anglais, dont un tournage entier à 60 s jusqu'au montage. **Pas essayé** : un vrai iPhone.

## Juger après
`step_take1` / `take_cam_open` sur iPhone, repère 79 sur 124 (64 %). Attendre au moins 100 caméras ouvertes. `step_take3` baisse à 60 s, c'est normal.
