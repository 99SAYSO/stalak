# Fin d'export sur téléphone : bouton gratuit réparé et offre à 1 € refaite (23/12/2026)

Statut : écran de fin d'export EN LIGNE le 23/12 (39b0f69, accord du propriétaire). Suite ci-dessous (export retrouvé) : EN LIGNE le 23/12 aussi (c58c9b5, choix « B » du propriétaire, 16 h 04).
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

## Suite du 23/12 : l'export retrouvé après un rechargement (EN LIGNE)
Demande (23/12, 15 h 18) : « Faut que même s'ils rafraîchissent la page, ils sont encore sur la page d'export avec sa vidéo prête à être exportée. » Le défaut touchait tout le monde : le montage et la dernière vidéo étaient gardés dans le navigateur, mais rien ne rouvrait la page.
- `src/app.js` (`endBack`, `endOn`, `endOff`, `endMark`) : la page de fin d'export, ou la question « Exporte ton snippet » juste avant, revient seule quand la page est rechargée ou le lien rouvert, avec la vidéo et le montage derrière (offre à 1 €, comparaison, « Modifier la vidéo »). Écran d'attente « Ta vidéo revient… ».
- Oubliée dès qu'on quitte cet écran (« Modifier », accueil), après 6 h, ou une fois la vidéo enregistrée si l'onglet a été fermé. Un pack ou l'exemple ne revient pas. Un export coupé en plein calcul garde son chemin à lui (« Reprendre mon montage »).
- Vidéo gardée sur l'appareil seulement, quelle que soit sa taille (avant : 80 Mo au plus) ; copie en octets si l'iPhone refuse le fichier. Montage illisible : la vidéo seule, à enregistrer.
- Export et offre pas comptés deux fois. La décision du 30/10 (un rechargement pendant le MONTAGE ne rouvre rien tout seul) n'est pas changée.
- Tests : `tests/ui/export_retrouve_ui.py` (nouveau) iPhone FR 17/17, iPhone EN 17/17, ordinateur 16/16 ; `fin_export_belle_ui` 55/55, `projet_local_ui` (iPhone FR) 19/19, `offre1_partout_ui` 52/52, `mobile_3_corrections_ui` 17/17. Pas testé sur un vrai iPhone.
