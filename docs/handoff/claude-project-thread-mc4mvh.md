# Un bouton « Compte » bien visible (31/12/2026, 0 h 03 à Paris)

Statut : **EN LIGNE le 31/12 vers 1 h 15**, son oui sur la carte à 1 h 04. Branche `claude/project-thread-mc4mvh`, fusionnée avec `main` `2f8df634` (`v14`, la page du son). `v15` (« v2.6 »). Pas de migration.
Test : https://claude-project-thread-mc4mvh.stalak-site.pages.dev/fr/

Sa demande : « je trouve que y'a pas de bouton clair et net pour voir son compte, genre faut cliquer sur le logo stalak mais les gens savent pas ».

## Ce qui change
- Bouton blanc « Compte » (« Account ») avec un bonhomme, en haut à droite de l'accueil et de la caméra avant de filmer. Le même que celui de « Mes snippets ». Il ouvre « Mon compte » en un appui (avant : logo, puis « Compte »). La flèche et le geste « retour » ramènent là d'où l'on vient (`S.accD`).
- Caché pendant une prise, devant la cassette, au montage et quand un panneau est ouvert.
- Le logo ouvre toujours « Mes snippets ». Quand la personne a des snippets, ou sur un écran de 345 px et moins, il passe à gauche sur l'accueil pour laisser la place.
- Le petit bouton « Français » (téléphone français sur la page anglaise) passe de droite à gauche ; retiré s'il n'y a plus la place (la langue est dans « Mon compte »).
- Un appui avant la fin du chargement est gardé (`V2.tapAcc`, `entree.js`).

## Ensuite
Retour en arrière : `main` `2f8df634` (`v14`). La branche des effets (`f0o8r9`) touche aussi `src/v2/app.js` : elle fusionne et prend `v16`.
