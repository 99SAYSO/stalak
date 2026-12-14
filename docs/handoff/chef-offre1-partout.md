# Demande pour App : l'offre à 1 € partout où on propose Pro (décision du propriétaire du 14/12)

Statut : À FAIRE. Branche à créer : `app/offre1-partout`, partie de `chef/offre1-partout`. Maquette obligatoire, rien sur stalak.app avant le « ok » du propriétaire.

## Pourquoi

Les chiffres du 8 au 13/12 :
- 122 exports gratuits ;
- l'écran « Export your snippet » (écran 8) vu 122 fois : 110 « Export for free », 1 seul Pro ;
- 43 ouvertures de la page des formules, 5 pages Paddle ouvertes, 3 paiements.

L'offre à 1 € est la plus facile à accepter, mais elle n'est montrée qu'au 1er export puis tous les 10 exports (`of1Turn`, règle du 25/11). La fenêtre Pro n'arrive qu'à la 2ᵉ vidéo enregistrée et met Creator Plus en avant sur téléphone.

Le propriétaire **ne veut aucune limite au gratuit** : le filigrane suffit. On ne touche donc ni aux exports illimités, ni au bouton « Export for free ».

## Les 3 changements décidés

**1. Écran 8, « Export your snippet » (`src/sprint.js`) : l'offre à 1 € à la place de « Get Pro 7,99 $/mois ».**
- La carte Pro devient l'offre à 1 € pour toute personne qui y a droit (`offer1Right()`).
- Texte : « Retire le filigrane pour 1 € », avec en clair les deux montants donnés par Paddle (`of1Prices` : « 1 € aujourd'hui, puis 7,99 $/mois dans 7 jours. Annulable à tout moment. »).
- Le bouton paie l'offre directement (`offer1Go`), comme sur l'écran de fin.
- Sans droit à l'offre (déjà eue, déjà abonné ou ancien essai), ou tant que Paddle n'a pas donné les montants : la carte Pro actuelle, sans changement. Jamais un montant deviné à côté d'un bouton de paiement.

**2. Fin d'export : l'offre à 1 € à chaque export avec filigrane.**
- `of1Turn` passe de « 1er, puis tous les 10 » à **chaque export**. Ça remplace la règle du 25/11.
- Le reste ne change pas : une seule fois par personne côté serveur (`offer1Eligible`), seulement sur un export avec filigrane, et jamais pour un abonné.

**3. La fenêtre Pro (`proOfferUi` / `ppEligible`) : dès la 1ʳᵉ vidéo enregistrée, avec l'offre à 1 €.**
- `PP_SAVES` passe de 2 à 1. On garde au plus une fois par 24 h et l'arrêt après 3 « Plus tard » : sinon ça devient du harcèlement, à signaler au propriétaire s'il veut changer ça aussi.
- Sur téléphone : **l'offre à 1 € (Pro) en avant**, à la place de Creator Plus. Creator Plus reste en lien discret en bas.
- Sans droit à l'offre : la fenêtre actuelle.

## À ne pas casser

- Le bouton gratuit de l'écran 8 et les exports illimités.
- Le code partenaire (−35 %) : là où il s'applique aujourd'hui, il reste prioritaire. Si les deux se croisent, demande au Chef.
- Les compteurs existants. **À ajouter** :
  - `of1_shown_<endroit>` (`ask` = écran 8, `done` = fin d'export, `pop` = fenêtre) ;
  - `of1_go_<endroit>` (bouton touché).

  Ils permettront de comparer les endroits.
- Les textes FR et EN, dans les deux langues du site.
- Notifications et tableau de bord : depuis le 14/12, l'offre à 1 € y porte déjà son propre nom (`functions/_lib/notify.js`). Rien à faire côté serveur.

## Tests

- Un test UI (`tests/ui/offre1_partout_ui.py`) avec ces cas :
  - écran 8 avec et sans droit à l'offre ;
  - fin d'export à 1, 2 et 3 exports ;
  - fenêtre à la 1ʳᵉ vidéo enregistrée, sur téléphone et sur ordinateur ;
  - Paddle muet (pas de montant, donc pas d'offre).
- Les tests existants : `sprint_conversion_ui`, `fin_essai_ui`, `switch_mensuel_ui`, serveur.

## À rendre

- Maquette `https://app-offre1-partout.stalak-site.pages.dev`, avec des captures des 3 endroits sur téléphone.
- `docs/handoff/app-offre1-partout.md` en « PRÊT », la ligne STATUS, et le résumé de 5 lignes pour le Chef.
