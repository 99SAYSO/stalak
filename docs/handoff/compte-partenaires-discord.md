# Compte rendu Comptes → Chef : partenariats avec des serveurs Discord (03/12/2026)

Statut : PRÊT (côté serveur et tableau de bord). Les réductions Paddle sont à créer par le propriétaire, et App doit ajouter le champ « code ».
Branche : `compte/partenaires-discord`
Démo : https://compte-partenaires-discord.stalak-site.pages.dev/admin-demo/#acq (carte « Partenaires », fausses données)
Skills utilisés : `growth-engineering` (attribution : lien, code, paiement), `appsec-review` (plus bas), `dataviz` (la carte suit les règles du tableau v2).

## Migration 0030 (annoncée avant le code ; c'est toi qui la lances)
`migrations/0030_partners.sql` n'efface rien. Elle ajoute :
- la table `partners`, déjà remplie avec `coa`, `umh`, `ug808`, `nettspendhub`, `prettifun` (codes `COA`, `UMH`, `UG808`, `NETTSPENDHUB`, `PRETTIFUN`), plus `12k` à 50 % fixe ;
- `payments.discount_id` : la réduction utilisée par chaque paiement ;
- `users.partner_ref` et `users.partner_code_at` : le partenaire du compte, fixé au premier code payé.

Le code marche aussi sans la migration : les paiements continuent d'être écrits, et les routes « partenaire » répondent « rien ». La lancer avant la mise en ligne.

## 1. Les liens
- `stalak.app/?ref=coa`, `?ref=umh`, `?ref=ug808`, `?ref=nettspendhub`, `?ref=prettifun`.
- Ils marchaient déjà : la page garde la 1re source du navigateur (`ref:<nom>`), le compte la garde (`signup_source`), et le paiement aussi (`payments.source`). C'est le même chemin que pour les liens de test payant.
- **Ajouter un serveur en une ligne, sans redéployer** : le formulaire « Ajouter ou changer un partenaire » dans la carte « Partenaires » (lien, nom, code, réduction Paddle, % fixe ou vide pour les paliers). Ou en SQL :
  `INSERT INTO partners (ref, name, code, created_at) VALUES ('nom', 'Nom du serveur', 'NOM', unixepoch() * 1000);`

## 2. Les codes (−35 % sur le 1er mois)
**Ce que Paddle permet** (vérifié dans sa documentation) :
- Une réduction en %, valable sur un seul paiement (« pas récurrente »), limitée à certains prix. Elle peut être fermée à la saisie dans la fenêtre Paddle (`enabled_for_checkout: false`).
- **Pas de limite « une fois par client »** : seulement une limite totale, tous clients confondus.
- **Avec un essai gratuit**, une réduction d'un seul paiement passe au 1er mois payé après l'essai : elle se cumule.

**Ce que j'ai fait** :
- Le code se tape **sur Stalak**, jamais dans la fenêtre Paddle. La fenêtre Paddle n'affiche plus de case « code ».
- Le **serveur de Stalak prépare le paiement** (une « transaction » Paddle) avec la réduction, après ses contrôles :
  - une seule fois par compte ;
  - pas d'abonnement en cours ;
  - jamais déjà payé ;
  - prix mensuel normal de Pro ou de Creator Plus, **sans essai gratuit**. La personne choisit : 7 jours gratuits **ou** −35 % sur le 1er mois.
- Le code compte pour son serveur **même sans le lien**. Le paiement porte la réduction et le webhook fixe le partenaire du compte. Le code l'emporte sur le lien.

### Ce que le propriétaire doit cliquer dans Paddle (5 fois, une par serveur)
Je n'ai rien créé dans Paddle.

Dans Paddle, ouvrir **Catalog → Discounts → New discount** :
1. **Description** (pour toi) : `Discord COA −35 % 1er mois`
2. **Type** : Percentage, **Amount** : `35`
3. **Code** : `COA` (puis `UMH`, `UG808`, `NETTSPENDHUB`, `PRETTIFUN`)
4. **Recurring** : **non** (un seul paiement = le 1er mois)
5. **Restrict to** : les 2 prix mensuels **Stalak Pro 7,99 $/mois** (`pri_01m6gz2fm03av5gmreyh8d4n6v`) et **Creator Plus 14,99 $/mois** (`pri_01m6gyzb1ddqj8egyahphxgtd4`)
6. **Usage limit** : vide ; **Expires** : vide
7. **Enable for checkout** (saisie dans la fenêtre Paddle) : **non**
8. Enregistrer, copier l'identifiant `dsc_…`, puis le coller dans la carte « Partenaires » (champ « dsc_… ») avec le même lien et le même nom. Le badge passe de « réduction Paddle à créer » à « prêt ».

