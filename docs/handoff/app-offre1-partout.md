# Compte rendu : l'offre à 1 € partout où on propose Pro (`app/offre1-partout`)

Statut : EN COURS (sur la maquette, en attente du « ok » du propriétaire)

Demande : `docs/handoff/chef-offre1-partout.md` (décision du propriétaire du 14/12). Branche partie de `chef/offre1-partout` (`d163aa4`).

Maquette : https://app-offre1-partout.stalak-site.pages.dev

Rien ne part sur stalak.app avant le « ok » du propriétaire sur la maquette.

## Ce qui est fait

1. **Écran 8 « Export your snippet »** (`src/sprint.js` `askFill`) : pour qui a droit à l'offre (`offer1Right()`), la carte Pro devient l'offre.
   - En haut à droite : « 1 € ».
   - Les mêmes coches qu'avant.
   - Bouton jaune « Retire le filigrane pour 1 € ».
   - Dessous, en clair : « 1 € aujourd'hui, puis 7,99 $/mois dans 7 jours. Annulable à tout moment. », avec les montants de Paddle (`of1Prices`).
   - Le bouton paie l'offre directement (`offer1Go`) ; non connecté, la connexion d'abord.
   - Carte Pro habituelle, sans changement, dans ces cas : sans droit, Paddle qui n'a pas (encore) donné les montants, ou code partenaire utilisé (il reste prioritaire). Les montants sont demandés à l'ouverture de l'écran, qui se met à jour dès qu'ils arrivent.
   - La carte gratuite et « Exporter gratuitement » ne bougent pas.
2. **Fin d'export** : `of1Turn` est vrai dès le 1er export, puis à **chaque** export avec filigrane. La règle du 25/11 (1er, puis tous les 10) est remplacée. Toujours une seule fois par personne côté serveur, jamais pour un abonné.
3. **Fenêtre Pro** (`ppEligible` / `ppOpen`) :
   - Elle s'ouvre dès la **1re** vidéo enregistrée (`PP_SAVES` passe de 2 à 1).
   - Restent : au plus une fois par 24 h, plus jamais après 3 « Plus tard ».
   - Avec le droit et les montants, sur téléphone **et** sur ordinateur : prix du jour « 1 € », la ligne des deux montants, bouton « Retire le filigrane pour 1 € » qui paie l'offre.
   - Sur téléphone, Creator Plus n'est plus en avant : il devient un lien discret en bas, « Des packs de 10 vidéos — Creator Plus », qui ouvre les formules Creator Plus.
   - Sans droit, sans montants ou avec un code partenaire : la fenêtre habituelle (téléphone : Creator Plus en avant ; ordinateur : Pro à l'année).

Aucune limite au gratuit : exports illimités et bouton gratuit inchangés.

## Compteurs

`of1_shown_ask`, `of1_shown_done` (une fois par vidéo), `of1_shown_pop`, `of1_go_ask`, `of1_go_done`, `of1_go_pop` (`functions/_lib/metrics.js`). Les compteurs existants ne changent pas (`export_ask_pro`, `plans_open` avec `why: offer1`, `pro_offer`).

## Fichiers

- `src/app.js` : `of1Turn`, `of1Fetch`, `of1Here`, `of1Fine`, `of1Ev`, `offer1Ui`, `ppEligible`, `proOfferUi`, `ppOpen`, boutons de la fenêtre, pont `pw` (`of1Here`, `of1Fetch`, `of1Fine`, `of1Ev`, `of1Go`), textes `of1.fine`, `of1.cp`.
- `src/sprint.js` : écran 8 (`askFill`), texte `o1Go`.
- `src/theme.css` : lien Creator Plus de la fenêtre.
- `functions/_lib/metrics.js` : les 6 compteurs.
- `tests/ui/offre1_partout_ui.py` : nouveau test.

## Tests

- offre1_partout 52/52. Il couvre :
  - écran 8 avec droit, sans droit, avec un code partenaire, Paddle muet ;
  - fin d'export aux exports 0, 1, 2, 3, 10 et 11 ;
  - fenêtre dès la 1re vidéo enregistrée, sur téléphone et sur ordinateur, en français et en anglais, avec et sans droit ;
  - un vrai export sur téléphone (fin d'export avec l'offre, puis fenêtre sur la vraie vidéo).
- Serveur 174/174, sprint_conversion 431/431, fin_essai 53/53, switch_mensuel 60/60, essai_pro 205/205, vente 63/63, parcours_guide.
- fenetre_pro 76/76, adapté à la nouvelle règle : la fenêtre s'ouvre dès la 1re vidéo enregistrée.
- audit611 69/73 : les 4 « déroulé complet » échouent de la même façon sur la branche du Chef (sans rapport).

## Captures (téléphone)

L'écran 8, la fin d'export et la fenêtre Pro, côte à côte, ont été envoyées au propriétaire dans la conversation App du 14/12 (`trois-endroits-telephone.png`).
