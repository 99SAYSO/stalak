# Compte rendu : bouton Mensuel / Annuel du paywall du téléphone (`app/switch-mensuel`)

Statut : PRÊT (maquette validée par le propriétaire le 10/12/2026 à 2 h 46, récap retiré compris ; à fusionner par le Chef avec `chef/fin-essai-ensemble`, aucune migration)

Demande : `docs/handoff/chef-switch-mensuel.md` (option C, choisie par le propriétaire le 10/12 à 2 h 04). Branche partie de `chef/fin-essai-ensemble` (`0f34f9d`, fin de l'essai déjà regroupée) pour que tout parte ensemble.

Maquette : https://app-switch-mensuel.stalak-site.pages.dev (sur téléphone : Compte → Stalak Pro, ou n'importe quel bouton Pro)

Rien ne part sur stalak.app avant le « ok » du propriétaire sur la maquette.

## Ce qui est fait (seulement le bouton, rien d'autre sur le paywall)

- Petite pilule centrée entre les points des avis et la carte Creator Plus : « Monthly | Yearly -48% » (FR : « Mensuel | Annuel −48 % »).
  - Contour encre 2,5 px, fond blanc translucide.
  - Côté choisi en blanc, texte encre.
  - Pourcentage en jaune `#ffd23f`, en bleu `#1f6fd6` quand « Annuel » est choisi.
  - Police du texte, 14 px, gras.
- Le pourcentage est calculé à partir des vrais prix de Pro : 49,99 $ contre 12 × 7,99 $, soit −48 %.
- `role="radiogroup"` et deux `role="radio"` ; un seul est dans l'ordre du Tab ; on change avec les flèches, Début et Fin.
- Le paywall s'ouvre toujours sur Annuel, même s'il avait été fermé sur Mensuel.
- En Mensuel :
  - cartes à 14,99 $/mo et 7,99 $/mo, avec « billed monthly » / « facturé au mois » à la place de « 12 mo • … » ;
  - ligne « $7.99 a month. Cancel anytime online. » ;
  - « Get Pro » / « Get Creator Plus » achètent au mois.
- Retour sur Annuel : tout redevient exactement comme avant.
- Avec un code partenaire (valable au mois seulement), le code garde son fonctionnement et sa ligne ; la pilule est cachée tant que le code est utilisé.
- L'écran 8 et la page « All plans » ne bougent pas.

## Retouche du propriétaire (10/12, 2 h 28)

« Ce que j'ai entouré en rouge faut le retirer […] ça donne une info inutile » : le récap sous le bouton (« Today, then every year / month · prix ») est retiré quand il n'y a pas d'essai, en Annuel comme en Mensuel. Il répétait la ligne juste au-dessus. Rien d'autre n'est modifié. S'il y avait de nouveau un essai, le récap « Aujourd'hui 0 $, puis… » reviendrait, comme validé le 7/12.

## Compteurs

- `pw_int_month` / `pw_int_year` : à chaque changement de côté.
- `ev_checkout_open_month` / `ev_checkout_open_year` : la facturation de chaque fenêtre de paiement ouverte (`checkout_open`, avec `cat`). Ça permet de mesurer si le mensuel vend plus.

## Fichiers

- `src/mobile4.js` : la pilule (HTML, style, textes EN / FR, clavier) ; `pint` remplace « year » écrit en dur dans `pwUi` et l'achat.
- `src/account.js` : `checkout_open` envoie la facturation.
- `functions/_lib/metrics.js` : `pw_int_month`, `pw_int_year`, `ev_checkout_open_<month|year>`.
- `tests/ui/switch_mensuel_ui.py` : nouveau test (iPhone 12 et SE, EN et FR).

## Tests

- switch_mensuel 60/60.
- Serveur 174/174.
- Autres pages : sprint_conversion 431/431, paywall_duo 93/93, fin_essai 53/53, essai_pro 205/205, code_partenaire 14/14, vente 63/63.
- formules 136/137 : le seul échec (« Sans filigrane → Pro » sur l'écran de fin, ordinateur) est le même sur main ; il n'a rien à voir avec le téléphone.

Les captures concordent avec les deux maquettes du Chef (`chef-switch-mensuel-annuel.png`, `chef-switch-mensuel-mois.png`).
