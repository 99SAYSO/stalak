Statut : PRÊT

# La glace de la carte « New edit » sort des coins (App & montage, 4/12 6 h)

Bug signalé par le propriétaire (capture iPhone du 4/12, 5 h) : sur l'accueil connecté, la bande de glace en haut de la carte « Nouveau montage » dépassait des coins arrondis, à gauche et à droite. Branche `app/glace-carte`, partie de main `bc891874`. Pas de migration. Capture avant / après : `docs/audit/maquettes/glace-carte-2026-12-04/avant-apres.png`.

## Cause
`html.gd.msigned .mh-new::before` (`GUIDE_CSS`, `src/app.js`) faisait toute la largeur sans arrondi et comptait sur `overflow:hidden` de la carte pour être coupé. Il portait un `filter:drop-shadow` : sur iPhone, un enfant avec un filtre n'est pas coupé par `overflow:hidden` + `border-radius`. (Les moteurs de test ici, Chrome et Safari de bureau, le coupent bien : le défaut ne se voit que sur un vrai iPhone.)

## Correction
- La glace a maintenant son propre arrondi, celui de l'intérieur de la carte (28 − 3,5 = 24,5 px en haut à gauche et à droite) : elle ne dépend plus de la carte pour être coupée.
- Plus de filtre : son ombre dure est dessinée (une deuxième rangée de festons noirs décalée de 3,5 px).
- Les festons sont entiers (répétition « round ») : plus de demi-feston coupé au bord droit.

## Autres cartes avec une bande de glace (vérifiées)
`.card::before` (cartes de l'éditeur), `.pr-plan::before`, `.pr-compare::before`, `.pr-faq::before` (formules) : leur bande est en retrait des coins (22 px, 16 px sur téléphone, pour un arrondi intérieur de 23 px et 19 px), sans filtre : elle ne peut pas sortir de la carte. `.btn.primary::before` : les glaçons pendent sous le bouton, en retrait de 16 px, c'est voulu. Rien à corriger.

## Tests
`tests/ui/parcours_guide_ui.py` : 71/71. Nouveau contrôle n° 13, iPhone 12, anglais et français, moteur de Chrome et moteur de Safari : « aucun pixel de glace hors de la carte » (deux images du haut de la carte, avec et sans la glace ; tout pixel qui change hors du rectangle arrondi compte) + la glace a l'arrondi intérieur de la carte et aucun filtre. Vérifié que le contrôle voit bien le défaut quand on le reproduit exprès (764 pixels dehors).

## À confirmer sur un vrai iPhone
Le défaut ne se reproduit pas dans mes moteurs de test : merci de vérifier sur l'iPhone du propriétaire après la mise en ligne.
