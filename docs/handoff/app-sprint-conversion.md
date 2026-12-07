# Compte rendu : Sprint conversion (`app/sprint-conversion`)

Statut : EN COURS (lot 1 sur 4 livré le 7/12/2026)

Demande : `docs/handoff/chef-sprint-conversion.md` (branche `chef/sprint-conversion`). Faite par la conversation « Marketing & croissance », à la demande du propriétaire.

Maquette : https://app-sprint-conversion.stalak-site.pages.dev

Rien ne part sur stalak.app avant le « ok » du propriétaire sur la maquette.

## Lot 1 : offres et paiement (écrans 8, 12, 13) — fait

- **Écran 8, « Export your snippet »** (nouveau, `src/sprint.js`) : avant chaque export gratuit. Carte Free (0 $, « Unlimited exports », « With Stalak watermark », vrai bouton « Export for free ») et carte Pro (« MOST POPULAR », prix du mois, « No watermark », « Higher quality », « Start my free week → », la phrase de l'essai et la ligne légale de Juridique avec la date). Lien « See all plans » vers l'écran Offres. Téléphone : plein écran ; ordinateur : colonne au centre du même ciel.
- **Écran 13, « How your free week works »** (nouveau) : avant la connexion et Paddle, dès qu'une offre avec essai est choisie (depuis l'écran 8, l'écran Offres, la feuille « All plans », la page des formules sur ordinateur). 5 lignes, date et montant calculés à partir de l'offre choisie (`trialFor`, `plAmounts`). « Continue to payment » ouvre le paiement ; « Back to my video » ne paie rien et revient à l'écran d'avant. Sans essai (compte qui l'a déjà eu, code partenaire) : pas d'écran 13, paiement direct, et l'écran 8 dit « Get Pro ».
- **Écran 12, Offres** (`src/mobile4.js`) : le haut ne change pas. Sous le bouton : récapitulatif « Today $0.00 / <date>, then every year $49.99 » (suit l'offre cochée) et lien « Keep the free version ». Le récapitulatif est sous le bouton, pas au-dessus : au-dessus, le bouton sortait de l'écran sur iPhone.
- Paddle fermé sans payer : on retrouve l'écran 8 et son montage. Formule payée pendant que l'écran 8 est ouvert : il se ferme, l'export suivant est sans filigrane.
- Compteurs ajoutés (serveur : `functions/_lib/metrics.js`, liste `EVENTS`) : `export_ask`, `export_ask_free`, `export_ask_pro`, `recap_open`, `recap_continue`, `recap_back` ; déjà acceptés pour les lots suivants : `sync_done`, `preview_auto`, `export_light_offer`, `export_light_ok`.

## Fichiers

- `src/sprint.js` (nouveau), `src/app.js` (3 blocs marqués « Sprint conversion » : `exportOne`, `plBuy`, l'objet `StalakSprint` après `mobInit()`), `src/mobile4.js` (récapitulatif et lien du paywall), `build_site.py` (le fichier `/assets/sprint.<hash>.js`), `functions/_lib/metrics.js` (noms des compteurs).
- `site_src/img/mascot-pouce.webp`, `mascot-pointe.webp` (poses officielles, pour les lots suivants).
- `tests/ui/sprint_conversion_ui.py` (nouveau).
- Pas de migration.

## Tests

- `python3 tests/ui/sprint_conversion_ui.py $PWD/public` : 163/163 (iPhone 12, iPhone SE, ordinateur 1280 px ; EN et FR ; un vrai export gratuit de bout en bout).
- `node tests/backend/run.mjs` : 171/171. `build.py` passe (la version claude.ai n'a pas ces écrans : rien n'y change).
- Sous test automatique, `src/sprint.js` reste éteint sauf si le test le demande (`window.__stalakSCon`), comme les autres fichiers téléphone.

## À décider par le propriétaire

1. **« Higher quality »** : aujourd'hui un export Pro a la même qualité qu'un export gratuit (même débit). La ligne est affichée comme décidé, mais elle n'est pas encore vraie. Soit App rend l'export Pro meilleur (lot 3, avec l'export), soit on retire la ligne avant la mise en ligne.
2. Sous le bouton Pro de l'écran 8, deux phrases se suivent (celle de la maquette et celle de Juridique). Elles disent presque la même chose ; Juridique peut dire si une seule suffit.
3. La fenêtre « avec / sans logo » qui s'ouvrait après certains exports et l'offre à 1 € ne sont pas touchées dans ce lot ; à trancher au lot 4 (écran « Your video is ready »).

## Reste à faire

Lot 2 (écrans 4 à 7), lot 3 (écrans 9 et 10), lot 4 (écrans 1 à 3 et 11, barre du bas sans Stats, fin du test A/B), suivi par projet.
