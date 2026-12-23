# Fin d'export sur téléphone : bouton gratuit réparé et offre à 1 € refaite (23/12/2026)

Statut : EN ATTENTE du « ok » du propriétaire sur la maquette (ne pas fusionner avant)
Maquette : https://claude-project-thread-0ukpip.stalak-site.pages.dev/fr/ (EN : sans `/fr/`)
Migration : aucune.

## Demande (23/12, capture iPhone)
« Enregistrer gratuitement (avec filigrane) » est mal écrit ; l'offre « Retire le filigrane pour 1 € » en bleu est fade, ne donne pas envie.

## Fait
- **Bug** (présent aussi sur stalak.app) : le texte du bouton portait la classe `.m4-sw`, reprise le 10/12 par le bouton Mensuel / Annuel du paywall ; son cadre s'affichait autour du texte. Classe à lui : `.m4-svw`. Texte sur deux lignes : « Enregistrer gratuitement » / « avec le filigrane ».
- **Offre** : haut de la carte en bleu nuit ; titre « Poste-la sans filigrane » ; image de SA vidéo cadrée sur le logo, avec un trait qui passe et l'efface (Avec / Sans) ; « 7 jours de Pro compris », 2 avantages ; bouton jaune « Retirer pour 1 € » (visible sans défiler sur iPhone 13) ; conditions inchangées, mot pour mot. Le bouton gratuit reste un vrai bouton, juste dessous.
- Images avec / sans logo : celles que `cmpShots` faisait déjà, en 720 px de large au lieu de 360. Le logo est trouvé là où les deux images diffèrent. Pas d'image après 8 s : l'offre s'affiche sans elle.
- Halo doré de la vidéo : n'est plus coupé en rectangle. Vidéo un peu plus petite quand l'offre est là (32 % de la hauteur).
- Pas touché : ordinateur, fin d'export sans offre, abonnés, paiement, compteurs.

## Fichiers
`src/mobile4.js`, `src/app.js` (une ligne, `cmpShots`), `public/` reconstruit, `tests/ui/fin_export_belle_ui.py`, `tests/ui/refonte_mobile4_ui.py` (attentes mises à jour : offre à chaque export depuis le 14/12, exemple lancé sans son bouton d'accueil).

## Tests
`fin_export_belle_ui` 55/55, `refonte_mobile4_ui` 77/77 (iPhone 13 et 12 FR, iPhone SE EN, « réduire les animations »). `build.py` OK. Pas testé sur un vrai iPhone ni avec un vrai paiement.
À surveiller : dans `fin_export_belle_ui`, un grand vide de 474 px entre deux blocs apparaît parfois ; vu aussi sur l'ancienne version, cause non cherchée.

## À la fusion
`build_site.py` efface `X-Robots-Tag: noindex` de `/emoji/*` dans `public/_headers` : le garder. `public/` est aussi modifié par `claude/project-thread-vver9d` : reconstruire après fusion.
