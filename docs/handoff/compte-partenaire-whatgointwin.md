# Compte rendu Comptes → Chef : partenaire Instagram @whatgointwin (19/12/2026)

Statut : PRÊT (rien à intégrer côté code : la branche n'ajoute qu'un test et ce compte rendu)
Branche : `compte/partenaire-whatgointwin` (partie de main du 19/12, `15c3b38`).
Skills utilisés : `referrals` (programme de parrainage), `appsec-review` (code de réduction, pas de Pro offert).

## Fait en production (19/12, 22 h 25), sans redéploiement ni migration
Une ligne ajoutée dans `partners` (comme le formulaire de la carte « Partenaires ») :
`ref = whatgointwin`, nom `whatgointwin (Instagram)`, code `WHATGOINTWIN`, commission **30 % fixe** (`rate_pct = 30`, pas les paliers Discord), **12 mois** depuis le 1er paiement de chaque abonné, réduction Paddle **vide** pour l'instant.
Vérifié en ligne : `stalak.app/api/partner?code=WHATGOINTWIN` → trouvé, −35 %, `available: false` (attend la réduction Paddle).

## Vérifié
- **Le lien `stalak.app/?ref=whatgointwin`** (et `/fr/?ref=…`) : la page envoie la source `ref:whatgointwin` (vraie page de la branche, navigateur), le serveur la compte (`fs:visit:ref:whatgointwin`), elle suit le compte et le paiement. « whatgointwin » n'est pris pour aucune plateforme (ni Instagram, ni X).
- **Le code** : refusé tant que la réduction Paddle n'est pas collée (`code_not_ready`), accepté ensuite (majuscules ou minuscules), paiement préparé par le serveur au prix mensuel normal avec la réduction, une seule fois par compte, comme les serveurs Discord.
- **Pas de Pro offert** : le code ne donne rien sans paiement ; le compte reste gratuit (filigrane) tant que rien n'est payé. Rien n'a été donné au compte de @whatgointwin.
- **Commission** : 30 % même au-delà de 10 abonnés, sur ce que Stalak touche vraiment, et plus rien après 12 mois.
- Test ajouté : « partenaire Instagram 19/12 (@whatgointwin) ». `node tests/backend/run.mjs` → 175/175.

## Ce que le propriétaire doit cliquer dans Paddle (je n'ai rien créé)
Paddle (mode **Live**) → **Catalog → Discounts → New discount** :
1. **Description** : `Instagram whatgointwin −35 % 1er mois`
2. **Type** : Percentage, **Amount** : `35`
3. **Code** : `WHATGOINTWIN`
4. **Recurring** : **non** (un seul paiement = le 1er mois)
5. **Restrict to** : les 2 prix mensuels **Stalak Pro 7,99 $/mois** (`pri_01m6gz2fm03av5gmreyh8d4n6v`) et **Creator Plus 14,99 $/mois** (`pri_01m6gyzb1ddqj8egyahphxgtd4`)
6. **Usage limit** : vide ; **Expires** : vide
7. **Enable for checkout** : **non** (même réglage que les codes Discord)
8. Enregistrer, copier l'identifiant `dsc_…`, puis dans le tableau de bord, onglet Acquisition, carte « Partenaires », formulaire « Ajouter ou changer un partenaire » : lien `whatgointwin`, nom `whatgointwin (Instagram)`, code `WHATGOINTWIN`, **dsc_… collé**, % fixe `30` → Enregistrer. Le badge passe à « prêt ».

**À tester une fois avant de lui donner le code** : aucun code partenaire n'a encore servi en production (aucun paiement avec réduction à ce jour). Avec un compte de test : taper `WHATGOINTWIN` sur Stalak, la fenêtre Paddle doit afficher 35 % de moins sur le 1er mois. Si Paddle refuse, repasser la réduction en **Enable for checkout : oui** (la case « code » reste cachée chez nous) — cela vaut aussi pour les codes Discord.
