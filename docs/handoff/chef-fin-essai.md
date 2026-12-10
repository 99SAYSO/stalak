# Fin de l'essai gratuit — demande du Chef de projet (10/12/2026, 1 h 20)

**Décision du propriétaire (10/12, 1 h 17) : on supprime l'essai gratuit de 7 jours et on revient à l'achat direct** (comme du 3/11 au 22/11). Remplace les décisions du 23/11 (essai Pro), du 3/12 (essai gardé à 7 jours) et du 4/12 (essai Creator Plus).

## Pourquoi (chiffres D1 lus le 10/12)
| | Sans essai (3/11 → 22/11, 20 j) | Avec essai (23/11 → 9/12, 17 j) |
|---|---|---|
| Visites | 1 108 | 1 764 |
| Fenêtres de paiement ouvertes (`ev_checkout_open`) | 42 | 42 |
| Nouveaux clients payants | 9 (8 encore abonnés) | 2 (1 direct + 1 offre à 1 €) |
| Argent des nouveaux clients | ≈ 253 $ | ≈ 19 $ |

13 essais lancés, 9 terminés : 1 seul payé (l'offre à 1 €), 4 annulés, 4 jamais payés. 9 essais sur 13 étaient sur Pro à l'année (49,99 $ d'un coup à la fin). Deux personnes très actives pendant l'essai ont annulé et continuent en gratuit.

## Ce qui ne change pas
- **Les 2 essais en cours vont jusqu'au bout normalement** (fin le 14/12 à 4 h 31 et le 17/12 à 0 h 45, heure de Paris), avec leurs e-mails et leur prélèvement. Les 2 essais déjà annulés aussi (13/12 et 15/12).
- **L'offre à 1 € sur l'écran de fin d'export reste** (c'est la seule qui a converti) ; le propriétaire peut décider de l'arrêter aussi.
- Les codes partenaires (−35 % le 1er mois) restent.

## Pour Comptes (serveur) — à faire en premier
1. **Ne PAS vider les 4 `PADDLE_PRICE_*_TRIAL` de `wrangler.toml`** : `entitlements.js` s'en sert pour reconnaître le plan des abonnements d'essai en cours (ils perdraient Pro).
2. Ajouter un interrupteur, par exemple `TRIAL_OFFER = "0"` dans `wrangler.toml` : plus aucun essai gratuit proposé (`/api/config` → `trial: null`, `trialEligible: false`, `proTrial` / `creatorTrial` absents), et le serveur refuse d'ouvrir un paiement sur un prix d'essai pour un nouvel abonnement. Tout le reste (webhooks, résultats d'essai, rappels, page d'annulation) continue de marcher pour les essais existants.
3. Corriger deux petits bugs vus le 10/12 :
   - `trial_failed` compté deux fois par essai (2 essais, compteur à 4) ;
   - 2 anciens essais (26/11 et 29/11, avant le correctif du 6/12) marqués `trial_result = 'paid'` alors qu'aucun paiement n'a eu lieu après la fin de l'essai (`sub_01m8az5eddp2br3zms8nv38bma` en impayé, `sub_01m8m1strrhd840kfsp47brfby` arrêté) : le tableau de bord gonfle les « essais devenus payants ».
4. Tests serveur, maquette de la branche, compte rendu `docs/handoff/<branche>.md` PRÊT.

## Pour App (après Comptes, sur une maquette)
- Avec `trial: null`, vérifier que tous les écrans s'adaptent : bouton Pro « Get Pro » (plus « Start free trial »), plus de phrase d'essai sous le bouton, choix « essai ou −35 % » du code partenaire réduit au −35 %, écran 12 et écran 8 sans mention d'essai.
- Comme toujours : toute la nouvelle version visible sur la maquette de la branche, rien sur stalak.app sans l'ok du propriétaire.

## Pour Juridique et Marketing
Retirer l'essai gratuit des pages (le jour de la mise en ligne, pas avant) : `site_src/pricing.html`, `terms.html` (9 mentions), `privacy.html`, `refunds.html`, `drop-rates.html`, `llms.txt`, et leurs pages FR (`tarifs`, `conditions`, `confidentialite`, `remboursement`, `taux-de-drop`, deux articles). Garder dans les conditions ce qui concerne les essais déjà commencés.
