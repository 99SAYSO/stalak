# Compte rendu Comptes → Chef : essais « devenus payants » sans prélèvement (08/12/2026)

Statut : PRÊT
Branche : `compte/essais-faux-payes` (partie de main du 7/12, `fe6fdbe`).
**Migration 0034 à lancer** (`migrations/0034_trial_paid_fix.sql`, n'efface rien, ne touche que `trial_result` de 2 lignes).
Si `compte/suivi-projets` (migration 0033) n'est pas encore intégrée, l'ordre n'a pas d'importance : les deux sont indépendantes.
Skills utilisés : `appsec-review` (argent et droits Pro), `reconciliation` (abonnements ↔ paiements ↔ messages Paddle).

## Ce que montrent nos données (production, lu le 8/12)
- **Tous les paiements réussis envoyés par Paddle depuis le 26/11 sont bien dans `payments`** (13 messages `transaction.completed`, 13 lignes) : rien n'a été perdu.
- Pour les 3 abonnements, la seule ligne de `payments` est celle du début de l'essai (0 $ pour les deux essais gratuits, 1,13 $ pour l'offre à 1 €). **Aucun paiement après la fin de l'essai.**
- Même suite de messages Paddle pour les 3, à la fin de l'essai : `subscription.activated` → `subscription.past_due` 1 à 3 secondes plus tard (carte refusée), sans `transaction.completed`.
  - `sub_01m8az5edd…` : 3/12 à 4 h 43 ; toujours `past_due`.
  - `sub_01m8m1strr…` : 6/12 à 17 h 22 ; puis `subscription.canceled` à 17 h 27.
  - `sub_01m8jfqr0m…` : 6/12 à 2 h 47 ; toujours `past_due`, `trial_result` déjà « failed ».
- **Conclusion : aucun prélèvement n'a eu lieu.** Je n'ai pas d'accès direct à Paddle depuis ici ; la vérification dans Paddle est à faire en 1 minute (ci-dessous). Ce sont d'ailleurs les 2 seuls « paid » de la base : aucun essai n'est encore vraiment devenu payant.

## Pourquoi « paid »
Les deux sont passés en fin d'essai **avant la mise en ligne du correctif du 6/12** (commit `aabc3be`, 6/12 à 18 h 12) : l'ancien code écrivait « paid » dès le message « active » et ne revenait pas dessus au « past_due ».
Effets de l'époque : notification « devenu payant » et e-mail de remerciement envoyés à tort aux deux ; et **`sub_01m8az5edd…` a encore Pro gratuitement** (un `past_due` marqué « paid » garde Pro pendant les relances de Paddle). La migration le coupe ; Pro revient tout seul si Paddle réussit à prélever.

## Le correctif du 6/12 couvre-t-il ces cas ? Oui
- « active » puis « past_due » sans paiement depuis la fin de l'essai → « failed », Pro coupé ; « devenu payant » et l'e-mail attendent 15 s et ne partent que si c'est encore « paid ».
- Puis « canceled » (cas `m1strr`) → reste « failed » (test ajouté).
- Messages dans le désordre : un « active » plus ancien qu'un « past_due » déjà reçu est ignoré (`last_event_at`).
- Paiement récupéré plus tard par Paddle → « active » → « paid », Pro revient.
- Seule limite : si Paddle mettait plus de 15 s entre « active » et « past_due », la notification et l'e-mail partiraient quand même (le statut, lui, serait bien corrigé). En production : 1 à 3 s.

## Pourquoi `sub_01m8jfqr0m…` est encore « past_due »
Ce statut est celui de Paddle, recopié à chaque message. Il est `past_due` parce que **Paddle relance encore la carte** : par défaut jusqu'à 7 essais sur 30 jours, puis il annule l'abonnement et envoie `subscription.canceled` (vers le 5/01 ici). Couper l'accès chez nous (« failed ») ne change rien côté Paddle. Aucun message de Paddle depuis le 6/12 à 2 h 47 : il n'a donc pas été annulé dans Paddle (ou ce message s'est perdu). Pas de Pro pour lui (« failed »). Si le propriétaire ne veut pas que Paddle retente de prélever : annuler l'abonnement dans Paddle (à décider par lui).

## Vérification dans Paddle (pour le propriétaire, 1 minute)
Paddle (mode Live) → **Subscriptions** → coller l'identifiant complet (`sub_01m8az5eddp2br3zms8nv38bma`, puis `sub_01m8m1strrhd840kfsp47brfby`, puis `sub_01m8jfqr0mk86sywfekk5xmqkv`) → onglet des transactions : il doit n'y avoir que la transaction de départ « Completed » et une transaction de renouvellement « Past due » (ou annulée), **aucune « Completed » après la fin de l'essai**.

## Tests
`node tests/backend/run.mjs` → 172/172 (le test du 6/12 vérifie maintenant aussi « canceled » après « failed » ; nouveau test de la migration 0034 : passe à « failed » sans paiement, garde « paid » avec un paiement, Pro coupé, sans effet si relancée).
