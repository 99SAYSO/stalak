# Compte rendu Comptes → Chef : fin de l'essai gratuit (10/12/2026)

Statut : PRÊT
Branche : `compte/fin-essai` (partie de main du 10/12, `d9603bd`). Demande : `docs/handoff/chef-fin-essai.md` (branche `chef/fin-essai`).
**Contient aussi `compte/essais-faux-payes` (8/12, jamais intégrée) : n'intégrer que `compte/fin-essai`.**
**Migration 0034 à lancer** (`migrations/0034_trial_paid_fix.sql`, n'efface rien).
Maquette : https://compte-fin-essai.stalak-site.pages.dev/fr/ (`TRIAL_OFFER = "0"` est dans `wrangler.toml`, donc la maquette n'offre plus l'essai)
Captures : `docs/handoff/compte-fin-essai-telephone.png`, `docs/handoff/compte-fin-essai-ordinateur.png` (écran Pro, réglage réel de `wrangler.toml`)
Skills utilisés : `appsec-review` (argent, droits Pro, rien ouvert par erreur), `reconciliation` (abonnements ↔ paiements ↔ compteurs).

## 1. L'interrupteur `TRIAL_OFFER = "0"` (dans `wrangler.toml`)
- `/api/config` : `trial: null`, plus de `proTrial` ni `creatorTrial` dans `paddle.prices`. Les prix normaux et `proOffer1` (offre à 1 €) ne changent pas.
- `/api/me` : `trialEligible: false`, `trialPlans: []` pour tout le monde. `offer1Eligible` inchangé.
- **Le serveur refuse un nouvel essai** sur un prix d'essai (une page ouverte avant l'arrêt) : annulé tout de suite chez Paddle, rien n'est prélevé, pas de Pro, le droit à l'essai de la personne n'est pas consommé. Compteur `trial_refused_off`. L'offre à 1 € n'est pas touchée.
- **Les 4 prix d'essai restent dans `wrangler.toml`** : les essais en cours gardent Pro jusqu'au bout ; résultats, e-mails, rappels et page d'annulation continuent.
- Côté page (`src/account.js`) : un bouton qui demanderait encore « l'essai » achète directement au prix normal, au lieu d'une erreur (vérifié : Paddle s'ouvre sur le prix Pro annuel normal).
- Pour remettre l'essai un jour : `TRIAL_OFFER = "1"` (ou supprimer la ligne).

## 2. `trial_failed` compté deux fois
Cause : Paddle envoie deux messages pour un même changement (`subscription.updated` + `subscription.past_due`, ou `.activated`), à quelques millisecondes d'écart ; les deux lisaient l'ancien résultat et l'écrivaient chacun. Même chose pour `trial_paid`.
Correctif (`trial.js`) : le résultat ne change que si personne ne l'a changé entre-temps ; seul ce message-là compte (et déclenche la notification). Test : les deux messages en même temps → 1 seul compté.
La migration 0034 remet aussi les compteurs déjà doublés à leur vraie valeur (lus en production le 10/12) : `trial_failed` 8/12 et 9/12 : 2 → 1 ; `trial_paid` 3/12 : 2 → 1, 6/12 : 4 → 2, 8/12 : 2 → 1, 9/12 : 3 → 2.

## 3. Les 2 anciens essais marqués « payés » sans paiement
`sub_01m8az5edd…` (impayé) et `sub_01m8m1strr…` (arrêté) → « failed » par la migration 0034 (détail : `docs/handoff/compte-essais-faux-payes.md`). Vérifié en production le 10/12 : ce sont exactement les 2 lignes concernées. `sub_01m8jfqr0m…` (offre à 1 €) a été payé le 9/12 : il reste « paid », à juste titre.

## À signaler (hors Comptes)
- **Sur ordinateur, la page d'accueil affiche encore la ligne « Stalak Pro : essai de 7 jours, carte demandée… »** (sous l'outil, texte fixe, `trial.line`). Elle ne dépend pas du serveur : à retirer par App ou Juridique **au moment de la mise en ligne** de cette branche, sinon elle annonce un essai qui n'existe plus.
- Les pages du site (tarifs, conditions…) : Juridique, comme prévu dans la demande.

## Tests
- Serveur : `node tests/backend/run.mjs` → 174/174 (nouveaux : « fin de l'essai : TRIAL_OFFER = "0" » et « trial_failed counted once » ; plus ceux du 8/12).
- Écrans d'essai : `python3 tests/ui/essai_pro_ui.py public` → 205/205 (rien de cassé quand l'essai existe).
- Écran Pro avec le vrai `/api/config` de la branche : bouton « Choisir Pro », aucune mention d'essai sur téléphone, aucune erreur.

## À faire par le Chef
1. Lancer la migration 0034.
2. Intégrer `compte/fin-essai` (pas `compte/essais-faux-payes`, déjà dedans), en même temps que le retrait de la ligne d'accueil et des pages par App / Juridique.
