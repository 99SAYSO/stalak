# Passation — conversation « 3. Comptes, paiements & serveur » (29/11/2026)
**Statut : PRÊT.** Pour la nouvelle conversation qui reprend ce rôle. Lire d'abord `STALAK_CONTEXTE.md` (projet), `docs/STATUS.md` et `docs/handoff/chef-passation.md`.

## 1. Le rôle
- **Comptes, paiements et serveur** : comptes et connexion, Paddle (abonnements, essais, offre à 1 €), e-mails (Resend), base D1, tâches du jour, tableau de bord `admin.stalak.app` (derrière Cloudflare Access), sécurité du serveur.
- **On ne publie jamais.** Seul le « Chef de projet » fusionne sur `main`, met en ligne et lance les migrations. Nous, on travaille sur une branche `compte/<sujet>` et on lui donne un compte rendu.
- Les demandes arrivent par le Chef, dans `docs/handoff/chef-<sujet>.md` sur `main`.
- Règles du propriétaire : réponse en français simple (il n'est pas développeur) ; **jamais de secret dans le code ni dans la conversation** (c'est lui qui les tape dans Cloudflare) ; toujours dire quels skills on a utilisés ; ne pas remettre en cause une décision prise sans le lui dire ; **annoncer en clair toute migration** de la base.

## 2. La façon de travailler
### À chaque demande
1. Partir de `origin/main` à jour : `git fetch && git checkout -b compte/<sujet> origin/main`. Si la branche dépend d'une autre pas encore fusionnée, partir de celle-ci et le dire (« contient … »).
2. Coder, puis tester (ci-dessous).
3. Écrire `docs/handoff/compte-<sujet>.md` avec « **Statut : PRÊT** ». Il contient :
   - la migration expliquée en clair ;
   - ce qui change ;
   - le contrat pour App et les points pour Juridique ;
   - les tests.
4. Ajouter une ligne sous « ## En cours » de `docs/STATUS.md`, et une section dans `BACKEND.md`.
5. Faire le commit avec les 2 lignes de fin :
   ```
   Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
   Claude-Session: <lien de la session>
   ```
6. `git push -u origin <branche>`, puis vérifier avec `git ls-remote origin <branche>`. Vérifier aussi qu'il n'y a pas de conflit avec main : `git merge-tree --write-tree origin/main HEAD`.
7. Mettre à jour la fiche Obsidian `~/Documents/obsi/sayso/01 PROJETS/STALAK/Chef de projet.md`, sur l'ordinateur du propriétaire (`device_bash`, dossier `~/mnt/sayso/…`) :
   - le journal en haut, juste après `<!-- Ajouter les nouvelles sessions EN HAUT … -->` ;
   - les tâches « Moi » après `- [ ] Trancher C4 (mascotte 3D Meshy).` ;
   - la ligne `mise à jour:`.
8. Message final en français : le nom de la branche et un résumé à transmettre au Chef.
- Le hook « branche pas poussée » : refaire `git push -u origin <branche>` et le confirmer en une phrase.

### Les tests
- **Serveur :** `node tests/backend/run.mjs`, **148/148** sur la dernière branche (149 sur main avec les ajouts du Chef).
  - Aides : `makeEnv(ADMIN_ENV)` est obligatoire pour `adminCall` ; `login`, `proUser`, `webhook`, `subEvent`, `extraFetch`, `accessToken`, `outbound` (les e-mails partis) ;
  - la base de test est `env.DB.raw` ;
  - les e-mails de la démo doivent finir par `@demo.stalak`.
- **Construire :**
  ```
  python3 build.py
  python3 build_site.py --domain stalak.app --email contact@stalak.app
  rm -f shuffle-lab.probe.html public/shuffle-lab.probe.html
  ```
