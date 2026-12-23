# Fin d'export sur téléphone : bouton gratuit réparé et offre à 1 € refaite (23/12/2026)

Statut : PRÊT. Validé par le propriétaire le 23/12 à 15 h 18 (« Oui, c'est bien comme ça »). Fusionner CE commit : la suite de la branche (export retrouvé après un rechargement) n'est pas encore validée.
Maquette : https://claude-project-thread-0ukpip.stalak-site.pages.dev/fr/ (EN : sans `/fr/`)
Migration : aucune.

## Demande (23/12, capture iPhone)
« Enregistrer gratuitement (avec filigrane) » est mal écrit ; l'offre « Retire le filigrane pour 1 € » en bleu est fade, ne donne pas envie.

## Fait
- **Bug** (présent aussi sur stalak.app) : le texte du bouton portait la classe `.m4-sw`, reprise le 10/12 par le bouton Mensuel / Annuel du paywall ; son cadre s'affichait autour du texte. Classe à lui : `.m4-svw`. Texte sur deux lignes : « Enregistrer gratuitement » / « avec le filigrane ».
- **Offre** : haut de la carte en bleu nuit ; titre « Poste-la sans filigrane » ; sa vidéo ENTIÈRE dans la carte (retour du propriétaire, 23/12 14 h 41 : pas seulement l'endroit du logo), avec une barre qui passe toute seule et compare Avec / Sans ; un appui lance la vidéo, la comparaison revient à la fin ; « 7 jours de Pro compris », 2 avantages ; bouton jaune « Retirer pour 1 € » (visible sans défiler sur iPhone 13) ; conditions inchangées, mot pour mot. Le bouton gratuit reste un vrai bouton, juste dessous.
- Images avec / sans logo : celles que `cmpShots` faisait déjà, en 720 px de large au lieu de 360. C'est une image fixe de la vidéo, pas la vidéo qui joue. Images pas prêtes : on voit la vidéo normale.
- Halo doré de la vidéo : n'est plus coupé en rectangle. Une seule vidéo à l'écran avec l'offre (40 % de la hauteur). Carte du badge gagné : même écart que les autres cartes.
- Pas touché : ordinateur, fin d'export sans offre, abonnés, paiement, compteurs.

## Fichiers
`src/mobile4.js`, `src/app.js` (une ligne, `cmpShots`), `public/` reconstruit, `tests/ui/fin_export_belle_ui.py`, `tests/ui/refonte_mobile4_ui.py` (attentes mises à jour : offre à chaque export depuis le 14/12, exemple lancé sans son bouton d'accueil).

## Tests
`fin_export_belle_ui` 55/55, `refonte_mobile4_ui` 77/77 (iPhone 13 et 12 FR, iPhone SE EN, « réduire les animations »). `build.py` OK. Pas testé sur un vrai iPhone ni avec un vrai paiement.
Le test compte maintenant la carte du badge gagné (tirage au hasard), qui le faisait échouer une fois sur trois.

## À la fusion
`build_site.py` efface `X-Robots-Tag: noindex` de `/emoji/*` dans `public/_headers` : le garder. `public/` est aussi modifié par `claude/project-thread-vver9d` : reconstruire après fusion.
