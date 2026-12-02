# AppSec review — compte/pro-offert (02/12/2026)
Scope / authority : dépôt 99SAYSO/stalak, branche `compte/pro-offert` partie de `main` a1e77e3 ; `functions/_lib/entitlements.js` (`compListed`, `planFor`, `entitlementsFor`), petite ligne du compte dans `src/app.js`, `wrangler.toml` (commentaire seulement). Tests locaux. Exclus : Paddle, Cloudflare.
Threat model : bien = Creator Plus sans payer. Acteurs = un inconnu qui crée un compte avec une adresse de la liste, ou une variante (« +tag », points Gmail, majuscules). Entrée = le secret `COMP_EMAILS` (saisi par le propriétaire) et l'adresse du compte. Frontière = toutes les vérifications de formule passent par `planFor` (`requirePlan`, `entitlementsFor`, stats, TikTok).
Release advice : on peut continuer.

| ID | Gravité / confiance | Fichier | Conditions / impact | Correction / test |
|---|---|---|---|---|
| P1 | Moyenne / écartée | entitlements.js `compListed` | Prendre l'adresse d'un compte de la liste sans la posséder. | Seule une adresse **vérifiée** compte (`email_verified_at` : code e-mail à l'inscription, ou Google / Apple / Microsoft) ; comparaison exacte. Test : « +x », points, compte non vérifié → Gratuit, 403 sur les projets en ligne. |
| P2 | Faible / confirmé | — | Un compte de la liste qui change d'adresse perd l'offre ; une adresse retirée de la liste perd l'offre tout de suite. | Voulu. Test : retiré → Gratuit. |
| P3 | Info | wrangler.toml | Le dépôt est public : les adresses ne doivent jamais y être écrites. | Seul un commentaire ; le secret est saisi dans Cloudflare. |

| Contrôle | Statut | Méthode | Preuve |
|---|---|---|---|
| Toutes les vérifications passent par `planFor` | PASS | `grep requirePlan/planFor/userSubscription` | lyrics, cloud, tiktok, router (projets), stats, help |
| Aucune ligne d'abonnement, rien chez Paddle | PASS | test « pro offert » | 0 ligne `subscriptions`, aucun appel Paddle |
| Pas compté au tableau de bord | PASS | test : `totals.pro.total` = 1 (le seul payant), `recentUsers.pro = false` | idem |
| Plan payé plus grand jamais baissé | PASS | lecture : `rank(paid) < rank('creator')` | — |
| Secrets dans le code | PASS | lecture | aucun |
| Dépendances | PASS | aucune ajoutée | — |
Coverage / residual risk : le Worker `workers/cloud-cleanup` n'a pas `COMP_EMAILS` : sans importance (il ne vérifie pas les formules).