- **Écrans :** lancer le serveur `node tests/ui/server.mjs $PWD/public 8791` et l'ouvrir avec **`http://localhost:8791`**. Avec `127.0.0.1`, l'admin refuse avec l'erreur « access ».
  - Le serveur garde sa base : le relancer avant chaque série.
  - Il faut aussi le relancer après toute modification d'`admin-page.js`.
  - Les séries :
    - `tests/ui/support_ui.py http://localhost:8791 $PWD/shuffle-lab.html` → **64/64**. Elle ouvre toutes les pages du tableau de bord : **à lancer après toute modification ou fusion d'`admin-page.js`** (règle du Chef) ;
    - `tests/ui/analytics_ui.py http://localhost:8791` → 76/76 ;
    - `tests/ui/mesure_ui.py $PWD/public` → 132/132.
- **Démo du tableau de bord** (`/admin-demo/`) : `node tools/admin_demo_data.mjs` regénère `functions/_lib/admin-demo-data.js`, à partir des fausses données de `tests/fixtures/*-seed.mjs` passées dans le vrai code.
- **Piège d'`admin-page.js`** : tout le JavaScript est dans une seule fonction. Une variable `var` en double écrase l'autre sans erreur : ça a cassé l'entonnoir GA4 le 26/11 avec `STEP_FR`. Chercher le nom avant d'en créer un.
- **Lire la vraie base en lecture seule** avec l'outil D1 (`d1_database_query`, base `fc4c8647-2357-4f7e-821c-e360c861a712`). Ne jamais écrire dedans : c'est le Chef qui lance les migrations.

### Les fichiers clés
- **Routes :** `functions/_lib/router.js`. `checkCsrf` exige du JSON et la bonne Origin sur tout ce qui n'est pas GET ; les exceptions sont `formPage` (formulaires des pages e-mail) et `emails/stop`.
- **Tableau de bord :**
  - `functions/_lib/admin.js` (les routes `/api/admin/*`) ;
  - `functions/_lib/admin-page.js` (la page ; ses cartes `card hq`, `hbest`, `he` et le bouton `?`) ;
  - `DEMO_API` dans la page démo.
- **Compteurs :** `functions/_lib/metrics.js`.
  - `EVENTS` est la liste blanche des évènements, `bump()` alimente `daily_counts`, `bumpUserDay()` alimente `user_day_counts` ;
  - `STEPS` et `DEVICES` servent aux étapes de l'éditeur.
