# Paywall du téléphone : bouton Mensuel / Annuel (option C) — demande du Chef (10/12/2026, 2 h 05)

**Décision du propriétaire (10/12, 2 h 04) :** ajouter sur le paywall du téléphone (écran 12, `src/mobile4.js`, `.m4-pw`) un petit bouton pour passer de l'annuel au mensuel. Il a choisi l'**option C**. **Il ne veut absolument pas changer le paywall : on ajoute seulement le bouton.**

Maquettes (faites sur le vrai paywall, seul le bouton est ajouté) :
- position Annuel : `docs/handoff/chef-switch-mensuel-annuel.png`
- position Mensuel : `docs/handoff/chef-switch-mensuel-mois.png`

## Le bouton (option C)
- Petite pilule **centrée**, entre les points du carrousel d'avis et la carte Creator Plus : « Monthly | Yearly −48 % » (FR : « Mensuel | Annuel −48 % »).
- Contour encre `#0a0d14` (2,5 px), fond blanc translucide ; le côté choisi en blanc, texte encre ; « −48 % » en jaune `#ffd23f` (en bleu `#1f6fd6` quand « Annuel » est choisi). Police du corps, 14 px, gras.
- Calcule le pourcentage à partir des vrais prix (Pro : 49,99 $/an contre 12 × 7,99 $ = −48 %) plutôt que de l'écrire en dur.
- `role="radiogroup"`, deux `role="radio"`, utilisable au clavier.

## Ce qui change quand on choisit « Mensuel »
- Les deux cartes affichent le prix mensuel : Creator Plus 14,99 $/mo, Pro 7,99 $/mo, et « billed monthly » en petit à la place de « 12 mo • … ».
- La ligne sous les cartes : `paidM` (« $7.99 a month. Cancel anytime online. »).
- Le récap du bas : « Today, then every month » et le prix mensuel.
- « Get Pro » achète **au mois** (`P.buyOf(sel, 'month', …)`) ; Creator Plus pareil.
- Retour sur « Annuel » : tout revient comme aujourd'hui.

## Ce qui ne change pas
- Le paywall s'ouvre toujours sur **Annuel**.
- Tout le reste du paywall : mascotte, titre, avis, cartes, « Most popular », bouton, récap, « Keep the free version ».
- Le code partenaire (mensuel seulement) garde son fonctionnement actuel.
- L'écran 8 et la page « All plans » ne bougent pas.

## Compteurs
`pw_int_month` et `pw_int_year` (choix du bouton), et l'intervalle acheté dans l'événement d'achat existant, pour mesurer si le mensuel vend plus.

## Base et livraison
- Partir de la branche **`chef/fin-essai-ensemble`** (fin de l'essai : Comptes + App + Juridique déjà regroupés, pas encore en ligne), pour que tout parte ensemble.
- Tests UI, maquette de la branche à faire valider par le propriétaire, compte rendu `docs/handoff/<branche>.md` PRÊT. Rien en ligne sans l'ok du propriétaire.
