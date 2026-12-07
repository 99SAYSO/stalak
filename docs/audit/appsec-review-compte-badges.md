# AppSec review — compte/badges (02/12/2026)
Scope / authority : dépôt 99SAYSO/stalak, branche `compte/badges` partie de `main` cc8b21b ; `functions/_lib/badges.js` (nouveau), `router.js` (route `badges/drop`, `/api/me`, suppression du compte), `admin.js` / `admin-page.js` (carte), `src/account.js` (`dropBadge`), migration 0028. Tests locaux.
Threat model : biens = les badges rares (décoratifs, sans valeur en argent), les compteurs du tableau de bord. Acteurs = un abonné qui veut tous les badges, un script. Entrée = `POST /api/badges/drop {exportId}` (connecté). Frontière = le navigateur dit « export réussi » ; le serveur ne peut pas le prouver (l'export se fait sur le téléphone).
Release advice : on peut continuer.

| ID | Gravité / confiance | Fichier | Conditions / impact | Correction / test |
|---|---|---|---|---|
| B1 | Faible / confirmé (limite connue) | badges.js `dropBadge` | Un abonné peut appeler la route sans exporter. Il gagne au plus 30 tirages par jour, un toutes les 15 s, un par `exportId` ; avec 1 chance sur 150 pour la Couronne, il faut ~5 jours de triche pour l'avoir. Aucun argent, aucune vente. | Accepté (badges décoratifs). Le tirage n'est jamais fait par le navigateur pour un compte, donc la rareté ne peut pas être choisie. Tests : même export deux fois, deux tirages en 15 s, 31e tirage du jour → rien. |
| B2 | Faible / confirmé | badges.js | Les compteurs `drop_*` peuvent être gonflés par la même triche (B1), dans les mêmes limites par compte. | Accepté ; la carte montre aussi « attendu : 33 % ». |
| B4 | Info / confirmé | badges.js `claimPending` | Un badge en attente ne passe dans la collection qu'au vrai paiement (abonnement actif, offre à 1 €, Pro offert) ; un essai gratuit le fait seulement attendre. Rien ne s'achète : les chances sont les mêmes pour tous. | Tests : récupéré, trop tard, essai. |
| B3 | Info | router.js | Sur une maquette (base partagée), le tirage est fait mais rien n'est écrit ni compté. | Test `preview: true`. |

| Contrôle | Statut | Méthode | Preuve |
|---|---|---|---|
| Tirage côté serveur, source `crypto.getRandomValues` | PASS | lecture `rnd` | — |
| Taux = `badges.json` | PASS | test : liste et poids identiques ; 300 000 tirages à ±8 % des taux | test « badges 2/12: the list and the odds » |
| Badges de départ jamais en drop | PASS | idem | — |
| Gratuit : rien gardé | PASS | test : 0 ligne `user_badges` | — |
| Connexion requise, CSRF | PASS | `requireUser` ; `checkCsrf` du routeur (JSON + Origin) | 401 sans compte |
| Validation de l'entrée | PASS | `exportId` 8 à 64 caractères `[A-Za-z0-9_-]`, corps ≤ 512 octets | 400 sur « bad id! » |
| Effacé avec le compte | PASS | suppression explicite + `ON DELETE CASCADE` | test |
| Tableau de bord sans données personnelles | PASS | `daily_counts` + nombre de comptes par badge | — |
| Dépendances, secrets | PASS | aucun ajout | — |
Coverage / residual risk : la partie App (animation, collection, appel) n'est pas encore écrite ; à relire quand App passe PRÊT.
