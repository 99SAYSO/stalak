# Sa vidéo avec / sans filigrane avant l'export (27/12/2026), et conseils de Leo Grindarss (26/12)

Statut : EN COURS, changement visible en attente de l'ok du propriétaire sur la maquette. Ne pas fusionner avant.

Maquette : https://claude-project-thread-gnzb1m.stalak-site.pages.dev (FR : /fr/)

## Résumé
L'écran « Exporte ton snippet » (avant chaque export gratuit) montre une image du montage de la personne, en entier, avec une barre qui passe toute seule de « Avec » à « Sans » filigrane, comme sur l'écran de fin (demande du 27/12, « oui »). Vidéo verticale : à gauche, le titre et la carte Gratuit à côté, Pro dessous. Autres formats : en haut, titre à côté. Aucune image possible : l'écran d'avant. Prix, offre à 1 €, textes, bouton gratuit et compteurs existants inchangés.

## Fichiers
- `src/app.js` : `askShots()` (une image demandée aux prises, le filigrane dessiné sur sa copie, 540 px), `SPRINT.shots` et `SPRINT.shape` ; `exportOne` attend la fin de cette image avant de commencer.
- `src/sprint.js` : `askVideo()`, mise en page `.sc-vt` / `.sc-vw`, textes « Avec » / « Sans » ; les textes des boutons s'équilibrent sur deux lignes.
- `functions/_lib/metrics.js` : nom `export_ask_video` accepté (l'écran a montré la vidéo). Pas de migration.
- `tests/ui/ecran_avant_export_ui.py` (nouveau) ; `public/` reconstruit.
- Documents du 26/12 : `docs/marketing/PRINCIPES_VENTE.md` (lot 4). Les autres points sont des propositions : ne rien coder avant son choix.

## Tests (Chromium)
- `ecran_avant_export_ui` 83/83 : FR et EN, 7 tailles de téléphone de 360 à 430 px, iPhone 13, iPhone SE (320 px), ordinateur 1280 px, 4 formats, mouvement réduit, image impossible, export réel lancé avant que l'image soit prête.
- `sprint_conversion_ui` lots 1 et 3 : 201/201 (lots 2 et 4 non relancés) ; `offre1_partout_ui` 45/45, `export_retrouve_ui` 50/50, `apercu_pret_ui` 84/84, `fin_essai_ui` 53/53, `mobile_3_corrections_ui` 17/17 ; serveur 176/176.
- Pas testé : vrai iPhone ou Android, vrai paiement. Sur un très petit écran (320 × 568), le bouton jaune demande encore de défiler un peu.

## Reste
L'ok du propriétaire. Ensuite, comparer `export_ask_pro` / `export_ask` avant et après (15 sur 242 du 12 au 25/12).
