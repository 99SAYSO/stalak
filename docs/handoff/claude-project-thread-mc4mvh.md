# Un bouton « Compte » bien visible (31/12/2026, 0 h 03 à Paris)

Statut : **PAS EN LIGNE, attend son oui.** Branche `claude/project-thread-mc4mvh`, partie de `main` `000a104a` (`v13`). `v14` (« v2.5 »). Pas de migration.
Test : https://claude-project-thread-mc4mvh.stalak-site.pages.dev/fr/

Sa demande : « je trouve que y'a pas de bouton clair et net pour voir son compte, genre faut cliquer sur le logo stalak mais les gens savent pas ».

## Ce qui change
- Bouton blanc « Compte » (« Account ») avec un bonhomme, en haut à droite de l'accueil et de la caméra avant de filmer. Le même que celui de « Mes snippets ». Il ouvre « Mon compte » en un appui (avant : logo, puis « Compte »). La flèche et le geste « retour » ramènent là d'où l'on vient (`S.accD`).
- Caché pendant une prise, devant la cassette, au montage et quand un panneau est ouvert.
- Le logo ouvre toujours « Mes snippets ». Quand la personne a des snippets, ou sur un écran de 345 px et moins, il passe à gauche sur l'accueil pour laisser la place.
- Le petit bouton « Français » (téléphone français sur la page anglaise) passe de droite à gauche ; retiré s'il n'y a plus la place (la langue est dans « Mon compte »).
- Un appui avant la fin du chargement est gardé (`V2.tapAcc`, `entree.js`).

## Pour publier, après son oui
Si `main` a bougé : fusionner, refabriquer (`python3 build_site.py --domain stalak.app --email contact@stalak.app`, puis `python3 build.py`). La branche des effets (`f0o8r9`) touche aussi `src/v2/app.js` : la deuxième publiée prend `v15`. Mettre la date du jour (UTC) dans `releases.js`.