- **Paiements :** `entitlements.js` (`payEnv`, `planFor` renvoie `{ plan }`), `trial.js`, `abandoned.js`, `paidtest.js`, `trialstats.js`.
- **Activation :** `activation.js` (entonnoir, relance, désinscription) et `heard.js` (« Comment tu as connu Stalak ? »).
- **E-mails :** `mail()` de `mail-layout.js` ; Resend par `fetch` ; `hmacSha256Hex` de `crypto.js` (il n'y a pas de `hmacHex`).
- **Tâches du jour :** la chaîne `.then` de `cloud.js maybeCleanup`, la route cron et `workers/cloud-cleanup/index.js` (à garder identiques), plus `retention.js` (les durées de conservation).
- **Migrations :** `migrations/00NN_*.sql`. La dernière est **0026**, déjà appliquée en ligne.

## 3. Ce qui est fait (tout est fusionné et en ligne)
- `compte/mesure-paiement` : la fermeture du paiement en 4 étapes vraies.
- `compte/stats-analyse` : Spotify et Apify pour l'écran « Stats » ; jours comptés en jours de Paris.
- `compte/sources-paiements` : source `ai:*`, carte des langues, paiements abandonnés lus chez Paddle.
- `compte/test-acquisition` (migration 0024) : pixel TikTok après « Accepter » et carte « Test payant ».
- `compte/suivi-essais` (0025) : carte « Essais Pro », compteurs par compte et par jour, et réparation du tableau de bord cassé par la fusion du 25/11.
- `compte/activation` (0026), fusionnée le 26/11 :
  - la carte « Du son au wow » ;
  - la relance unique des projets pas finis (**éteinte**) ;
  - « Comment tu as connu Stalak ? » côté serveur, avec sa carte et sa colonne dans « Derniers inscrits » ;
  - la correction des boutons des pages e-mail (erreur 415).
  - Le Chef a branché le numéro de visite et les millisecondes côté App le 29/11 : la carte « Du son au wow » se remplit depuis.

## 4. En cours
- **Aucune branche en cours de code.** Cette passation est sur la branche `compte/passation`.
- **`compte/coach-ia`** (25/11) : **proposition seulement**, non fusionnée.
  - Contenu : `docs/contrats/coach-ia.md`, `functions/_lib/coach-prompt.js` et 2 exemples.
  - Coût estimé : environ 0,13 $ par artiste et par mois.
  - Attend la validation du propriétaire et la clé `ANTHROPIC_API_KEY`.
- **Prochaine demande annoncée par le Chef** (`chef-passation.md`, semaine du 30/11) : les e-mails de bienvenue et d'essai, et la raison de l'annulation, parce que beaucoup d'essais sont annulés d'avance. La demande détaillée n'est pas encore écrite : attendre le fichier `chef-…md`.
- Les autres branches `compte/*` qui ne sont pas des ancêtres de `main` datent d'octobre et novembre. Leur contenu est passé par d'autres fusions ; ne pas les reprendre sans le demander au Chef.

## 5. Ce qui attend une réponse du propriétaire (ou de Juridique)
- **Relance des projets pas finis :**
  - Juridique doit valider la case « rappels et conseils » (`TIPS_TEXT`), la relance et la phrase de confidentialité ;
  - Juridique doit aussi dire si la liste « conseils » du 7/11 couvre la relance. Si non, retirer cette voie dans `projectNudges` ;
  - ensuite, le propriétaire met `NUDGE_EMAIL = "1"` dans `wrangler.toml` (pas un secret).
- **Coach IA :** valider la proposition, puis taper `ANTHROPIC_API_KEY` dans Cloudflare.
- **Test payant :** créer le pixel TikTok (`TIKTOK_PIXEL_ID` dans `wrangler.toml`), taper `TIKTOK_EVENTS_TOKEN`, et vérifier Apple Pay et les prix en euros dans Paddle.
- **Stats :** `SPOTIFY_CLIENT_ID` et `SPOTIFY_CLIENT_SECRET`, s'ils ne sont pas encore tapés.
- **Phrases de confidentialité proposées à Juridique :** les compteurs par compte (`compte-suivi-essais.md`) et la relance avec les étapes (`compte-activation.md`).

## 6. Les décisions à ne pas remettre en cause
- **Le marché visé est seulement les États-Unis, et toutes les vidéos sont en anglais** (29/11).
- **Le « wow » = la 1re prévisualisation de son propre son monté, en moins de 60 s.** L'aperçu de 10 s sur prises d'exemple est **désactivé** (`WOW_ENABLED = false`, à la demande du propriétaire), mais l'évènement `step_preview` reste le wow.
- **Relance :**
  - une seule par compte, entre 24 et 72 h après les prises ;
  - seulement avec un consentement ;
  - une case jamais cochée d'avance ;
  - une désinscription signée en un clic, où la page demande de confirmer par un bouton ;
  - éteinte tant que Juridique n'a pas dit oui.
- **« Comment tu as connu Stalak ? » :**
  - les 8 réponses sont fixées (ChatGPT, Google, Autre IA, TikTok, Instagram, YouTube, Un ami, Autre jusqu'à 60 caractères) ;
  - « Skip » est possible ;
  - la question est posée une seule fois et la 1re réponse reste.
- **Les données des étapes** sont anonymes (numéro de visite, jamais le compte) et effacées après 90 jours. Les compteurs par compte sont effacés après 120 jours ou avec le compte.
- **L'offre à 1 €** : prix créé à la main dans Paddle (`PADDLE_PRICE_PRO_OFFER1`), en euros dans la zone euro. On ne remet pas de bouton « Créer le prix ».
- **Le mode Clip est réservé aux abonnés** (un essai en cours compte comme abonné). **« Parler à un humain » est réservé à Pro.**
- **Partenariat 12K :**
  - code `12K` avec 14 jours d'essai ;
  - 50 % des paiements de ses abonnés pendant 12 mois ;
  - Creator Plus gratuit ;
  - 50 $ au 10e abonné.
- **Le tableau de bord reste derrière Cloudflare Access.** Il masque les e-mails dans les listes d'essais (« t•••@gmail.com »).