**À vérifier une fois en vrai, avant d'annoncer les codes** :
- La documentation de Paddle se contredit sur un point : une réduction fermée à la saisie peut-elle être posée sur une transaction préparée par le serveur ?
- Test simple : un compte de test tape `COA`, la fenêtre Paddle doit afficher 35 % de moins sur le 1er mois.
- Si Paddle refuse, mettre **Enable for checkout : oui**. La case « code » reste cachée dans notre fenêtre, donc rien ne change pour les membres.

## 3. La carte « Partenaires » (onglet Acquisition du tableau v2)
Pour chaque serveur, depuis le début :
- clics sur le lien, comptes, vidéos, essais, abonnés payants actifs ;
- encaissé ;
- commission due (total et ce mois) et taux actuel, avec « N abonnés avant 35 % ».

- **Commission** : sur ce qu'on touche vraiment, c'est-à-dire le montant versé par Paddle après taxes et frais. Un remboursement est retiré en proportion. Un paiement que Paddle n'a pas encore calculé est affiché « en attente ».
- **Durée** : 12 mois depuis le 1er paiement de chaque abonné.
- **Paliers** : 30 %, 35 % dès 10 abonnés payants actifs, 40 % dès 25. **Le palier se lit au moment de chaque paiement** : le nombre d'abonnés actifs venus du serveur à cet instant. À confirmer par le propriétaire.
- **12k** : 50 % fixe (accord du 26/11).
- Qui compte pour qui : le code, sinon le lien du compte, sinon le lien du 1er paiement.

## Pour App
Rien n'est visible tant qu'App n'ajoute pas le champ :
- `StalakAccount.partner('COA')` → `{ found, name, code, pct: 35, available }` pour un code tapé.
- `StalakAccount.partner()` sans rien → le partenaire du lien par lequel le navigateur est arrivé. Pour afficher « −35 % sur ton 1er mois avec COA Song Wars ».
- `StalakAccount.checkout('pro' | 'creator', 'month', { partner: 'COA' })` ou `{ partner: 'ref:coa' }` ouvre le paiement réduit.
- Un refus revient avec `code_not_allowed` (`data.reason` : `already_used`, `has_subscription`, `already_paid`) ou `code_not_ready`.
- Proposition : une case « Code partenaire » sur l'écran des formules, et, pour les visiteurs venus par un lien, le −35 % affiché à la place de l'essai.

## Pas fait
- Le code `12K` avec 14 jours d'essai (demande du 26/11) n'existe toujours pas dans le code. Le lien `?ref=12k` compte déjà dans la carte, à 50 %.
- Une page privée par partenaire avec ses chiffres.

## Sécurité (appsec-review, bornée à cette branche)
- La réduction n'est jamais envoyée à la page. Prix et réduction sont choisis par le serveur ; la page n'envoie qu'un code et « pro » ou « creator ».
- Paiement réduit : réservé aux comptes connectés, limité à 10 essais par heure, refusé par le serveur (409) si les règles ne sont pas respectées. Une transaction Paddle n'est créée qu'après ces contrôles.
- `GET /api/partner` : public, limité à 60 par heure. Il donne seulement le nom, le code et le %.
- Attribution : seul un paiement qui porte la réduction du partenaire fixe le partenaire d'un compte ; un `custom_data.partner` seul ne compte pas. L'identifiant de réduction est vérifié (`dsc_…`).
- Carte : réservée à l'admin (Cloudflare Access et contrôle d'origine pour l'enregistrement). Valeurs du formulaire vérifiées (lien, code, `dsc_`, 1 à 90 %, nom nettoyé), tout est échappé à l'affichage, aucune adresse e-mail dans la carte.
- Reste ouvert : une même personne avec deux comptes peut utiliser deux fois un code. Paddle ne sait pas l'empêcher, et nous non plus sans données en plus.

## Fichiers
Nouveaux :
- `functions/_lib/partners.js`
- `migrations/0030_partners.sql`

Modifiés :
- `functions/_lib/paddle.js` (`discount_id` sur les paiements, partenaire fixé au webhook)
- `functions/_lib/router.js` (`GET /api/partner`, `POST /api/partner/checkout`)
- `functions/_lib/admin.js` (`GET`/`POST /api/admin/partners`)
- `functions/_lib/admin-v2-page.js` (la carte)
- `src/account.js` (`partner()`, `checkout({partner})`, plus de case « code » dans la fenêtre Paddle)
- `tools/admin_demo_data.mjs`, `functions/_lib/admin-demo-data.js`
- les tests

## Tests
- Serveur : 159/159, dont un nouveau test qui vérifie :
  - les codes, la transaction préparée (prix, réduction, partenaire), « une fois par compte » ;
  - le code qui l'emporte sur le lien ;
  - les clics, les comptes, l'encaissé, le net avec un remboursement partiel, la commission, les paliers, 12k à 50 % ;
  - le fonctionnement sans la migration.
- UI : `dashboard_v2_ui` 94/94 (dont la carte, et un partenaire ajouté depuis la carte), `analytics_ui` 76/76, `achat_ui` 26/26, `essai_pro_ui` 205/205.
