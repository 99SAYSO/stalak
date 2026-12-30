# Stalak : le serveur (comptes, abonnement Pro, sauvegarde en ligne)

Ce document explique **ce que tu dois créer et cliquer** pour mettre en route le serveur de Stalak.
Le code est déjà écrit. Il te reste à créer trois comptes de services et à recopier quelques identifiants.

Compte environ 1 h 30 la première fois, plus le délai de validation de Paddle (quelques jours).

---

## 0. Ce que fait le serveur

| Fonction | Comment |
|---|---|
| Créer un compte | E-mail + mot de passe (8 caractères minimum, les plus courants refusés) + pseudo facultatif. Stalak envoie un code à 6 chiffres (valable 10 min, 5 essais) pour vérifier l'adresse ; le compte n'existe qu'une fois le code tapé. Une adresse déjà utilisée est signalée, avec « Se connecter » et « Mot de passe oublié ? ». |
| Se connecter | E-mail + mot de passe. Sur un navigateur jamais vu pour ce compte, un code est ensuite envoyé par e-mail ; une fois tapé, ce navigateur est reconnu pendant 90 jours (cookie `stalak_d`). Message identique si l'e-mail n'existe pas ou si le mot de passe est faux ; blocage 15 min après 5 erreurs. |
| Mot de passe oublié | E-mail → code → nouveau mot de passe → connecté. Les autres appareils sont déconnectés. Sert aussi aux comptes créés avant avec un code seul (sans mot de passe) : « Crée ton mot de passe ». |
| Google, Apple, Microsoft | Boutons « Continuer avec … », affichés seulement pour les services configurés (étape 8). Le compte est relié par l'e-mail vérifié, ou créé. Pas de code à taper. |
| Profil | Un pseudo (2 à 30 caractères) et une photo (recadrée et réduite à 256 × 256 dans le navigateur, 80 Ko maximum côté serveur). |
| Session | Un cookie `stalak_s` sécurisé (HttpOnly, Secure, SameSite=Lax) qui reste valable 60 jours. |
| Abonnement Pro | 9,99 € / mois ou 79 € / an, payé via **Paddle**. Paddle est le revendeur officiel : c'est lui qui encaisse, gère la TVA et envoie les factures. |
| Avantages | Formules Gratuit / Pro / Creator Plus : voir l'étape 14 (tableau unique dans `functions/_lib/entitlements.js`). |
| Sauvegarde en ligne | Pro : un projet entier (son, prises, paroles, montage) gardé dans le compte, 20 Go par compte, rouvert sur n'importe quel appareil (étape 11). |
| Gérer / résilier | Un lien vers l'espace client Paddle. |
| Supprimer son compte | Le compte et toutes ses données sont effacés, et l'abonnement en cours est arrêté. Les boutiques d'apps, Meta et TikTok l'exigent. |
| Publication TikTok / Instagram | Seulement préparée, **désactivée**. Rien à faire pour l'instant. |

Fichiers ajoutés :

- `functions/` contient le code serveur (Cloudflare Pages Functions). Il est placé **à la racine du dépôt** et non dans `public/`, comme Cloudflare le demande : « Make sure that the `/functions` directory is at the root of your Pages project (and not in the static root) » ([doc Cloudflare](https://developers.cloudflare.com/pages/functions/get-started/)).
- `migrations/0001_init.sql` crée les tables de la base de données ; `0002_…`, `0003_…` et `0004_cloud_save.sql` (sauvegarde en ligne) les complètent.
- `functions/_lib/cloud.js` : la sauvegarde en ligne (fichiers dans R2, espace de 100 Go en Creator Plus, règle des 6 mois) ; `workers/cloud-cleanup/` : le Worker planifié de la règle des 6 mois.
- `wrangler.toml` contient la configuration Cloudflare (base `DB`, réglages publics).
- `src/account.js` est le petit module côté site (`window.StalakAccount`).
- `tests/backend/` contient les tests automatiques.

> ⚠️ **Important : ne fusionne pas la branche `backend` dans `main` avant d'avoir fait l'étape 2.**
> Le fichier `wrangler.toml` contient `REPLACE-WITH-D1-DATABASE-ID`. Tant que tu n'as pas mis le vrai
> identifiant de la base à la place, Cloudflare refusera de publier le site.

---

## 1. Ordre conseillé

1. Cloudflare : créer la base de données (étape 2).
2. Resend : configurer l'envoi des e-mails (étape 3).
3. Paddle **sandbox** (mode test, faux paiements) : produit, prix, clés et webhook (étape 4).
4. Cloudflare : saisir les secrets et fusionner la branche (étape 5).
5. Tester avec une fausse carte (étape 6).
6. Paddle **production** (vrais paiements), une fois le compte validé par Paddle (étape 7).
7. Facultatif, quand tu veux : les boutons « Continuer avec Google / Apple / Microsoft » (étape 8).

---

## 2. Cloudflare : la base de données D1

1. Va sur <https://dash.cloudflare.com>, puis dans le menu de gauche **Storage & Databases → D1 SQL Database**.
2. Clique sur **Create Database**. Nom : `stalak`. Laisse les autres réglages par défaut, puis clique sur **Create**.
3. Sur la page de la base, copie le **Database ID** (une suite du type `xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx`).
4. Dans le fichier `wrangler.toml`, remplace `REPLACE-WITH-D1-DATABASE-ID` par cet identifiant.
5. Crée les tables : sur la page de la base, ouvre l'onglet **Console**. Colle **tout** le contenu de `migrations/0001_init.sql`, puis clique sur **Execute**.
   Vérifie ensuite dans l'onglet **Tables** que tu vois `users`, `login_codes`, `sessions`, `rate_limits`, `subscriptions`, `webhook_events` et `projects`.
6. Puis, toujours dans la **Console**, colle **tout** le contenu de `migrations/0002_profile_password.sql` et clique sur **Execute** (une seule fois :
   relancer ce fichier donne l'erreur « duplicate column name », sans danger). Il ajoute le pseudo, la photo et le mot de passe.
   **À faire avant de publier la version qui contient la page Compte**, sinon `/api/me` répond une erreur.
7. Enfin, colle **tout** le contenu de `migrations/0003_auth_v3.sql` et clique sur **Execute** (une seule fois, elle aussi).
   Elle ajoute la vérification de l'e-mail, les codes d'inscription, les navigateurs reconnus et les comptes Google / Apple / Microsoft.
   **À faire avant de publier la version « comptes v3 »**, sinon l'inscription et la connexion répondent une erreur.
   Les comptes et les sessions existants continuent de marcher ; les comptes créés avec un code seul choisissent un mot de passe avec « Mot de passe oublié ? ».

> La sauvegarde en ligne demande en plus `migrations/0004_cloud_save.sql` et le bucket R2 `stalak-media` : voir l'étape 11.

---

## 3. Resend : l'envoi des e-mails de connexion

1. Crée un compte sur <https://resend.com>.
2. Va dans **Domains → Add Domain** et saisis `stalak.app`.
3. Resend affiche des enregistrements DNS (MX, TXT/SPF, DKIM). Comme le domaine est chez Cloudflare, tu peux utiliser le bouton de configuration automatique s'il apparaît. Sinon, ajoute-les à la main dans Cloudflare (**stalak.app → DNS → Records → Add record**).
4. Attends que le domaine passe en **Verified** (de quelques minutes à quelques heures).
5. Va dans **API Keys → Create API Key**. Nom : `stalak-site`. Permission : **Sending access**, limitée au domaine `stalak.app`.
6. Copie la clé (`re_…`). Elle ne s'affiche qu'une seule fois. Tu la saisiras à l'étape 5 sous le nom `RESEND_API_KEY`.

Les e-mails partent de **Stalak &lt;login@stalak.app&gt;**. Il n'est pas nécessaire de créer une vraie boîte mail à cette adresse.

### 3.1 Protection des e-mails de code (audit du 30/10)
- **Plafond du jour** : tous les e-mails de code ensemble (inscription, nouvel appareil, mot de passe oublié) s'arrêtent à
  `EMAIL_DAILY_MAX` par jour (`wrangler.toml`, 1 000 par défaut), jusqu'à minuit UTC. Tu reçois un e-mail à 80 % et à 100 %.
  **Mets la limite de ton forfait Resend** : l'offre gratuite de Resend envoie environ 100 e-mails par jour, à vérifier dans
  Resend → *Settings → Billing*. Avant le lancement aux États-Unis, prends un forfait payant et ajuste `EMAIL_DAILY_MAX`.
- **Si Resend échoue**, le code n'est plus gardé : un nouvel essai renvoie vraiment un e-mail. Tu reçois une alerte (si Resend
  marche encore pour toi…) et le tableau de bord compte l'erreur.
- **Cloudflare Turnstile** (anti-robot gratuit) sur « Créer un compte » et « Mot de passe oublié ». Presque toujours invisible ;
  une petite case n'apparaît que si Cloudflare a un doute. Pour l'activer :
  1. Cloudflare → **Turnstile** → *Add widget* : nom `stalak`, domaines `stalak.app` (et `localhost` pour les tests), mode **Managed**.
  2. Copie la **Site Key** (publique) dans `wrangler.toml` : `TURNSTILE_SITE_KEY = "0x4…"` (ou donne-la au Chef de projet).
  3. Copie la **Secret Key** dans Cloudflare Pages → *Settings → Variables and Secrets*, type **Secret**, nom `TURNSTILE_SECRET`.
  4. Publie. Les deux sont nécessaires : avec une seule, rien ne change.

---

## 4. Paddle (d'abord en mode test : « sandbox »)

Paddle propose deux espaces séparés : **sandbox** (faux argent, pour tester) et **production** (vrais paiements).
Fais tout d'abord en sandbox : <https://sandbox-vendors.paddle.com> (crée un compte sandbox, c'est gratuit et immédiat).

### 4.1 Le produit et les deux prix
1. Va dans **Catalog → Products → New product**. Nom : `Stalak Pro`. Catégorie fiscale : **Standard digital goods** (ou « Software as a service »).
2. Dans ce produit, ajoute un prix avec **New price** :
   - Prix 1 : **9,99 EUR**, type **Recurring**, période **Monthly**. Description : « Mensuel ».
   - Prix 2 : **79,00 EUR**, type **Recurring**, période **Yearly**. Description : « Annuel ».
3. Copie l'identifiant de chaque prix (`pri_…`).

### 4.2 Les clés
Va dans **Developer tools → Authentication** :
1. **Client-side tokens → New client-side token**. Copie le jeton (`test_…`). Il est public et peut être affiché sur le site.
2. **API keys → New API key**. Nom : `stalak-site`. Permissions minimales : **Customer portal sessions : write**, **Subscriptions : read + write** (pour l'arrêt de l'abonnement quand quelqu'un supprime son compte) et **Customers : read**.
   Copie la clé (`pdl_sdbx_apikey_…`). Elle est **secrète**.

### 4.3 Le lien de paiement par défaut
Va dans **Checkout → Checkout settings → Default payment link** et saisis `https://stalak.app/`, puis enregistre.
Paddle exige ce réglage pour que le paiement s'ouvre sur le site. En production, le domaine devra aussi être **approuvé** par Paddle (étape 7).

### 4.4 Le webhook (Paddle prévient Stalak qu'un abonnement a changé)
1. Va dans **Developer tools → Notifications → New destination**.
2. Type : **Webhook**. URL : `https://stalak.app/api/paddle/webhook`.
3. Coche ces événements :
   `subscription.created`, `subscription.updated`, `subscription.activated`, `subscription.canceled`,
   `subscription.past_due`, `subscription.paused`, `subscription.resumed`, `subscription.trialing`, `transaction.completed`.
4. Enregistre, puis ouvre la destination et copie la **clé secrète** (*secret key*, `pdl_ntfset_…`). Elle est **secrète**.

### 4.5 Recopier les réglages publics dans `wrangler.toml`
Dans la section `[vars]` :

```toml
PADDLE_ENV = "sandbox"
PADDLE_CLIENT_TOKEN = "test_…"      # étape 4.2-1
PADDLE_PRICE_MONTH = "pri_…"        # prix 9,99 €
PADDLE_PRICE_YEAR = "pri_…"         # prix 79 €
```

> Comme `wrangler.toml` est présent dans le dépôt, Cloudflare s'en sert comme référence pour ces réglages :
> ils se modifient **dans ce fichier**, pas dans le tableau de bord. Les secrets, eux, se règlent dans le tableau de bord (étape 5).

---

## 5. Cloudflare : les secrets, puis la mise en ligne

1. Sur <https://dash.cloudflare.com>, va dans **Workers & Pages → stalak-site → Settings → Variables and Secrets**.
2. Pour l'environnement **Production**, ajoute ces valeurs avec le type **Secret** :

| Nom | Valeur | Obligatoire |
|---|---|---|
| `RESEND_API_KEY` | la clé `re_…` (étape 3) | oui |
| `PADDLE_API_KEY` | la clé `pdl_…apikey…` (étape 4.2-2) | oui |
| `PADDLE_WEBHOOK_SECRET` | la clé `pdl_ntfset_…` (étape 4.4) | oui |
| `AUTH_SECRET` | une longue phrase aléatoire (40 caractères ou plus) | conseillé |

   `AUTH_SECRET` renforce le chiffrement des codes de connexion en base. Une fois choisi, **ne le change plus** pendant que des codes sont en attente.
3. Ajoute les mêmes secrets pour l'environnement **Preview** si tu veux tester sur les adresses `…stalak-site.pages.dev`.
4. Vérifie que le `wrangler.toml` contient le bon Database ID (étape 2) et les réglages Paddle (étape 4.5).
5. Fusionne la branche `backend` dans `main` sur GitHub (ou demande-le à Claude). Cloudflare publie automatiquement.
6. Vérifie que tout répond : ouvre <https://stalak.app/api/config>. Tu dois voir un texte qui commence par `{"paddle":{"environment":"sandbox",…`.

> Le module `src/account.js` doit aussi être ajouté à la page du site par `build_site.py`.
> C'est une petite modification à faire après la version anglaise (voir « Pour le développeur » plus bas).

---

## 6. Tester un abonnement (sandbox)

1. Sur le site, crée un compte (e-mail, mot de passe, puis le code reçu).
2. Lance le passage à Pro. Dans la fenêtre Paddle, utilise la carte de test **4242 4242 4242 4242**, avec n'importe quelle date future et le CVC `100`.
3. Quelques secondes plus tard, le compte passe en Pro. Tu peux le vérifier sur `https://stalak.app/api/me` : la réponse doit contenir `"plan":"pro"`.
4. Teste « Gérer mon abonnement » : le lien ouvre l'espace client Paddle. Résilie depuis cet espace.
   Le compte **reste Pro jusqu'à la fin de la période payée**, puis repasse en Free automatiquement.
5. Dans Paddle, **Developer tools → Notifications → (ta destination) → Logs** affiche chaque envoi.
   Un code 200 veut dire que l'envoi est arrivé. Un code 401 veut dire que la clé secrète du webhook est fausse.

---

## 7. Passer aux vrais paiements (production)

1. Crée le compte **live** sur <https://vendors.paddle.com>. Remplis l'identité de l'entreprise et les coordonnées bancaires, et demande la **vérification du site** (*Website approval*) pour `stalak.app`.
   Paddle vérifie que le site a des mentions légales, une politique de confidentialité, des CGV ou conditions d'utilisation, une politique de remboursement et des prix visibles. Il faudra donc ajouter les CGV et une page de tarifs.
2. Une fois le compte validé, refais les étapes **4.1 à 4.4** dans le compte live. Les identifiants y sont différents : `live_…` et `pdl_live_apikey_…`.
3. Dans `wrangler.toml`, mets `PADDLE_ENV = "production"` ainsi que le nouveau `PADDLE_CLIENT_TOKEN` et les nouveaux `pri_…`.
4. Dans Cloudflare (étape 5), remplace `PADDLE_API_KEY` et `PADDLE_WEBHOOK_SECRET` par leurs versions live.
5. Fais un vrai achat avec ta carte, puis rembourse-le depuis Paddle.

### 7.1 Les abonnements de test (audit du 30/10, migration 0009)
Chaque abonnement, paiement et remboursement garde son environnement Paddle (`env` = `sandbox` ou `production`). Le site ne
compte que ceux de l'environnement de `PADDLE_ENV` : **dès que tu passes en production, les abonnements de test ne donnent
plus rien et quittent le tableau de bord**. Rien à faire de plus. Pour les effacer vraiment (facultatif), colle dans la console
D1, après avoir fait une copie (étape 15.3) :

    DELETE FROM subscriptions WHERE env = 'sandbox';
    DELETE FROM payments WHERE env = 'sandbox';
    DELETE FROM refunds WHERE env = 'sandbox';
    UPDATE users SET paddle_customer_id = NULL;

(La dernière ligne oublie les clients Paddle de test ; les vrais clients sont enregistrés à nouveau au premier achat réel.)

Liste de contrôle du passage en production, dans cet ordre, le même jour :
1. migration 0009 appliquée (déjà fait si cette version est en ligne) ;
2. dans `wrangler.toml` (et dans `workers/cloud-cleanup/wrangler.toml`) : `PADDLE_ENV = "production"`, le jeton `live_…`, les
   4 prix réels ; vider `PADDLE_PRICES_OLD` et les 2 anciens prix en euros (ils sont de test) ;
3. dans Cloudflare : `PADDLE_API_KEY` et `PADDLE_WEBHOOK_SECRET` live (les deux en même temps que la publication) ;
4. publier, puis faire un vrai achat de 7,99 $ et le rembourser ; vérifier le tableau de bord (« paiements réels ») ;
5. dans Paddle (*Developer tools → Notifications*), activer l'e-mail en cas d'échec de livraison du webhook.

La suppression d'un compte n'est plus bloquée si Paddle répond qu'un abonnement est inconnu ou déjà arrêté : le compte est
supprimé et tu reçois une alerte pour vérifier l'abonnement dans Paddle. Si Paddle ne répond pas, rien n'est supprimé et la
personne réessaie (personne ne continue de payer sans le savoir).

### 7.2 Rappel annuel aux abonnés mensuels
Les conditions anglaises (`/terms`, « Reminders ») annoncent un e-mail de rappel une fois par an aux abonnés **mensuels**.
Le site l'envoie seul : chaque jour, un abonnement mensuel actif depuis un an (ou rappelé il y a un an) reçoit un e-mail
(formule, prix par mois, comment l'arrêter), en anglais ou en français selon la langue du compte. Les annuels reçoivent
l'e-mail de renouvellement de Paddle. Le rappel part avec la tâche du jour (Worker `workers/cloud-cleanup`, ou à défaut
depuis le site, au plus toutes les 6 heures). Pour le Worker, redéploie-le une fois avec cette version (il a reçu les prix
Paddle dans son `wrangler.toml`).

---

## 8. Connexion avec Google, Apple et Microsoft (facultatif)

Les boutons « Continuer avec Google », « Continuer avec Apple » et « Continuer avec Microsoft » n'apparaissent sur le site
**que lorsque leurs clés sont enregistrées dans Cloudflare**. Tu peux donc les activer un par un, quand tu veux.
Tant que rien n'est configuré, le site marche normalement avec l'e-mail et le mot de passe.

Pour chacun, l'idée est la même : tu crées une « application » chez Google, Microsoft ou Apple, tu lui donnes l'adresse de retour
de Stalak, et tu recopies deux ou quatre identifiants dans Cloudflare (étape 8.4).

Les adresses de retour (*redirect URI*) à recopier **exactement** :

| Service | Adresse de retour |
|---|---|
| Google | `https://stalak.app/api/auth/oauth/google/callback` |
| Microsoft | `https://stalak.app/api/auth/oauth/microsoft/callback` |
| Apple | `https://stalak.app/api/auth/oauth/apple/callback` |

### 8.1 Google (gratuit, environ 15 minutes)

1. Va sur <https://console.cloud.google.com> et connecte-toi avec le compte Google de Stalak.
2. En haut à gauche, clique sur le sélecteur de projet, puis **Nouveau projet**. Nom : `Stalak`. Clique sur **Créer**, puis sélectionne ce projet.
3. Menu ☰ → **API et services** → **Écran de consentement OAuth** (la page s'appelle aussi **Google Auth Platform**). Clique sur **Commencer** :
   - Nom de l'application : `Stalak` ; adresse e-mail d'assistance : ton adresse.
   - Audience : **Externe**.
   - Coordonnées : ton adresse. Accepte le règlement, puis **Créer**.
4. Dans **Branding** (Image de marque) :
   - Page d'accueil : `https://stalak.app`
   - Règles de confidentialité : `https://stalak.app/privacy`
   - Conditions d'utilisation : `https://stalak.app/terms`
   - Domaines autorisés : ajoute `stalak.app`. Enregistre.
   - Ne mets **pas** de logo pour l'instant : un logo oblige Google à vérifier l'application (plusieurs jours). Sans logo, c'est immédiat.
5. Dans **Audience**, clique sur **Publier l'application** puis confirme : le statut passe à **En production**.
   (En « Test », seules les adresses ajoutées à la main pourraient se connecter.) Stalak ne demande que le nom, l'e-mail et la photo :
   ce sont des autorisations « non sensibles », Google ne demande pas de vérification.
6. Dans **Clients**, clique sur **Créer un client** :
   - Type d'application : **Application Web**. Nom : `Stalak site`.
   - Origines JavaScript autorisées : `https://stalak.app`
   - URI de redirection autorisés : `https://stalak.app/api/auth/oauth/google/callback`
   - Clique sur **Créer**.
7. Une fenêtre affiche l'**ID client** (`…apps.googleusercontent.com`) et le **Code secret du client** (`GOCSPX-…`).
   Copie les deux tout de suite (ou clique sur **Télécharger le JSON**) : le code secret ne sera plus affiché ensuite.
   → `GOOGLE_CLIENT_ID` et `GOOGLE_CLIENT_SECRET` (étape 8.4).

### 8.2 Microsoft (gratuit, environ 15 minutes)

Les comptes Microsoft personnels (Outlook, Hotmail, Live, Xbox) et les comptes d'entreprise ou d'école peuvent se connecter.

1. Va sur <https://entra.microsoft.com> et connecte-toi avec un compte Microsoft.
   Si on te dit que ton compte n'a pas d'annuaire (*tenant*), crée d'abord un compte Azure gratuit sur <https://azure.microsoft.com/free>
   avec le même compte, puis reviens.
2. Menu de gauche : **Identité** → **Applications** → **Inscriptions d'applications** → **Nouvelle inscription** :
   - Nom : `Stalak`
   - Types de comptes pris en charge : **Comptes dans un annuaire d'organisation (tout annuaire Microsoft Entra ID - multilocataire) et comptes Microsoft personnels (par exemple, Skype, Xbox)**.
   - URI de redirection : plateforme **Web**, adresse `https://stalak.app/api/auth/oauth/microsoft/callback`
   - Clique sur **S'inscrire**.
3. Sur la page **Vue d'ensemble**, copie l'**ID d'application (client)** (une suite du type `xxxxxxxx-xxxx-…`). → `MICROSOFT_CLIENT_ID`
4. **Certificats et secrets** → **Secrets client** → **Nouveau secret client**. Description : `Stalak site` ; expiration : **24 mois**. Clique sur **Ajouter**.
   Copie tout de suite la colonne **Valeur** (pas l'« ID du secret ») : elle ne sera plus affichée. → `MICROSOFT_CLIENT_SECRET`
   ⚠️ Note dans ton agenda la date d'expiration : il faudra créer un nouveau secret avant, et le remplacer dans Cloudflare.
5. **Configuration du jeton** → **Ajouter une revendication facultative** → type **ID** → coche `email` et `xms_edov` → **Ajouter**
   (si une case « Activer l'autorisation Microsoft Graph email » apparaît, coche-la).
   Pourquoi : pour les comptes d'entreprise, Microsoft ne garantit pas toujours l'adresse e-mail. Stalak n'accepte l'adresse d'un compte
   d'entreprise que si Microsoft confirme qu'elle appartient bien à l'entreprise (`xms_edov`). Les comptes personnels sont toujours acceptés.
6. **Personnalisation et propriétés** (Branding) : URL de la page d'accueil `https://stalak.app`, conditions `https://stalak.app/terms`,
   confidentialité `https://stalak.app/privacy`. Enregistre.
   Tant que l'éditeur n'est pas « vérifié », Microsoft affiche « non vérifié » sur sa page de consentement pour les comptes d'entreprise.
   Ce n'est pas bloquant. La vérification (*Publisher verification*) demande un compte Microsoft Partner : à faire plus tard si besoin.

Réglage facultatif `MICROSOFT_TENANT` : `common` par défaut (tous les comptes). `consumers` = seulement les comptes personnels,
`organizations` = seulement les comptes d'entreprise.

### 8.3 Apple (payant : Apple Developer Program, 99 $ par an)

« Se connecter avec Apple » demande un abonnement au **Apple Developer Program** (<https://developer.apple.com/programs/>),
à prendre au nom de la personne ou de l'entreprise qui publie Stalak. L'inscription peut prendre de quelques heures à quelques jours.

Une fois le compte actif, va sur <https://developer.apple.com/account> → **Certificates, Identifiers & Profiles**.

1. **Ton Team ID** : il est affiché en haut à droite de la page (10 caractères, par exemple `A1B2C3D4E5`), et dans **Membership details**. → `APPLE_TEAM_ID`
2. **L'App ID** : **Identifiers** → bouton **+** → **App IDs** → **Continue** → type **App** → **Continue**.
   - Description : `Stalak` ; Bundle ID : **Explicit**, `app.stalak`
   - Dans la liste **Capabilities**, coche **Sign In with Apple**. Clique sur **Continue**, puis **Register**.
3. **Le Services ID** (c'est l'identifiant du site) : **Identifiers** → **+** → **Services IDs** → **Continue**.
   - Description : `Stalak web` ; Identifier : `app.stalak.web` → **Continue** → **Register**.
   - Ouvre ce Services ID dans la liste, coche **Sign In with Apple**, puis clique sur **Configure** à côté :
     - Primary App ID : `app.stalak`
     - Domains and Subdomains : `stalak.app`
     - Return URLs : `https://stalak.app/api/auth/oauth/apple/callback`
     - **Next** → **Done** → **Continue** → **Save**.
   - → `APPLE_CLIENT_ID` = `app.stalak.web`
4. **La clé** : **Keys** → **+**. Key Name : `Stalak Sign in with Apple`. Coche **Sign In with Apple**, clique sur **Configure**,
   choisis `app.stalak` comme Primary App ID, **Save** → **Continue** → **Register**.
   - Clique sur **Download** : tu obtiens un fichier `AuthKey_XXXXXXXXXX.p8`. **Il ne peut être téléchargé qu'une fois** : garde-le en lieu sûr.
   - Note le **Key ID** (10 caractères, aussi dans le nom du fichier). → `APPLE_KEY_ID`
   - Ouvre le fichier `.p8` avec un éditeur de texte (TextEdit, Bloc-notes) et copie **tout** son contenu, lignes
     `-----BEGIN PRIVATE KEY-----` et `-----END PRIVATE KEY-----` comprises. → `APPLE_PRIVATE_KEY`
5. **Les e-mails vers les adresses masquées** : avec Apple, l'utilisateur peut cacher son adresse. Stalak reçoit alors une adresse
   du type `xxxx@privaterelay.appleid.com`, qui fait suivre les e-mails… seulement s'ils viennent d'un expéditeur déclaré.
   Dans **Certificates, Identifiers & Profiles** → **Services** → **Sign in with Apple for Email Communication** → **Configure** :
   ajoute le domaine `stalak.app` et l'adresse `login@stalak.app`, puis enregistre. Apple vérifie le SPF du domaine (déjà réglé pour Resend à l'étape 3).
   Sans cette étape, les codes envoyés à ces adresses (mot de passe oublié) n'arriveraient pas.

Bon à savoir : Apple ne donne le prénom et le nom **qu'à la toute première connexion**. Stalak les enregistre comme pseudo à ce moment-là.
Le « secret » demandé par Apple n'est pas fixe : Stalak le fabrique et le signe lui-même à chaque connexion avec la clé `.p8`.

### 8.4 Recopier les clés dans Cloudflare

1. <https://dash.cloudflare.com> → **Workers & Pages** → **stalak-site** → **Settings** → **Variables and Secrets**.
2. Pour l'environnement **Production**, clique sur **Add** pour chaque ligne ci-dessous, avec le type **Secret** (même pour les identifiants qui ne sont pas secrets : c'est plus simple) :

| Nom | Valeur | Pour |
|---|---|---|
| `GOOGLE_CLIENT_ID` | l'ID client `…apps.googleusercontent.com` (8.1-7) | Google |
| `GOOGLE_CLIENT_SECRET` | le code secret `GOCSPX-…` (8.1-7) | Google |
| `MICROSOFT_CLIENT_ID` | l'ID d'application (client) (8.2-3) | Microsoft |
| `MICROSOFT_CLIENT_SECRET` | la **Valeur** du secret client (8.2-4) | Microsoft |
| `MICROSOFT_TENANT` | facultatif : `common` (par défaut), `consumers` ou `organizations` | Microsoft |
| `APPLE_CLIENT_ID` | le Services ID, `app.stalak.web` (8.3-3) | Apple |
| `APPLE_TEAM_ID` | le Team ID (8.3-1) | Apple |
| `APPLE_KEY_ID` | le Key ID (8.3-4) | Apple |
| `APPLE_PRIVATE_KEY` | tout le contenu du fichier `.p8` (8.3-4) | Apple |

3. Les nouveaux réglages ne s'appliquent qu'à la **prochaine mise en ligne** : dans **Deployments**, ouvre le dernier déploiement et clique sur **Retry deployment**
   (ou publie n'importe quelle modification).
4. Vérifie sur <https://stalak.app/api/config> : la ligne `"auth":{"providers":[…]}` doit lister `"google"`, `"microsoft"` et/ou `"apple"`.
   Un service n'apparaît que si **toutes** ses clés sont là (Apple : les quatre).
5. Essaie chaque bouton sur le site, en navigation privée.

En cas de problème, le site revient avec un message (« La connexion n'a pas marché ») et le détail technique est dans
**Workers & Pages → stalak-site → Functions → Real-time logs** (lignes `[stalak] oauth …`). Les causes habituelles :
adresse de retour mal recopiée (une lettre ou un `/` de trop), secret expiré (Microsoft) ou mauvais Team ID / Key ID (Apple).

---

## 9. Ce qu'il ne faut pas faire

- Ne jamais mettre une clé **secrète** (`re_…`, `pdl_…apikey…`, `pdl_ntfset_…`, `AUTH_SECRET`, `GOCSPX-…`, le secret Microsoft, le fichier `.p8` d'Apple) dans `wrangler.toml`, dans le code ou dans un message public.
  Seuls le jeton client (`test_…` ou `live_…`) et les `pri_…` sont publics.
- Si une clé a fuité, révoque-la dans Resend, Paddle, Google, Microsoft ou Apple, crées-en une nouvelle et mets-la à jour dans Cloudflare.

---

## 10. Paroles automatiques (Stalak Pro, Cloudflare Workers AI)

« Transcription auto » (étape 3 Paroles) envoie le son du passage choisi, découpé en morceaux de 30 s au plus
(WAV mono 16 kHz), à `POST /api/lyrics/transcribe`, qui le fait écrire par le modèle Whisper
`@cf/openai/whisper-large-v3-turbo` de **Cloudflare Workers AI** et renvoie les mots avec leurs temps.

1. Rien à créer : `wrangler.toml` contient déjà `[ai] binding = "AI"`, la mise en ligne branche Workers AI tout seul.
   (Si le déploiement refuse ce réglage : **Workers & Pages → stalak-site → Settings → Bindings → Add → Workers AI**,
   nom de variable `AI`, puis redéployer.)
2. Colle une fois `migrations/0004_lyrics_usage.sql` dans la console D1 (**Execute**), comme les autres migrations.
3. Coût : 10 000 « neurons » gratuits par jour pour tout le compte Cloudflare, soit environ 210 minutes de son par jour
   (46,63 neurons par minute de son, 0,0005 $ la minute). Au-delà, il faut le forfait **Workers Paid** (5 $ / mois),
   sinon les transcriptions échouent jusqu'au lendemain (message « pas disponible pour le moment »).
4. Limites par compte Pro : 20 transcriptions et 90 minutes de son par jour (UTC), 8 minutes au plus par transcription ;
   300 requêtes par heure par connexion, 200 par heure par compte. Elles se règlent en haut de `functions/_lib/lyrics.js`.
   Le son n'est jamais gardé ; seule la table `lyrics_usage` compte transcriptions et secondes par jour.
5. Sans le binding `AI`, la route répond `503 ai_unavailable` et l'app affiche « pas disponible pour le moment ».

---

## 11. Sauvegarde en ligne (Stalak Creator Plus, stockage R2)

Chez un abonné Creator Plus, chaque projet entier (son, prises, paroles et leurs temps, montage, effets, format, style du texte)
**s'enregistre tout seul en ligne** (sauvegarde automatique, sans bouton, depuis le 30/10), puis se rouvre sur n'importe quel appareil
depuis la **Galerie** (menu du compte). Un petit indicateur en haut de la page dit « Enregistré ✓ » (« Enregistrement… »,
« Hors ligne », « Pas enregistré », « Espace plein »).
La Galerie montre les projets en grille, chacun avec sa couverture : une image du montage (300 px de large, 64 Ko au plus),
faite par la page quand le montage change (une fois par minute au plus) et rangée dans R2 à côté du projet (`u/<compte>/p/<projet>/cover`).

Comment la page enregistre (bloc compte de `src/app.js`, objet `AS`) : toutes les 4 s elle relit le projet ; s'il a changé et ne
bouge plus au passage suivant, elle envoie seulement ce qui a changé : les fichiers pas encore en ligne pour ce projet (chacun une
seule fois, reconnu par son empreinte), puis l'état du projet (petit JSON), et la couverture si le montage a changé. **Rien pendant
un export** : un envoi en cours s'arrête aussitôt et reprend après (les morceaux déjà envoyés restent). Après une erreur, nouvel
essai de plus en plus espacé (5 s → 2 min). Le premier envoi d'un projet donne son nom (« Exemple · 30 oct. 2026 ») ; les suivants
envoient `name: null`, ce qui garde un nom changé dans la Galerie. Avant d'ouvrir un autre projet, ce qui a changé est d'abord enregistré.
Le petit état du projet (JSON) est dans D1 ; le son et les vidéos sont dans **Cloudflare R2**, dans le bucket privé `stalak-media`.

| Règle | Valeur |
|---|---|
| Espace par compte | 100 Go en Creator Plus (son + prises + projets). Réglable avec la variable `CLOUD_QUOTA_BYTES` (en octets). Au-dessus (après un changement) : rien n'est effacé, les nouvelles sauvegardes attendent. |
| Taille d'un fichier | 4 Go au plus. Au-delà de 8 Mo, il est envoyé en morceaux de 8 Mo (envoi « multipart » de R2). |
| Projets | 200 au plus par compte, 64 fichiers au plus par projet. |
| Enregistrements | 900 par heure et par compte au plus (`429`), largement au-dessus d'une séance de montage (un toutes les 4 s au pire). Le tableau de bord compte les **nouveaux** projets, pas chaque enregistrement. |
| Fichier déjà envoyé | Pas renvoyé : chaque fichier a une empreinte (nom, taille, date, début et fin du fichier). |
| Coupure réseau | Chaque morceau est réessayé (6 fois, attente croissante) ; « Réessayer » reprend où l'envoi s'était arrêté. |
| Sans Creator Plus | Aucun accès : la Galerie affiche « La sauvegarde en ligne est réservée à Stalak Creator Plus » (bouton vers la page des formules). Un ancien abonné retrouve ses projets s'il reprend Creator Plus ; ils sont gardés (règle des 6 mois). |
| 6 mois | Un projet ni ouvert ni sauvegardé depuis 6 mois est supprimé avec ses fichiers, **après un e-mail de rappel** envoyé au moins 14 jours avant. Sans e-mail envoyé, rien n'est supprimé. |
| Suppression | Supprimer un projet efface ses fichiers R2 et sa couverture ; supprimer son compte efface tout (et arrête les envois en cours). |

### 11.1 Mise en route (à faire une fois)
1. **R2** : dans Cloudflare, **R2 Object Storage** (un moyen de paiement doit être enregistré, R2 a une offre gratuite de 10 Go-mois).
   Crée le bucket `stalak-media`, accès public **désactivé** (aucun domaine public, aucune « r2.dev URL »). C'est fait.
2. **Base** : dans la **Console** de la base D1 `stalak`, colle **tout** `migrations/0004_cloud_save.sql` et clique sur **Execute** (une seule fois),
   **avant** de publier cette version (sinon la page Compte et la sauvegarde répondent une erreur).
   Pour la Galerie (couvertures), colle de même `migrations/0007_project_covers.sql` (une ligne) **avant** de publier la version
   qui l'utilise : sans elle, la Galerie répond une erreur.
3. **Liaison** : `wrangler.toml` contient déjà
   ```toml
   [[r2_buckets]]
   binding = "MEDIA"
   bucket_name = "stalak-media"
   ```
   Cloudflare relie le bucket au site à la publication suivante. Vérifie ensuite <https://stalak.app/api/config> : `"cloudSave":true`.
   Pour couper la fonction, mets ces 3 lignes en commentaire : le site affiche alors « bientôt » à la place, rien d'autre ne change.
4. **Le rappel des 6 mois** : Pages Functions n'a pas de tâche planifiée. Trois façons, au choix (elles peuvent coexister) :
   - rien à faire : le site lance le nettoyage lui-même, au plus toutes les 6 heures, quand quelqu'un ouvre la Galerie ;
   - **conseillé** : le petit Worker planifié `workers/cloud-cleanup` (tous les jours à 3 h 17 UTC) :
     `npx wrangler deploy -c workers/cloud-cleanup/wrangler.toml`, puis `npx wrangler secret put RESEND_API_KEY -c workers/cloud-cleanup/wrangler.toml` ;
   - ou un service de cron externe qui appelle `POST https://stalak.app/api/cron/cloud-cleanup` avec l'en-tête
     `Authorization: Bearer <CRON_SECRET>` (secret `CRON_SECRET` de 16 caractères ou plus, à ajouter dans Cloudflare).
   Les e-mails partent de `login@stalak.app` (Resend). Sans `RESEND_API_KEY`, aucun rappel ne part, donc aucun projet n'est supprimé.

---

## 12. Assistant de la bulle d'aide (tout le monde, Cloudflare Workers AI)

Le glaçon en bas à droite répond aux questions sur Stalak. Sur claude.ai, c'est Claude ; sur stalak.app, c'est la route
`POST /api/help/chat`, qui fait écrire la réponse par le modèle `@cf/google/gemma-4-26b-a4b-it` de **Workers AI**
(le même branchement `AI` que les paroles automatiques). Ce que l'assistant sait est dans `functions/_lib/help-guide.js`
(à mettre à jour, comme `HELP_GUIDE` dans `src/app.js`, quand un bouton, un prix ou une règle change).

1. **Rien à créer** : pas de clé, pas de migration. Ça marche dès la mise en ligne.
2. **Coût** : environ 50 neurons par question (70 au plus). La « réflexion » de Gemma 4 est coupée (`enable_thinking: false`) : sinon elle mangeait
   la place de la réponse, qui arrivait vide (1 fois sur 3 en ligne). Une réponse vide est redemandée une fois ; ce deuxième essai compte
   dans les 60 du jour. Pour garder le quota gratuit des paroles, l'aide s'arrête après
   **60 questions par jour pour tout le site** (le visiteur voit « l'assistant fait une pause, réessaie demain » et l'adresse e-mail).
   Pour changer ce nombre : variable `HELP_DAILY_MAX` dans `wrangler.toml` (`[vars]`). 0 = assistant coupé.
   Avec le forfait Workers payant (5 $ / mois), on peut le monter sans souci (1 000 questions ≈ 0,55 $).
3. **Limites par connexion** : 15 questions par 10 minutes, 60 par jour.
4. **Changer de modèle** (facultatif) : variable `HELP_MODEL`, un nom de modèle Workers AI qui commence par `@cf/`.
5. **Vie privée** : la question, les derniers messages et quelques infos sur l'écran partent chez Workers AI ; rien n'est gardé,
   seuls des compteurs servent aux limites. La politique de confidentialité le dit.

---

## 13. Ton tableau de bord privé (admin.stalak.app) et « Parler à un humain »

Le tableau de bord (refait le 1/11) est rangé en 6 onglets, avec la période au choix (7 j, 30 j, 90 j, tout) et chaque chiffre
expliqué en une phrase : **Aujourd'hui** (en direct, visites, inscriptions, vidéos exportées, abonnés, revenu, messages),
**Utilisateurs** (carte du monde des comptes et des visites par pays, inscriptions par jour, e-mail ou Google, appareils,
langues, provenance `?ref=` / Google / TikTok…, comptes et visites qui reviennent, derniers inscrits), **Argent** (abonnés par
formule, revenu mensuel, encaissé, nouveaux abonnés, désabonnements, remboursements), **Entonnoir** (visite → export → offre
Pro → formules → paiement, avec les taux, exports ratés et pourquoi, pubs), **Messages** (« Parler à un humain ») et **Santé du
serveur** (erreurs, limites du jour : e-mails de code, IA, paroles auto, stockage). Les chiffres des paiements de test (Paddle
sandbox) sont marqués **TEST**.
**Pays** : seul le pays donné par Cloudflare (2 lettres) est gardé, à l'inscription et sur les visites ; jamais l'adresse IP
ni la ville (migration `0010_dashboard.sql`). « Visites de retour » : la page dit seulement oui / non (la date de la dernière
visite reste dans le navigateur, `localStorage` « stalak:lastDay »).
**Version 3 (5/11)** : un menu ☰ (facile au doigt) remplace les onglets ; la page qui s'ouvre en premier est **Accueil** (6 grosses
cartes : argent gagné ce mois-ci net de Paddle, estimé, et prochain versement — Paddle verse vers le 15 du mois suivant dès 100 $,
sinon le solde est reporté —, abonnés, visiteurs et comptes d'aujourd'hui avec une flèche verte ou rouge par rapport à hier,
d'où viennent les gens sur 7 jours, alertes ou « Tout va bien ✅ ») ; une page **Nouveaux comptes** (une ligne par compte : date,
pseudo — ou « — » — et e-mail (5/11), pays, provenance en mots simples, formule actuelle ; l'e-mail n'apparaît que sur cette page, jamais sur l'Accueil, dans Telegram ni dans la démo) ; la carte devient un **globe 3D** (tourner au doigt / à la souris,
pincer ou + / − pour zoomer, toucher un pays). Les boutons 7 j / 30 j / 90 j / Tout n'apparaissent que sur les pages où ils
servent. Un petit « ? » à côté de chaque chiffre affiche sa phrase d'explication.
**Provenance d'un compte** (migration `0011_signup_source.sql`) : à la première visite, la page garde dans le navigateur
(`localStorage` « stalak:src ») d'où vient la personne (`?ref=`, `utm_source`, TikTok / Instagram / YouTube / Google…, nom de
l'annuaire, ou seulement le nom du site d'origine) ; à l'inscription, elle l'envoie une fois (`POST /api/account/source`, dans
l'heure qui suit la création du compte) dans `users.signup_source`.
**Démo** : sur chaque maquette, `https://<branche-avec-tirets>.stalak-site.pages.dev/admin-demo/` montre le tableau de bord avec
de **fausses données** (aucune requête au serveur). Elle n'existe ni sur stalak.app ni sur admin.stalak.app. Les fausses données
se régénèrent avec `node tools/admin_demo_data.mjs`.
Il est à `https://admin.stalak.app/admin/`, réservé à ton e-mail par **Cloudflare Access**. Le serveur vérifie lui-même,
à chaque requête, la signature d'Access, l'adresse `admin.stalak.app` et ton e-mail : ailleurs (stalak.app, pages.dev),
ces pages n'existent pas. Tant que les 2 secrets de l'étape 13.4 manquent, le tableau de bord est éteint.

### 13.1 La base (avant de publier)
Dans la **Console** de la base D1 `stalak`, colle **tout** `migrations/0006_admin_support.sql` et clique sur **Execute** (une seule fois).
Pour le nouveau tableau de bord (1/11) : colle de même **tout** `migrations/0010_dashboard.sql` (7 colonnes vides) **avant** de publier.
Pour la version 3 (5/11) : colle de même **tout** `migrations/0011_signup_source.sql` (1 colonne vide) **avant** de publier.
Pour l'e-mail de remerciement (5/11) : colle de même **tout** `migrations/0012_thanks_mail.sql` (1 colonne, et les clients déjà abonnés marqués) **avant** de publier.
Pour « Heure par heure » (5/11) : colle de même **tout** `migrations/0013_hourly_counts.sql` (1 petite table) **avant** de publier.
Pour « Combien de vidéos par personne » (5/11) : colle de même **tout** `migrations/0015_video_counts.sql` (1 petite table) **avant** de publier.
Pour l'audit du 6/11 : colle de même **tout** `migrations/0016_thanks_mail_id.sql` (1 colonne vide) **avant** de publier.
Pour le rapport du 7/11 : colle de même **tout** `migrations/0017_email_optins.sql` (1 petite table) **avant** de publier.

### 13.2 L'adresse admin.stalak.app
**Workers & Pages → stalak-site → Custom domains → Set up a custom domain** → `admin.stalak.app` → **Continue** → **Activate domain**.
Cloudflare crée l'enregistrement DNS tout seul. (Ne visite pas encore l'adresse : fais d'abord 13.3.)

### 13.3 Cloudflare Access (gratuit jusqu'à 50 personnes)
**Déjà fait le 27/10** : Zero Trust Free, équipe `small-band-a6ef` (`https://small-band-a6ef.cloudflareaccess.com`, déjà dans
`wrangler.toml`), application Access « admin » sur `admin.stalak.app`, code par e-mail pour le propriétaire seul.
Il reste à copier son AUD : **Zero Trust → Access controls → Applications → admin → Configure → Additional settings →
Application Audience (AUD) Tag**. Pour refaire ailleurs :
1. Dans le tableau de bord Cloudflare, ouvre **Zero Trust**. La première fois : choisis un **nom d'équipe** (par exemple `stalak`),
   puis l'offre **Free**. Cloudflare demande un moyen de paiement même pour l'offre gratuite, sans rien prélever.
   Ton adresse d'équipe sera `https://<nom-d-équipe>.cloudflareaccess.com` (visible dans **Settings**).
2. **Access** (ou **Access controls**) → **Applications** → **Add an application** → **Self-hosted** :
   - nom : `Stalak admin` ; durée de session : `24 hours` ;
   - domaine : sous-domaine `admin`, domaine `stalak.app`, chemin vide ;
   - règle (**policy**) : nom `Moi seul`, action **Allow**, sélecteur **Emails**, valeur : ton adresse e-mail ;
   - méthode de connexion : **One-time PIN** (un code envoyé à ton e-mail). Elle est active par défaut
     (**Settings → Authentication → Login methods**).
   Enregistre.
3. Ouvre l'application (**Configure**) → **Additional settings** (ou **Overview**) : copie l'**Application Audience (AUD) Tag**.

### 13.4 Les réglages, dans Cloudflare
**Workers & Pages → stalak-site → Settings → Variables and Secrets**, environnement **Production**, type **Secret** :

| Nom | Valeur |
|---|---|
| `ACCESS_AUD` | l'AUD Tag de l'application « admin » (13.3) |
| `ADMIN_EMAILS` | ton adresse e-mail (plusieurs : séparées par des virgules) |
| `SUPPORT_EMAIL` (facultatif) | où recevoir les nouveaux messages ; par défaut `contact@stalak.app` (qui arrive sur ton Gmail) |

`ADMIN_HOST = "admin.stalak.app"` et `ACCESS_TEAM_DOMAIN` (l'adresse de l'équipe) sont déjà dans `wrangler.toml`. Les réglages s'appliquent à la publication suivante.

### 13.5 Paddle : les remboursements
Pour que les remboursements comptent dans le revenu : Paddle → **Developer tools → Notifications** → ta destination →
coche aussi `adjustment.created` et `adjustment.updated`, puis enregistre. (Le revenu part de la mise en ligne de cette version :
les paiements d'avant ne sont pas rattrapés.)

### 13.6 Facultatif : arriver directement sur le tableau de bord
**stalak.app → Rules → Redirect Rules → Create rule** : si le nom d'hôte est `admin.stalak.app` et le chemin est `/`,
rediriger (302) vers `https://admin.stalak.app/admin/`. Sinon, garde le favori `https://admin.stalak.app/admin/`.

### 13.6 bis Une notification sur ton téléphone à chaque vente (Telegram)
Le site t'envoie un message **Telegram** : « 💸 Nouvel abonné Creator Plus » avec « 14,99 $ / mois · 🇺🇸 États-Unis » (un seul par
achat), et un message **silencieux** « Abonnement Pro annulé / Fin le 3 décembre. » (un par abonnement). Jamais l'e-mail ni le nom
du client. Si Telegram ne répond pas (3 s au plus), rien n'est bloqué : le compte passe quand même en Pro.
1. Dans Telegram, écris à **@BotFather** : `/newbot`, choisis un nom (ex. « Stalak ventes ») et un identifiant finissant par `bot`.
   BotFather te donne une **clé** (`123456789:AA…`) : elle est **secrète**.
2. Cloudflare → Workers & Pages → `stalak-site` → *Settings → Variables and Secrets* → *Add* → type **Secret**, nom
   `TELEGRAM_BOT_TOKEN`, valeur : cette clé. Le Chef de projet publie (ou tu cliques *Deploy* : un nouveau secret sert au
   déploiement suivant).
3. Dans Telegram, ouvre ton bot (le lien `t.me/…` donné par BotFather) et envoie **/start**.
4. Dans les 15 minutes : tableau de bord → onglet **Santé du serveur** → **Relier mon Telegram**. Le serveur retrouve ta
   discussion (seulement une discussion privée qui a envoyé /start, et refuse si plusieurs personnes l'ont fait) ; un message
   « ✅ Stalak est relié » arrive dans Telegram.
5. **Envoyer une notif de test** : ton téléphone sonne. **Délier** arrête les messages.
**ntfy** reste possible en plus : remplis le secret `NTFY_TOPIC` (nom de canal long et impossible à deviner) ; vide = pas utilisé.
(Le tableau de bord n'existe que sur admin.stalak.app : ces boutons ne marchent pas sur une maquette.)

### 13.6 ter Un e-mail de remerciement à chaque nouvel abonné (5/11)
Environ **3 heures** après un nouvel abonnement réel (Pro ou Creator Plus, mensuel ou annuel), le client reçoit un e-mail simple,
sans mise en page, de **« 99sayso de Stalak »** (`99sayso@stalak.app`), dans la langue de son compte, qui le remercie et lui pose
3 questions. Ses réponses vont à **contact@stalak.app** (ta boîte Gmail). Même déclencheur que la notif Telegram (jamais pour un
renouvellement) ; jamais pour un paiement de test (sandbox) ; **une seule fois par personne** : par compte (`users.thanked_at`) et
par adresse e-mail (une empreinte de l'adresse, gardée même si le compte est supprimé puis recréé). Les clients qui avaient déjà
un abonnement réel quand la migration 0012 a été appliquée ne le reçoivent jamais (tu leur écris toi-même).
L'envoi passe par Resend, programmé 3 heures plus tard (`scheduled_at`) ; il part après la réponse à Paddle et ne peut jamais
bloquer le paiement. Si Resend ne répond pas, le prochain message de Paddle pour le même achat réessaie.
Pour le voir : tableau de bord → **Santé du serveur** → « M'envoyer l'e-mail de remerciement » (tout de suite, à ton adresse,
une fois en français avec Creator Plus pour un an, une fois en anglais avec Stalak Pro au mois). Le texte est dans `functions/_lib/thanks.js`.

### 13.6 quater « Heure par heure » (5/11)
Menu ☰ → **Heure par heure** : une ligne par heure (0 h–1 h … 23 h–0 h) avec les visites (la barre), les comptes créés, les
vidéos exportées et les nouveaux abonnements ; l'heure qui a le plus de visites est mise en avant (« 🔥 Le plus de monde : … »).
Période : Aujourd'hui (depuis minuit dans la ville choisie) / 7 j / 30 j (la **moyenne** d'une journée). Bouton 🇫🇷 Paris /
🇺🇸 New York (heure d'été et d'hiver comprises ; le choix est retenu sur l'appareil).
Les visites, les comptes et les abonnements avaient déjà leur heure. Les **exports** n'avaient qu'un total par jour : ils sont
maintenant aussi comptés par heure (table `hourly_counts`, migration 0013, anonyme, effacée après 90 jours), donc seulement
**à partir de la mise en ligne** (la page le dit).

### 13.6 quinquies « Combien de vidéos par personne » (5/11)
Tableau de bord → Du visiteur à l'abonné → carte **🎬 Combien de vidéos par personne** (7 j / 30 j) : la part des gens qui font
1, 2, 3 vidéos ou plus dans la journée, la part d'iPhone (depuis le 6/11, plus de pub : la partie « vidéos propres via la pub » n'est plus affichée), et une phrase de
conclusion. « Personne » = le numéro au hasard que la page crée à chaque ouverture (`vid`, déjà envoyé pour les visites) : il est
maintenant joint aux évènements `export_ok` et `ad_ok` (table `video_counts`, migration 0015 : jour, numéro, nombre, iPhone oui/non ;
ni compte, ni e-mail, ni IP ; effacé après 90 jours). Si la personne recharge la page, elle compte pour deux.
Ton compte (`ADMIN_EMAILS`) et ceux des agents de test ne sont pas comptés : mets leurs adresses, séparées par des virgules, dans la
variable **`STATS_EXCLUDE_EMAILS`** (Cloudflare → Settings → Variables, pas secrète). Pour ça, la page envoie sa session avec ces
deux évènements ; le serveur la lit seulement pour cette vérification et ne la garde pas.

### 13.7 Vérifier
- `https://admin.stalak.app/admin/` : Cloudflare demande ton e-mail, envoie un code, puis le tableau de bord s'affiche.
- `https://stalak.app/admin/` : « Not found ».
- Sur stalak.app, ouvre le glaçon → **Parler à un humain** → écris un message avec ton autre adresse e-mail :
  il apparaît dans le tableau de bord, et un e-mail « Stalak : nouveau message » arrive sur contact@stalak.app.

### Comment marche « Parler à un humain » (Stalak Pro)
- Réservé à **Stalak Pro** (décision du 27/10). Sans Pro, déconnecté ou gratuit, le bouton du glaçon affiche
  « Réservé à Stalak Pro », un bouton vers la page Pro (`acctOpen('support')`) et l'adresse contact@stalak.app.
  Le serveur l'impose : créer une conversation ou y écrire demande une session d'un compte Creator Plus (offre du 30/10 au soir) (`401` / `403 pro_required`),
  et écrire demande que la conversation soit celle de ce compte (`404` sinon).
- Un ex-Pro ne peut plus écrire, mais garde les réponses déjà reçues (lecture par le jeton de la conversation, sur son appareil).
- Les réponses par e-mail vont à l'adresse du compte, annoncées « sous 24 h ». Badge « Pro » / « ex-Pro » / « invité » sur
  chaque conversation du tableau de bord.
- Interrupteur **Je suis disponible** allumé **et** tableau de bord ouvert (moins de 3 minutes) : le glaçon propose le direct
  et tu réponds en direct.
- Sinon : la réponse partira par e-mail « sous 24 h », et tu reçois un e-mail pour chaque nouvelle conversation
  (au plus un par conversation toutes les 15 minutes, 50 par jour).
- Ta réponse part par e-mail si le visiteur n'est plus sur la page (sa page ne l'a pas récupérée en 20 s), avec
  `contact@stalak.app` en adresse de réponse. Le menu « Par e-mail » : *si absent* (par défaut), *toujours*, *jamais*.
- La conversation reste sur l'appareil du visiteur 30 jours : il retrouve tes réponses en rouvrant le glaçon.
- Effacement : 6 mois après le dernier message, avec le compte, ou avec le bouton **Supprimer** du tableau de bord.
- Limites : 5 nouvelles conversations par heure et 20 par jour par connexion, 200 par jour pour le site ; messages de 2 000 caractères.

### Les visites
Chaque page ouverte envoie un signe de vie par minute (un nombre au hasard, sans cookie ni IP). « En direct » = vu dans les
2 dernières minutes. Une page rechargée compte comme une nouvelle visite. Coût : 1 écriture D1 et 1 requête par minute et par
page ouverte (offre gratuite : 100 000 de chaque par jour, soit environ 1 600 heures de visite par jour).
L'audience détaillée (pays, appareils) reste dans **Web Analytics**.

---

## 14. Les formules : Gratuit + Stalak Pro + Stalak Creator Plus (offre du 30/10/2026 au soir)

Ce que débloque chaque formule est dans **un seul tableau** : `functions/_lib/entitlements.js` (`FEATURES` : fonction → plus
petite formule ; `LIMITS` : chiffres par formule). La page le reçoit avec `/api/me` (`entitlements.features`) et demande
`acctHas('clip')`… ; le serveur demande `requirePlan(env, user, 'cloud')`.

| Formule | Prix (dollars, Paddle convertit et ajoute la TVA) | Ce qu'elle ajoute |
|---|---|---|
| Gratuit | 0, sans compte obligatoire | montage illimité, paroles en phrases entières taille M, 3 filtres ; filigrane (ajouté par l'app) qu'une pub récompensée enlève pour une vidéo |
| Pro | 7,99 $/mois ou 49,99 $/an | `nowm` (ni pub ni filigrane), `clip`, `fx` (effets premium), `text` (mot par mot, karaoké, toutes les tailles), `filters`, `lyrics` (20 par jour) |
| Creator Plus | 14,99 $/mois ou 99,99 $/an | `pack5` / `pack10` / `pack30` (générateur de packs), `cloud` (100 Go), `human`, paroles auto 60 par jour |

La vidéo gratuite du jour, l'e-mail de rappel et la fin de 3 s sont abandonnés. Les anciens prix restent reconnus pour leurs
abonnés (ils gardent leur prix) : Pro en euros (9,99 € / 79 € et 10,99 € / 109 €) et Basic → `pro`, Max → `creator`
(`PADDLE_PRICE_MONTH` / `PADDLE_PRICE_YEAR` et `PADDLE_PRICES_OLD` dans `wrangler.toml`). Seuls les 4 nouveaux prix se vendent.

### 14.1 La base (avant de publier)
Dans la **Console** de la base D1 `stalak`, colle **tout** `migrations/0008_plans.sql` et clique sur **Execute** (une fois).
Elle ajoute 3 colonnes vides à `subscriptions` : rien d'existant ne change.

### 14.2 Paddle
Les 4 prix sandbox (créés le 30/10 par le Chef de projet) sont dans `wrangler.toml` : `PADDLE_PRICE_PRO_MONTH`, `…_PRO_YEAR`,
`PADDLE_PRICE_CREATOR_MONTH`, `…_CREATOR_YEAR`. En réel : les remplacer. Une formule sans prix affiche « Bientôt ».
Facultatif : dans chaque prix, « Custom data » `{"plan": "pro"}` ou `{"plan": "creator"}` (le serveur s'en sert si un prix
manque dans `wrangler.toml`).

Changement de formule, sur le même abonnement (règles des conditions de vente) :
- vers Creator Plus (ou de mensuel à annuel) : tout de suite, au prorata ; le montant est montré avant de confirmer ;
- vers Pro : au prochain renouvellement, rien n'est remboursé ; Creator Plus reste jusque-là ;
- d'annuel à mensuel : refusé, la page explique d'arrêter le renouvellement puis de reprendre une formule à la fin (Paddle ne
  sait pas programmer ce changement).
Un remboursement de changement de formule (14 jours) se fait à la main : rembourser dans Paddle, puis remettre l'ancienne formule.

### 14.3 Vérifier
- `https://stalak.app/api/config` : `paddle.prices.pro.month`… remplis, `plans.pro.month.amount` = `7.99` (USD).
- Un achat Pro sandbox : le compte passe en Pro ; « Passer à Creator Plus » (montant affiché) ; tableau de bord : « Par formule ».

---

## 15. Avant les vrais paiements : tests, aperçus, copies, alertes (audit du 30/10)

### 15.1 Les tests avant chaque mise en ligne
- **GitHub** lance les tests serveur à chaque envoi de branche (`.github/workflows/tests.yml`, onglet *Actions*).
- **Pour bloquer une publication qui casse un test** : Cloudflare → Workers & Pages → `stalak-site` → *Settings → Build* →
  **Build command** : `node tests/backend/run.mjs`, et dans *Variables and Secrets* (build) : `NODE_VERSION` = `22`.
  Cloudflare lance alors les tests (8 s) avant chaque publication ; si un test échoue, rien n'est publié et la version d'avant reste.

### 15.2 Une base séparée pour les aperçus
Les versions d'essai des branches (`<branche>.stalak-site.pages.dev`) utilisent **la vraie base**. En attendant une base à
part, le serveur y refuse ce qui touche à l'argent ou aux tâches automatiques : webhook Paddle, tâches du jour, changement de
formule, suppression de compte (erreur `preview_readonly`). Le reste marche pour vérifier une branche.
Pour une base à part (conseillé avant le lancement) :
1. Cloudflare → D1 → *Create* : `stalak-preview` ; dans sa console, colle tous les fichiers de `migrations/`, dans l'ordre.
2. Cloudflare → R2 → *Create bucket* : `stalak-media-preview` (privé).
3. Donne l'identifiant de `stalak-preview` au Chef de projet : il retire les `#` du bloc `[env.preview]` de `wrangler.toml`,
   y met l'identifiant et publie (`PREVIEW_ISOLATED = "1"` lève alors les refus).
4. Les secrets des aperçus sont à part dans Cloudflare (*Variables and Secrets*, onglet *Preview*) : n'y mets que des clés de test.
Autre solution : couper les aperçus (*Settings → Builds → Branch control* : *None*).

### 15.3 Une copie de la base chaque semaine
`.github/workflows/backup-d1.yml` exporte la base chaque lundi (et à la demande : *Actions → Copie de la base → Run workflow*),
la **chiffre** (le dépôt est public) et la garde 90 jours dans GitHub. À faire une fois, dans GitHub → *Settings → Secrets and
variables → Actions → New repository secret* :
- `CLOUDFLARE_API_TOKEN` : Cloudflare → *My Profile → API Tokens → Create Token* → *Custom* : permission **Account → D1 → Edit** ;
- `CLOUDFLARE_ACCOUNT_ID` : l'identifiant du compte (colonne de droite de la page d'accueil Cloudflare) ;
- `BACKUP_PASSPHRASE` : une longue phrase secrète (20 caractères ou plus), **notée aussi ailleurs** : sans elle, la copie ne s'ouvre pas.
Ouvrir une copie : `openssl enc -d -aes-256-cbc -pbkdf2 -iter 200000 -in stalak-AAAA-MM-JJ.sql.enc -out stalak.sql`.
**Avant de coller une migration** dans la console D1, lance une copie à la main.
**Revenir en arrière** sans copie : D1 garde l'historique (*Time Travel* : 7 jours en gratuit, 30 en payant). Cloudflare → D1 →
`stalak` → *Time Travel* : choisis l'heure d'avant l'erreur et restaure (tout ce qui a changé depuis est perdu).
Les fichiers R2 (sauvegarde en ligne) n'ont pas de copie : c'est une sauvegarde de confort, risque accepté.

### 15.4 Les alertes
- Le site t'envoie un e-mail (adresse `ALERT_EMAIL`, sinon `SUPPORT_EMAIL`) quand : le serveur répond une erreur 5xx, Resend
  échoue, la limite des e-mails de code approche ou est atteinte, Paddle refuse d'arrêter l'abonnement d'un compte supprimé.
  Une alerte du même type au plus par heure, 20 par jour ; aucune donnée personnelle dedans. Le tableau de bord compte les
  erreurs (« Santé du serveur »).
- Dans Cloudflare : **Notifications → Add** : alertes d'usage et de facturation (Workers, D1, Workers AI). Avant le lancement
  aux États-Unis, passe à **Workers Paid (5 $/mois)** : l'offre gratuite (100 000 requêtes par jour) peut être épuisée par un pic.
- Le « signe de vie » des visites passe d'une fois par minute à une fois toutes les 5 minutes (5 fois moins de requêtes).
  « En direct » = vu dans les 6 min 30 dernières.

### 15.5 L'entonnoir (tableau de bord)
Compteurs anonymes (`POST /api/event`, sans cookie ni compte) : visite → export réussi → offre Pro vue (`pro_offer`, après la
1re vidéo) → pub affichée (`ad_shown`, vraiment à l'écran) → pub regardée (`ad_ok`) → page des formules → fenêtre de paiement →
premier paiement (webhook). Noms acceptés : `export_start`, `export_ok`, `export_fail`, `pro_offer`, `ad_offer`, `ad_shown`,
`ad_ok`, `plans_open`, `checkout_open`. Aussi : exports ratés par catégorie (mémoire, décodeur, onglet caché,
annulé), sur iPhone/iPad, et la raison qui a ouvert la page des formules. À ajouter à la politique de confidentialité
(Juridique) : de simples compteurs, rien sur la personne.

---

### 15.6 Audit du 6/11 (Comptes)
- **Remboursement** : un remboursement complet approuvé (ou une contestation bancaire) d'un paiement d'abonnement arrête
  l'abonnement **tout de suite** chez Paddle (`effective_from: immediately`) et ici (le compte repasse en Gratuit à l'instant),
  avec une notif Telegram « ↩️ Remboursement (7,99 USD) : abonnement Pro arrêté ». Si Paddle refuse l'arrêt, la notif dit de
  l'arrêter à la main (Subscriptions → Cancel → Immediately). Le remboursement d'un **changement de formule** n'arrête rien :
  notif « remettre l'ancienne formule dans Paddle ». Remboursement partiel : notif discrète, rien ne s'arrête.
- **Un seul « Choose Pro »** : la formule et la durée choisies (page Tarifs `?plan=pro-year`, ou la page des formules de l'app)
  sont gardées pendant la connexion (30 minutes, cet onglet) ; la fenêtre de paiement s'ouvre dès le code validé ou le retour de
  Google / Apple / Microsoft. Déjà connecté : le lien de la page Tarifs ouvre le paiement tout de suite.
- **Signe de vie** : un signe de vie reçu moins de 4 minutes après le précédent n'écrit plus rien dans la base.
  **À faire par toi (Cloudflare, gratuit)** : *stalak.app → Security → WAF → Rate limiting rules → Create rule* :
  nom « API », si *URI Path* commence par `/api/` **et** ne commence pas par `/api/cloud/` **et** n'est pas `/api/paddle/webhook`,
  *Requests* 60 par *10 seconds* par IP → *Block* pendant 10 secondes. Et passer en **Workers Paid** (5 $/mois, déjà dans
  `docs/PADDLE_PRODUCTION.md`).
- **Données gardées** (`functions/_lib/retention.js`, avec les tâches du jour) : paroles automatiques (`lyrics_usage`) 90 jours et
  effacées avec le compte ; empreintes « déjà remercié » 3 ans ; compteurs de limites (empreintes d'IP et d'e-mail) effacés 24 h
  après leur fenêtre, chaque jour et plus au hasard ; l'e-mail de remerciement encore en attente chez Resend est **annulé** si le
  compte est supprimé (migration `0016_thanks_mail_id.sql`).
- **Paddle** : un message plus ancien n'écrase jamais un plus récent (vérifié par la base elle-même) ; un client Paddle déjà relié
  à un compte n'est jamais remplacé (quelqu'un qui paie avec l'e-mail d'une autre personne).
- **Assistant d'aide** : 6 questions par connexion toutes les 10 minutes et 10 par jour (avant 15 et 60 : une seule connexion
  pouvait prendre tout le budget du jour).
- **Fenêtre de paiement bloquée** (bloqueur de pub) : message clair « Désactive-le pour stalak.app (ou essaie un autre navigateur) ».

### 15.7 Rapport chiffres du 7/11 (Comptes)
- **Provenance et pays de chaque visite**, en totaux anonymes par jour (`daily_counts` « vs:<source>:<pays> ») ; et **l'entonnoir
  par source** (« fs:<étape>:<source> » : visite → vidéo → formules → paiement ouvert → payé). Tableau de bord → Du visiteur à
  l'abonné → « D'où viennent les gens, et jusqu'où ils vont », « Pays des visites ». La provenance est calculée par la page pour
  l'onglet (`?ref=`, `utm_source`, site d'origine) ; rien n'est relié à une personne. Liste de tous les compteurs : `docs/stats/compteurs.md`.
- **Paiement fermé sans acheter** : la page compte les fermetures de la fenêtre Paddle sans achat, et jusqu'où la personne est
  allée (24/11) : `price` a seulement vu le prix · `info` a changé ses infos (e-mail, pays, code postal, entreprise) · `method` a
  choisi un moyen de paiement (`checkout.payment.selected`) · `try` a essayé de payer (`payment.initiated` / `failed` / `error`).
  Stalak donne l'e-mail du compte à Paddle : Paddle envoie alors `checkout.customer.created` tout seul à l'ouverture. Les
  premières infos reçues servent donc de point de départ ; seule une info **différente** compte comme « a changé ses infos ».
  Les anciens noms (`start`, `details`, `payment`, avant le 24/11) restent comptés à part, affichés « ancienne mesure ».
  Carte « Paiement fermé sans acheter ».
- **E-mails des gratuits** (migration `0017_email_optins.sql`) : à la fin d'une vidéo, un encadré facultatif « Reçois des conseils
  pour tes prochaines vidéos par e-mail », case **non cochée** ; puis un e-mail « Confirme ton e-mail » avec un bouton (double
  confirmation) et un lien « Me désinscrire » (qui efface l'adresse). Gardé : l'e-mail, la langue, la version du texte accepté et
  les dates. Non confirmé : effacé après 7 jours ; confirmé : effacé 3 ans après. Carte « E-mails récoltés ». **Pas d'envoi en
  masse** : seulement la récolte. Les adresses sont dans la table `email_optins` (confirmées : `confirmed_at` rempli).

## Pour le développeur

### Routes (`/api/…`)
Toutes les réponses sont en JSON. Les erreurs ont la forme `{"error":"code","message":"…"}`. Une fonction réservée à une formule répond `403 pro_required` avec `need` (`pro` ou `creator`) et `plan` (la formule du compte).

| Méthode et chemin | Rôle |
|---|---|
| `GET /api/config` | Réglages publics : `paddle.environment`, `paddle.clientToken`, `paddle.prices.month` et `.year` ; `auth.providers` = les services de connexion configurés (`google`, `microsoft`, `apple`). |
| `GET /api/me` | `{user, session, entitlements, subscription}`. `user` = `{id, email, lang, createdAt, displayName, avatarUrl, hasPassword, passwordSetAt, emailVerified, providers}` ; `session` = `{method, recentCode}` (`method` : `signup`, `password`, `password+code`, `reset`, `oauth:google`…, ou `code` pour une session d'avant la v3) ; `entitlements` = `{plan: 'free'|'pro'|'creator', features: [...], limits: {lyricsPerDay, lyricsMinutesPerDay, cloudBytes}, outro, cloudSave, clipMode, autoLyrics, packs, trialEligible, trialDays}` (étape 14 ; **23/11** : `trialEligible` = le compte peut commencer l'essai gratuit de 7 jours de Pro, `trialDays` = 7) ; `subscription` a aussi `trialEndsAt` (« en essai jusqu'au … », date du 1er prélèvement) pendant l'essai. |
| `GET /api/trial/cancel?s=&t=&l=` | **23/11** : lien de l'e-mail de rappel de l'essai. Une petite page avec **un seul bouton** « Annuler mon essai » (ouvrir le lien n'annule rien : les antivirus de messagerie ouvrent les liens). |
| `POST /api/trial/cancel` | `{s, t}` (lien de l'e-mail) ou `{s}` connecté au compte de l'abonnement. Paddle annule à la fin de l'essai : rien n'est prélevé, Pro reste jusqu'à la fin des 7 jours. 404 si la clé est fausse, 409 `trial_over` si l'essai est fini. Bloqué sur les maquettes. |
| `PATCH /api/me` | `{displayName}` : 2 à 30 caractères (espaces regroupés, caractères invisibles retirés), `null` ou `""` pour l'effacer. Renvoie la même chose que `/api/me`. Erreur `invalid_name`. |
| `PUT /api/me/avatar` | Corps = l'image brute, `Content-Type: image/jpeg`, `image/webp` ou `image/png` (vérifié avec les premiers octets du fichier), 80 Ko maximum, 20 changements par heure. Renvoie `{avatarUrl}`. Erreurs `invalid_image` (415), `too_large` (413). |
| `GET /api/me/avatar?v=…` | La photo, **seulement pour la personne connectée** (sinon 401 / 404). `Cache-Control: private, max-age=31536000, immutable` : l'adresse change à chaque nouvelle photo (`v` = date de mise à jour). |
| `DELETE /api/me/avatar` | Retire la photo. |
| `POST /api/auth/signup` | `{email, password, displayName?, lang}`. Vérifie le mot de passe (8 à 200 caractères, pas parmi les plus courants, différent de l'e-mail) et le pseudo, puis envoie un code. Renvoie `{ok, needCode: true, expiresIn, resent}`. Rien n'est créé avant le code. `409 email_taken` si l'adresse a déjà un compte. Limite : 20 demandes par heure et par IP. |
| `POST /api/auth/signup/verify` | `{email, code}`. Crée le compte (e-mail vérifié), pose les cookies `stalak_s` et `stalak_d`, renvoie la même chose que `/api/me`. |
| `POST /api/auth/login` | `{email, password}`. Navigateur reconnu : pose le cookie et renvoie la même chose que `/api/me`. Navigateur inconnu : envoie un code et renvoie `{needCode: true, expiresIn}`, sans session. Réponse unique `401 invalid_login` (« Wrong email or password. ») que l'e-mail existe ou non, ait un mot de passe ou non. Limites : 30 essais par IP et 10 par e-mail toutes les 10 min ; après 5 mauvais mots de passe d'affilée pour un e-mail, `429 too_many_attempts` pendant 15 min (même pour un e-mail inconnu). |
| `POST /api/auth/login/verify` | `{email, code}`. Le code n'existe que si le mot de passe était juste. Pose `stalak_s` et `stalak_d` (navigateur reconnu 90 jours), renvoie la même chose que `/api/me`. |
| `POST /api/auth/forgot` | `{email, lang}`. Envoie un code si le compte existe ; la réponse `{ok, needCode, expiresIn}` est **la même** dans tous les cas. |
| `POST /api/auth/reset` | `{email, code}` : vérifie le code sans le consommer (`{ok, codeOk: true}`), pour passer à l'écran suivant. `{email, code, password}` : enregistre le nouveau mot de passe, ferme toutes les autres sessions, oublie les autres navigateurs, connecte et renvoie la même chose que `/api/me`. |
| `GET /api/auth/oauth/{google,microsoft,apple}/start?return=/en/&to=account\|pro[&popup=1]` | Redirige vers le service (OpenID Connect : `state`, `nonce`, PKCE S256 sauf Apple). Pose un cookie de liaison `stalak_o` (10 min, `SameSite=None` car Apple revient par un POST d'un autre site). Service non configuré : retour au site avec `#auth-err-not_enabled`. |
| `GET\|POST /api/auth/oauth/{provider}/callback` | Vérifie `state` (une seule fois, 10 min) et le cookie `stalak_o`, échange le code contre l'`id_token`, vérifie sa signature avec les clés publiées du service (RS256 ; Apple : ES256 ou RS256), `iss`, `aud` (et `azp`), `exp`, `iat`, `nonce`. Relie au compte qui a le même e-mail vérifié, ou crée le compte. Pose `stalak_s` et `stalak_d`, puis renvoie sur la page de départ avec `#auth-ok-account` / `#auth-ok-pro`, ou `#auth-err-<code>` (`cancelled`, `state_mismatch`, `oauth_failed`, `oauth_email_unverified`, `oauth_no_email`, `not_enabled`). Avec `popup=1` : une petite page qui prévient l'onglet de Stalak et se ferme. |
| `POST /api/auth/password` | `{password, currentPassword?}` (connecté). Choisir ou changer le mot de passe : mêmes règles qu'à l'inscription. Changer un mot de passe existant demande `currentPassword`, **sauf** si la session vient de « mot de passe oublié » il y a moins de 15 min. Un compte sans mot de passe (Google, Apple, Microsoft, ou créé avec un code avant la v3) en choisit un sans `currentPassword`. Les autres sessions sont fermées et les autres navigateurs devront retaper un code. Erreurs `password_too_short`, `password_too_common`, `password_too_long`, `reauth_required` (403), `wrong_password`, `too_many_attempts`. |
| `POST /api/auth/send-code`, `POST /api/auth/verify` | Connexion par code seul de la v2 : **supprimée**, répond `410 gone`. |
| `POST /api/auth/logout` | Supprime la session. |
| `POST /api/paddle/webhook` | Pour Paddle uniquement (signature vérifiée). |
| `POST /api/paddle/portal` | `{url, cancelUrl, updatePaymentUrl}` : liens temporaires vers l'espace client Paddle. |
| `POST /api/paddle/change` | `{plan: 'pro'|'creator', interval: 'month'|'year', preview?}` : un abonné change de formule sur le **même** abonnement. Plus grande : tout de suite au prorata ; plus petite : au renouvellement (formule payée gardée). `preview: true` : `{kind, amount (centimes), currency, effectiveAt}` sans rien changer. `404 no_subscription`, `409 same_plan` / `subscription_ending` / `not_configured` / `change_at_renewal`. 30 par heure (aperçus compris). La formule change au webhook. |
| `GET /api/projects` | `{projects: [{id, name, size, mediaBytes, createdAt, updatedAt, openedAt, coverUrl}], storage: {available, used, quota, partSize, maxFile}}` (sans le contenu). `available` = le bucket R2 est relié. |
| `GET /api/projects/:id` | `{id, name, state, updatedAt, mediaBytes, files: [{id, name, type, size}]}`. Compte comme une ouverture (règle des 6 mois). |
| `POST /api/event` | `{name, cat?, ios?, why?}` : une étape de l'entonnoir (liste fermée, `400 invalid_event` sinon), sans cookie, 120 par heure et par connexion. |
| `PUT /api/projects/:id` | `{name, state, files?}` (`name` absent ou `null` : le nom déjà en ligne est gardé ; sauvegarde automatique), 900 par heure, 256 Ko maximum, 200 projets maximum. **Creator Plus** : sinon `403 pro_required` (avec `need`). `files` = les ids des fichiers de cette version : tous doivent être envoyés (`409 files_missing`, avec `missing`) ; les autres fichiers du projet sont effacés. Sans `files`, les fichiers ne changent pas. |
| `PATCH /api/projects/:id` | `{name}` : renomme. |
| `PUT /api/projects/:id/cover` | Couverture de la Galerie : corps brut `image/jpeg` ou `image/webp`, 64 Ko au plus (`413 too_large`), vérifiée par ses premiers octets (`415 invalid_image`), 120 par heure. Répond `{coverAt, coverUrl}`. |
| `GET /api/projects/:id/cover?v=` | L'image, **pour son propriétaire seulement** ; `?v=` change à chaque nouvelle couverture (`Cache-Control: private, immutable`, `nosniff`, `CSP sandbox`). `404` s'il n'y en a pas. |
| `DELETE /api/projects/:id` | Supprime un projet et ses fichiers R2. |
| `POST /api/projects/:id/files` | `{fileId, name, type, size}` (**Pro**, R2). Réserve la place dans l'espace de 20 Go (`413 quota_exceeded` avec `used`, `quota`, `needed`). `type` : `audio/*` ou `video/*` (`415 invalid_media_type`), 4 Go au plus (`413 file_too_large`). Répond `{status: 'ready'}` si le fichier est déjà là, sinon `{status: 'uploading', multipart, partSize, parts, uploadedParts}`. |
| `PUT /api/projects/:id/files/:fileId` | Corps brut (`Content-Type: application/octet-stream`, `Content-Length` = la taille annoncée) : un fichier de 8 Mo au plus, d'un coup. |
| `PUT /api/projects/:id/files/:fileId/parts/:n` | Corps brut : le morceau `n` (1, 2, …) d'un gros fichier ; tous font 8 Mo sauf le dernier. |
| `POST /api/projects/:id/files/:fileId/complete` | Termine un envoi en morceaux (`409 parts_missing` avec `missing`). **13/11** : si R2 refuse l'assemblage, jamais de 500 : déjà assemblé → 200 ; envoi disparu ou expiré → nouvel envoi R2, `409 parts_missing` avec tous les morceaux et `restarted: true` ; morceau refusé → morceaux effacés, `409 parts_missing` ; autre erreur → `503 storage_busy` (`retryAfter` 5 s, l'app réessaie seule). |
| `GET /api/projects/:id/files/:fileId` | Le fichier, lu depuis R2, **pour son propriétaire seulement** ; accepte `Range` (réponse `206`, `416` hors limites). `Cache-Control: private, no-store`, `nosniff`, `Content-Security-Policy: sandbox`, `Content-Disposition: attachment`. |
| `DELETE /api/projects/:id/files/:fileId` | Abandonne un envoi ou efface un fichier. |
| `POST /api/help/chat` | `{lang: 'fr'\|'en', messages: [{role: 'user'\|'assistant', content}], context}` (sans compte). 10 derniers tours, 6 000 caractères au plus, le dernier de l'utilisateur ; `context` (4 000 caractères) = ce que montre la page. Renvoie `{answer}` (texte simple). Erreurs `invalid_messages`, `rate_limited` (429, `retryAfter`), `help_busy` (503, budget du jour épuisé), `ai_unavailable` (503), `help_failed` (503 : un 502 serait remplacé par la page d'erreur de Cloudflare ; la réponse vide est redemandée une fois avant). |
| `POST /api/presence` | `{vid, lang}` : la page est ouverte (signe de vie, 1 par minute). `vid` = 16 à 40 lettres ou chiffres tirés au hasard par la page. 60 nouvelles visites par heure et par connexion (`429` au-delà). |
| `GET /api/support/status` | `{available}` : l'équipe propose le direct (interrupteur allumé et tableau de bord ouvert depuis moins de 3 min). |
| `POST /api/support/tickets` | **Stalak Creator Plus.** `{lang, message, email?, context?}` ; réponses à l'e-mail du compte (ou `email`). Renvoie `{id, token, available, email, messages}`. Erreurs `not_logged_in` (401), `pro_required` (403), `invalid_email`, `invalid_message`, `rate_limited`, `support_busy` (503). |
| `GET /api/support/tickets/:id?after=<id>` | En-tête `X-Ticket-Token`. `{status, available, email, messages: [{id, from: 'user'\|'admin', text, at, emailed}]}`. Mauvais jeton = `404`. |
| `POST /api/support/tickets/:id/messages` | **Stalak Creator Plus**, conversation de ce compte. En-tête `X-Ticket-Token`, `{text, email?, after?}`. Rouvre une conversation fermée. Erreurs `401`, `403 pro_required`, `404` (pas sa conversation). |
| `GET\|POST\|DELETE /api/admin/*` | Tableau de bord (hôte `ADMIN_HOST` + jeton Cloudflare Access ; écritures : JSON + `Origin` du tableau de bord) : `me`, `stats?days=7..120`, `live`, `available`, `tickets[?status=open\|closed\|all]`, `tickets/:id` (GET, DELETE), `tickets/:id/messages` (`{text, email: 'auto'\|'yes'\|'no'}`), `tickets/:id/status`. Ailleurs : `404`. |
| `POST /api/cron/cloud-cleanup` | Règle des 6 mois, pour un cron externe : `Authorization: Bearer <CRON_SECRET>` (sinon `404`). |
| `DELETE /api/account` | `{confirm:true}`. Arrête l'abonnement Paddle, puis efface toutes les données (dont le pseudo, la photo et le mot de passe, qui sont dans la ligne `users`). |
| `GET /api/connect` | Comptes TikTok / Instagram reliés : `{providers, accounts: [{provider, username, displayName, avatarUrl, accountType, status, connectedAt}]}` (jamais les jetons). Tout `/api/connect…` répond `404 not_enabled` tant que `SOCIAL_CONNECT_ENABLED` ne vaut pas `"1"`. |
| `GET /api/connect/{tiktok,instagram}/start?return=/en/&popup=1` | Navigation : `302` vers TikTok / Instagram (state, cookie `stalak_c`). Retour sur l'app : `#social-ok-<réseau>` ou `#social-err-<code>` (`not_signed_in`, `not_enabled`, `state_mismatch`, `cancelled`, `missing_permission`, `connect_failed`). Avec `popup=1`, petite page qui prévient l'app (`BroadcastChannel('stalak-social')`) et se ferme. |
| `GET /api/connect/{tiktok,instagram}/callback` | Retour de TikTok / Instagram : jetons échangés côté serveur et rangés **chiffrés** (table `social_accounts`, clé `SOCIAL_TOKEN_KEY`). |
| `DELETE /api/connect/{tiktok,instagram}` | Délie le compte (TikTok : jeton révoqué aussi). |
| `POST /api/connect/instagram/{deauthorize,data-deletion}` | Appels de Meta, signés (`signed_request`, secret `INSTAGRAM_APP_SECRET`) : efface le compte Instagram relié. `GET /api/connect/instagram/deletion?code=` : page de suivi demandée par Meta. |

Sans le bucket R2 (`MEDIA`), les routes de fichiers répondent `503 cloud_unavailable` ; le reste marche (dont l'ancien `PUT` sans `files`).

Codes d'erreur : `not_logged_in` (401), `pro_required` (403), `cloud_unavailable` (503), `quota_exceeded` (413), `file_too_large` (413), `invalid_media_type` (415), `files_missing` (409), `parts_missing` (409), `size_mismatch`, `length_required` (411), `bad_origin` (403), `json_required` (415), `rate_limited` (429, avec `retryAfter`),
`invalid_code` (avec `attemptsLeft`), `code_expired`, `too_many_attempts`, `email_taken` (409), `invalid_login` (401), `invalid_email`, `invalid_name`,
`invalid_signature`, `too_large` (413), `not_found`, `method_not_allowed`, `gone` (410), `invalid_messages`, `help_busy` (503), `help_failed` (503).

Les codes par e-mail (table `auth_codes`) : un par e-mail et par usage (`signup`, `login`, `reset`), hachés avec l'usage, valables 10 min, 5 essais.
Redemandé moins de 30 s après, le même code est gardé et aucun nouvel e-mail ne part. Limites : 5 codes par heure pour un e-mail, 20 par heure pour une IP.
Navigateurs reconnus (table `trusted_devices`) : le cookie `stalak_d` (HttpOnly, Secure, SameSite=Lax, `Path=/api/auth`, 90 jours) contient un jeton
aléatoire par navigateur ; seul son SHA-256 est en base, une ligne par compte. Comptes Google / Apple / Microsoft : table `identities` (`provider`, `subject` unique).

Protection CSRF : sur POST, PUT, PATCH et DELETE, le serveur exige `Content-Type: application/json` (ou une image pour `PUT /api/me/avatar`) et un en-tête `Origin` égal à `APP_ORIGIN` (`https://stalak.app`).
Des origines supplémentaires peuvent être autorisées avec `EXTRA_ORIGINS` (liste séparée par des virgules). `localhost` n'est accepté qu'en mode dev
(`DEV_MODE=1`, ou `APP_ORIGIN` en `http://localhost…`). En mode dev, sans `RESEND_API_KEY`, le code est écrit dans la console et renvoyé dans `devCode`.

Choix à connaître :
- `past_due` (paiement en échec, que Paddle retente) **garde Pro** pendant les relances. `paused` et `canceled` repassent en Free.
  Garde-fou : si les webhooks se perdent, un abonnement « actif » dont la période est finie depuis plus de 3 jours n'est plus compté comme Pro.
- Une résiliation programmée arrive par `subscription.updated` avec `scheduled_change.action = "cancel"` : le compte reste Pro.
  Ensuite, `subscription.canceled` le fait passer en Free à la date de fin.
- Un événement plus ancien que le dernier appliqué est ignoré (comparaison sur `occurred_at`). Les doublons sont ignorés grâce à `event_id`.
- Le lien entre un paiement et un compte se fait par `customData.user_id`, transmis au paiement. Si ce champ manque, le lien se fait par `customer_id`.
- La signature du webhook est acceptée avec un écart de 5 minutes au maximum (les SDK de Paddle utilisent 5 s par défaut). Plusieurs `h1` sont acceptés, pour la rotation des clés.
- Lire et supprimer ses projets reste possible après la fin du Pro, pour que l'utilisateur récupère ses données. Seul l'enregistrement exige Pro.
- Mots de passe : PBKDF2-SHA256 (WebCrypto), 100 000 itérations (le maximum accepté par Cloudflare Workers), sel aléatoire de 16 octets, comparaison en temps constant.
  Le nombre d'itérations est enregistré avec chaque hash (`password_iter`) : on pourra l'augmenter plus tard sans casser les anciens.
  Un essai de connexion calcule toujours un PBKDF2, même si le compte n'existe pas, pour que la durée de la réponse ne trahisse rien.
  Le compteur d'échecs est dans `rate_limits` (clé `pwfail:` + e-mail haché).
- La photo est stockée en base64 dans `users.avatar` (80 Ko maximum, en pratique moins de 60 Ko). Pas de R2 nécessaire.
- `sessions.method` retient si la session vient d'un code ou d'un mot de passe (les sessions d'avant la migration ont `NULL`).

### Intégrer `src/account.js` au site
`build_site.py` ne le connaît pas encore. Il faut soit l'insérer dans le `<script>` de la page, soit le copier dans `public/account.js` et ajouter
`<script src="/account.js" defer></script>`. Ensuite, côté application :

```js
StalakAccount.onChange(s => { /* s.entitlements.outro, s.entitlements.clipMode… */ });
StalakAccount.me();
await StalakAccount.signup(email, password);  // puis signupVerify(email, code)
const r = await StalakAccount.login(email, password); // r.needCode : loginVerify(email, code)
await StalakAccount.forgot(email);            // puis resetCheck(email, code), reset(email, code, nouveauMotDePasse)
location.href = StalakAccount.oauthUrl('google', 'account');
StalakAccount.checkout('month');              // ou 'year' : ouvre la fenêtre Paddle
const { url } = await StalakAccount.portal(); // gérer / résilier
```

Le module charge Paddle.js (`https://cdn.paddle.com/paddle/v2/paddle.js`) seulement au moment du paiement.
Si une politique CSP est ajoutée un jour, il faudra autoriser `cdn.paddle.com` et les domaines de paiement de Paddle.

### Tests
```
node tests/backend/run.mjs
```
Il faut Node 22.5 ou plus récent, sans aucune installation. Les tests utilisent la base SQLite intégrée à Node à la place de D1, un faux bucket R2
en mémoire (`tests/backend/fake-r2.mjs` : envoi en morceaux compris), et simulent Resend, Paddle
et Google / Apple / Microsoft (clés RSA et EC créées pour le test, `id_token` signés, client secret Apple vérifié).

Tests de l'interface de la sauvegarde en ligne (Python + Playwright) : voir l'en-tête de `tests/ui/test_cloud.py`
(un petit serveur Node, `tests/ui/cloud-server.mjs`, sert le site construit et les vraies Functions sur SQLite + faux R2).

### Développement local (facultatif)
`npx wrangler pages dev`, avec un fichier `.dev.vars` (`DEV_MODE=1`, `APP_ORIGIN=http://localhost:8788`, etc.).
**Ajoute `.dev.vars` au `.gitignore`** avant de t'en servir.
Pour la base locale : `npx wrangler d1 migrations apply stalak --local`.

### Sources (documentation consultée le 27/10/2026)
- Signature des webhooks Paddle (`Paddle-Signature: ts=…;h1=…`, HMAC-SHA256 de `ts:corps brut`, plusieurs `h1` possibles) : <https://developer.paddle.com/webhooks/about/signature-verification>
- Événement `subscription.canceled`, résiliation immédiate ou programmée (`scheduled_change`) : <https://developer.paddle.com/webhooks/subscriptions/subscription-canceled>
- Autres événements : <https://developer.paddle.com/webhooks/subscriptions/subscription-past-due>, <https://developer.paddle.com/webhooks/subscriptions/subscription-activated>, <https://developer.paddle.com/webhooks/subscriptions/subscription-updated>
- Espace client (`POST /customers/{customer_id}/portal-sessions`, `urls.general.overview`) : <https://developer.paddle.com/api-reference/customer-portals/create-customer-portal-session>
- Paiement en fenêtre superposée avec Paddle.js (`Paddle.Environment.set`, `Paddle.Initialize({token})`, `Paddle.Checkout.open`) : <https://developer.paddle.com/build/checkout/build-overlay-checkout>
- Emplacement du dossier `functions/` : <https://developers.cloudflare.com/pages/functions/get-started/>
- R2 depuis un Worker (`get` avec `range`, `put`, `delete` de 1000 clés au plus, `list`, `createMultipartUpload` / `resumeMultipartUpload`, `uploadPart`, `complete`, `abort`) : <https://developers.cloudflare.com/r2/api/workers/workers-api-reference/>, <https://developers.cloudflare.com/r2/api/workers/workers-multipart-usage/>
- Limites de l'envoi en morceaux (5 Mio minimum sauf le dernier, morceaux de même taille, 10 000 au plus, envois inachevés abandonnés après 7 jours) : <https://developers.cloudflare.com/r2/objects/multipart-objects/>
- Taille maximale d'une requête (100 Mo en offre Free et Pro) : <https://developers.cloudflare.com/workers/platform/limits/>
- Limites D1 (2 Mo par ligne, 100 paramètres, 1000 requêtes par appel en offre payante, 50 en Free) : <https://developers.cloudflare.com/d1/platform/limits/>
- Liaison R2 d'un projet Pages (`context.env.<BINDING>`) : <https://developers.cloudflare.com/pages/functions/bindings/>
- Configuration `wrangler.toml` pour Pages (`pages_build_output_dir`, D1) : <https://developers.cloudflare.com/pages/functions/wrangler-configuration/>
- Modèle de texte Workers AI `@cf/google/gemma-4-26b-a4b-it` (`messages` avec les rôles system / user / assistant, `max_completion_tokens`, sortie `choices[]`) : <https://developers.cloudflare.com/workers-ai/models/gemma-4-26b-a4b-it/> ; prix (9 091 neurons par million de jetons en entrée, 27 273 en sortie) : <https://developers.cloudflare.com/workers-ai/platform/pricing/>
- Vérifier le jeton de Cloudflare Access (`Cf-Access-Jwt-Assertion`, RS256, `iss` = adresse d'équipe, `aud` = AUD Tag, clés sur `/cdn-cgi/access/certs`) : <https://developers.cloudflare.com/cloudflare-one/access-controls/applications/http-apps/authorization-cookie/validating-json/>
- Création de l'organisation Zero Trust (offre Free, moyen de paiement demandé sans prélèvement) : <https://developers.cloudflare.com/learning-paths/zero-trust-web-access/initial-setup/create-zero-trust-org/>
- Paiements Paddle (`transaction.completed`, montants en centimes dans `details.totals`) : <https://developer.paddle.com/webhooks/transactions/transaction-completed> ; remboursements (`adjustment.created` / `adjustment.updated`) : <https://developer.paddle.com/webhooks/adjustments/adjustment-updated>
- Envoi d'e-mail avec Resend : <https://resend.com/docs/api-reference/emails/send-email>
- OpenID Connect chez Google (points d'accès, `id_token`, `email_verified`) : <https://developers.google.com/identity/openid-connect/openid-connect>
- Microsoft identity platform, OIDC et validation des jetons multi-locataires (`iss` avec `{tid}`, revendication `xms_edov`) : <https://learn.microsoft.com/entra/identity-platform/v2-protocols-oidc>, <https://learn.microsoft.com/entra/identity-platform/optional-claims-reference>
- Sign in with Apple, REST API (paramètres de `/auth/token`, sans `code_verifier`) et secret client ES256 : <https://developer.apple.com/documentation/signinwithapplerestapi/generate-and-validate-tokens>, <https://developer.apple.com/documentation/accountorganizationaldatasharing/creating-a-client-secret>


## Essai gratuit de 7 jours de Stalak Pro (23/11)

Décision du propriétaire : 7 jours, carte demandée au début par Paddle, **Stalak Pro seulement** (mensuel et annuel ; Creator Plus payant dès le 1er jour), une seule fois par personne. Code : `functions/_lib/trial.js` ; migration **0020**.

- **Prix** : deux prix Paddle à part, avec une période d'essai de 7 jours, mêmes montants que les prix en vente : `PADDLE_PRICE_PRO_MONTH_TRIAL` et `PADDLE_PRICE_PRO_YEAR_TRIAL` (`wrangler.toml`, ce ne sont pas des secrets). `/api/config` → `paddle.prices.proTrial` et `paddle.trialDays`.
- **Droit à l'essai** : `entitlements.trialEligible`. Non si le compte a déjà eu un abonnement ou un essai (dans l'environnement Paddle en cours), ou si un compte supprimé avec la même adresse en avait eu un. La page ouvre le paiement avec un prix d'essai **seulement** dans ce cas.
- **Le serveur vérifie encore** à l'arrivée du webhook : un essai commencé sans y avoir droit est **arrêté tout de suite, sans rien prélever** (Paddle `cancel` « immediately »), et ne donne jamais Pro.
- **Pendant l'essai** : tout Pro (statut `trialing`). Pas de changement de formule (409 `in_trial`).
- **Fin** : Paddle prélève la formule choisie (`subscription.activated`, résultat `paid`), sauf annulation (résultat `canceled` : Pro jusqu'à la fin, rien prélevé). 1er prélèvement raté (`past_due`, résultat `failed`) : **Pro coupé** jusqu'à ce que Paddle réussisse.
- **Rappel** : un e-mail 2 jours avant le 1er prélèvement (date, montant exact taxes comprises demandé à Paddle, lien d'annulation), avec les tâches quotidiennes. Sans le montant exact (Paddle ne répond pas), l'e-mail attend la tâche suivante.
- **Trace après suppression** : si le compte avait eu un abonnement ou un essai, une empreinte de l'adresse (HMAC avec `AUTH_SECRET`, « trial:… » dans `webhook_events`), effacée **12 mois après la suppression**. Rien d'autre. Sans `AUTH_SECRET`, pas d'empreinte.
- **Téléphone du propriétaire** : « 🎁 Essai Pro commencé » (silencieux), « 💸 Essai Pro devenu payant », « Essai Pro annulé », « Essai Pro : 1er prélèvement raté ». L'e-mail de remerciement part au 1er paiement, pas au début de l'essai.
- **Tableau de bord** (Entonnoir) : « 🎁 Essai gratuit de Pro » : essais commencés, annulés pendant l'essai, devenus payants (et %), prélèvements ratés, en cours.


## Mesure après accord, API de conversion TikTok et offre à 1 € (23/11, soir)

Décisions du propriétaire du 23/11 (`docs/handoff/chef-mesure-offre-1-euro.md`). Code : `src/consent.js`, `functions/_lib/conversions.js`, `functions/_lib/paddle-offer.js`, `functions/_lib/trial.js` (offre), `src/account.js`, bloc compte de `src/app.js`.

- **Bandeau cookies** (`src/consent.js`, sur toutes les pages de stalak.app, jamais dans la version claude.ai) : Accepter / Refuser de même taille, **rien chargé ni écrit avant le choix**, choix gardé 6 mois (cookie `stalak_cc` = y | n), « Gérer les cookies » du pied de page (`data-ck`) le rouvre, GPC = refus sans bandeau. Refuser après Accepter efface les cookies de mesure. Réponses comptées (anonyme) : `consent_yes`, `consent_no`.
- **Clarity et GA4** : chargés seulement après « Accepter ». Identifiants dans `wrangler.toml` (`CLARITY_PROJECT_ID`, `GA4_MEASUREMENT_ID`, pas des secrets) → `/api/config` `measure`. Vides = ni bandeau ni chargement. Clarity : champs, aperçus (`canvas`) et vidéos marqués `data-clarity-mask`. GA4 : cookies 13 mois au plus, signaux Google et pub personnalisée coupés.
- **Entonnoir GA4** (après accord) : `accueil_vue` (page d'accueil), `export_lance`, `export_ok`, `paywall_vu` (`endroit`), `checkout_ouvert`, `clip_ouvert`, `achat` (`formule`, `periode`, `offre`, `value`, `currency`) ; l'app appelle `StalakConsent.track('onboarding_etape_N')`, `track('montage_lance')`. Les compteurs anonymes restent.
- **API de conversion TikTok** (`conversions.js`) : au 1er vrai paiement d'un abonnement confirmé par Paddle (`transaction.completed`), **seulement si** la page avait l'accord (`customData.mc = 1`). E-mail et identifiant du compte hachés SHA-256, `ttclid` si présent (gardé 30 jours après accord), jamais d'IP. Éteinte tant que `TIKTOK_PIXEL_ID` (variable) et `TIKTOK_EVENTS_TOKEN` (**secret**, saisi par le propriétaire) ne sont pas tous les deux remplis. `TIKTOK_TEST_EVENT_CODE` (facultatif) pour l'onglet « Test events » de TikTok. Compteurs `tt_conv_ok`, `tt_conv_fail`.
- **Offre à 1 €, arrêtée (30/12)** : `OFFER1_OFFER = "0"` dans `wrangler.toml` = plus proposée (`proOffer1` null, `offer1Eligible` false) ; `"1"` ou absent = proposée. Ne jamais vider `PADDLE_PRICE_PRO_OFFER1` : les semaines déjà commencées perdraient Pro. Une semaine payée depuis une page ouverte avant l'arrêt est respectée.
- **Offre à 1 €** : prix Paddle à part `PADDLE_PRICE_PRO_OFFER1` (Pro mensuel avec **essai payant** de 7 jours : 1 USD, 1 EUR dans la zone euro), créé à la main par le Chef de projet le 24/11 (`pri_01m85jpx3p0vmnxevfyysgtj1h` : 7,99 €/mois dans 25 pays, 7,99 $ ailleurs, essai 1 € / 1 $, taxes automatiques selon le pays ; le bouton du tableau de bord a été retiré). `entitlements.offer1Eligible` : même droit que l'essai gratuit (**un seul essai, gratuit ou à 1 €, par personne**), vérifié encore au webhook ; une offre prise sans droit est arrêtée et son 1 € remboursé en entier. `/api/config` → `paddle.prices.proOffer1`. Tableau de bord : ligne « Offre à 1 € ».
- **`/api/config`** : `trial = {days: 7, plans: ['pro']}` quand les prix d'essai existent (ce que l'app lit depuis `app/essai-pro`).
- **Paiement** (`StalakAccount.checkout(plan, interval, opts)`) : `opts.kind` = `'trial'` (ou `{trial: true}`) / `'offer1'` ; `opts.methods` = `allowedPaymentMethods` de Paddle (ex. `['apple_pay']`). Après un achat : évènement de page `stalak:purchase` (`detail: {plan, interval, offer, trial}`) pour l'écran « Bienvenue dans Stalak Pro ».

- **Profil d'artiste et auditeurs** (23/11, 23 h ; migration **0021**, `functions/_lib/artist.js`) : `GET /api/artist`, `PUT /api/artist` (réponses de l'onboarding, listes fermées, liens de leur propre site seulement), `PUT /api/artist/listeners {listeners, week?}` (auditeurs mensuels donnés par l'artiste, semaine ISO, les 8 dernières semaines corrigeables, `null` efface). Tout part avec le compte. Tableau de bord : totaux seulement (carte « Profils d'artistes »).

## Clarity et Google Analytics dans le tableau de bord (24/11)

Demande : `docs/handoff/chef-dashboard-clarity-ga4.md`. Code : `functions/_lib/ga4.js`, `functions/_lib/clarity.js`, routes dans `functions/_lib/admin.js`, page dans `functions/_lib/admin-page.js`. **Migration 0022** (`clarity_snapshots`, `clarity_calls`).

- **Page « 🔍 Clarity et Google Analytics »** (menu ☰) et **2 tuiles sur l'Accueil** (« Sur le site en ce moment », « Plus gros souci repéré »). Rappel en haut : seuls les visiteurs qui ont accepté les cookies sont vus, avec la part estimée (visites GA4 ÷ notre compteur `visits` des mêmes jours).
- **Google Analytics** (Data API v1beta, propriété `GA4_PROPERTY_ID = "565628578"` dans `wrangler.toml`) :
  - accès par un **compte de service** : le secret **`GA4_SA_KEY`** (tout le fichier JSON de la clé, tapé par le propriétaire dans Cloudflare) ; le compte de service doit être **« Lecteur »** de la propriété, et l'API « Google Analytics Data API » activée dans son projet Google Cloud ;
  - jeton : JWT RS256 signé avec WebCrypto (aucune bibliothèque), échangé chez `oauth2.googleapis.com/token`, portée `analytics.readonly`, gardé ~50 min en mémoire ;
  - par chargement : 1 `runReport` (entonnoir sur aujourd'hui / 7 / 30 jours) + 1 `batchRunReports` (sources, pays, appareils, langues, pages + temps d'engagement), gardés 10 min ; en direct : 2 `runRealtimeReport` (pays, pages), gardés 1 min, rafraîchis chaque minute tant que la page est ouverte ;
  - **limites** (propriété standard, lues le 24/11) : 200 000 jetons par jour, 40 000 par heure, 14 000 par projet et par heure, 10 requêtes en même temps, 10 erreurs serveur par heure ; le temps réel a les mêmes chiffres à part. Un rapport coûte ~10 jetons : on en est très loin ;
  - entonnoir : `accueil_vue` → `onboarding_etape_N` (seulement ceux reçus sur la période) → `export_lance` → `export_ok` → `paywall_vu` → `checkout_ouvert` → `achat`, en personnes (`totalUsers`), % de l'étape d'avant ; la plus grosse perte en rouge.
- **Clarity** (Data Export API, projet `CLARITY_PROJECT_ID`) :
  - secret **`CLARITY_API_TOKEN`** (Clarity → Paramètres → Exportation de données → « Générer un nouveau jeton d'API ») ;
  - **limites** (lues le 24/11) : **10 appels par projet et par jour**, 1 à 3 jours en arrière seulement, 3 dimensions au plus, 1 000 lignes, pas de pages suivantes ; 429 = limite du jour atteinte ;
  - **un relevé par jour UTC** (les 24 h d'avant), 3 appels : par appareil ; par page et appareil ; par canal. Gardé en base 400 jours. Jamais plus de 8 appels par jour. Un 429 arrête les appels jusqu'au lendemain ; un jeton refusé arrête aussi. **Le dernier relevé reste affiché** ;
  - lancé par les tâches du jour (`cloud.js maybeCleanup` toutes les 6 h au plus, `POST /api/cron/cloud-cleanup`, le Worker `workers/cloud-cleanup` s'il a aussi le secret) et par le bouton « Relever maintenant » (ne fait que ce qui manque au relevé du jour ; 6 fois par jour au plus) ;
  - signaux de friction par page et appareil (clics de rage, clics morts, retours rapides, erreurs JavaScript, clics suivis d'une erreur, défilement excessif), avec un lien « Voir les enregistrements » vers Clarity (`clarity.microsoft.com/projects/view/<id>/impressions`, nouvel onglet) et le filtre à choisir écrit dessous. Les vidéos restent chez Clarity.
- **Vie privée** : que des totaux. Adresses de page gardées sans « ?… » ni « #… » (un lien de connexion peut porter un code), tout texte avec « @ » masqué, jamais d'IP, d'e-mail ni d'identifiant de visiteur demandés ni affichés.
- **Secret absent ou refusé** : la page écrit quoi faire (comme « Relier mon Telegram »), sans erreur.
- **Routes** (propriétaire seulement, Cloudflare Access) : `GET /api/admin/analytics?days=1|7|30`, `GET /api/admin/analytics/live`, `GET /api/admin/analytics/tiles`, `POST /api/admin/clarity/refresh {}`.
- **Démo** (`/admin-demo/`) : réponses inventées de GA4 et Clarity (`tests/fixtures/analytics-fake.mjs`) passées dans le vrai code par `tools/admin_demo_data.mjs`.
- Sources : [Clarity Data Export API](https://learn.microsoft.com/en-us/clarity/setup-and-installation/clarity-data-export-api), [GA4 Data API, quotas](https://developers.google.com/analytics/devguides/reporting/data/v1/quotas), [GA4 Data API, comptes de service](https://developers.google.com/analytics/devguides/reporting/data/v1/quickstart-client-libraries).

## « Stats » : analyse de l'artiste (24/11)

Demande : `docs/handoff/chef-stats-analyse.md`. Contrat avec App : `docs/contrats/stats-analyse.md`. Code : `functions/_lib/artist.js` (profil), `functions/_lib/spotify.js` (sorties et relevés), `functions/_lib/stats.js` (`GET /api/stats`). **Migration 0023.**

- **Profil** : `genreOther`, `links.tiktok`, `links.youtube` (+ les liens d'avant), même vérification de site.
- **Sorties** : API officielle de Spotify (`/v1/artists/{id}/albums`, albums et singles, 10 par page, marché `SPOTIFY_MARKET`), avec un jeton d'application (`SPOTIFY_CLIENT_ID` + secret `SPOTIFY_CLIENT_SECRET`) ; lues une fois par semaine et à chaque nouveau lien.
- **Relevé Apify** (`beatanalytics~spotify-play-count-scraper`, secret `APIFY_TOKEN`) : l'artiste **chaque semaine** (auditeurs mensuels, abonnés, villes), ses sons **une fois par mois** ou dès une nouvelle sortie. `streamCount = 0` veut dire « moins de 1 000 » : envoyé `under1000: true`, jamais « 0 ». Raté → rien n'est écrasé, l'écran le dit ; 2 ratés de suite → alerte au propriétaire (1 par jour au plus). Coût ≈ 0,004 $ par lien, plafonné par lancement.
- **`GET /api/stats?lang=fr|en`** (connecté) : bilan gratuit en 3 phrases à partir de vraies données ; partie Pro (courbes, sons classés, sorties par mois, rythme, villes) envoyée seulement aux Pro / Creator Plus (`pro: null`, `locked: true` sinon).
- Tables : `spotify_releases`, `spotify_snapshots`, `spotify_track_counts`, `spotify_sync`, `robot_state` ; effacées avec le compte, et à chaque changement d'artiste.
- Sources : [Spotify, Get Artist's Albums](https://developer.spotify.com/documentation/web-api/reference/get-an-artists-albums), [Apify, run-sync-get-dataset-items](https://docs.apify.com/api/v2/act-run-sync-get-dataset-items-post), [robot Apify](https://apify.com/beatanalytics/spotify-play-count-scraper).

## Sources IA, langues, paiements abandonnés (25/11)
- Source `ai:chatgpt|perplexity|claude|gemini|copilot|other` (ou `ai`) acceptée pour les visites, l'entonnoir et l'inscription ; points permis dans `ref:` / `utm:` (40 caractères). Tableau de bord : une ligne « Assistants IA » avec son détail ; colonne Source dans « Derniers inscrits ».
- `GET /api/admin/languages` : anglais / français sur 7 et 30 jours (visites, visites de 5 min ou plus, nouveaux comptes, premiers paiements) et abonnés payants.
- `GET /api/admin/paddle/abandoned?days=7|30` (`functions/_lib/abandoned.js`) : les paiements ouverts et pas payés, lus chez Paddle (`GET /transactions`, origine web, avec l'adresse) : formule, essai, devise, montant, pays, étape, raison du refus. Aucune donnée personnelle renvoyée.

## Test d'acquisition payante (25/11)
- **Pixel TikTok** (`src/consent.js`), seulement après « Accepter » et si `TIKTOK_PIXEL_ID` est réglé : `page`, `Download` (export), `InitiateCheckout`, `Purchase` (event_id = transaction Paddle, comme le serveur) ou `StartTrial`. « Refuser » ensuite : `revokeConsent` et cookies effacés. `/api/config` → `measure.tiktok` = identifiant du pixel (public).
- **API de conversion** (`conversions.js`) : évènement `Purchase` (nouveau nom de TikTok).
- **Source du paiement** : la page envoie `customData.src` (1re source du navigateur, ex. `ref:ttads`) ; gardée dans `payments.source` (migration 0024).
- **Carte « Test payant »** (`functions/_lib/paidtest.js`) : `GET/POST /api/admin/paid-tests` ; par lien suivi : visites, exports, paiements ouverts, essais, abonnés, reçu, dépensé (saisi), coût par export / par abonné ; budget 150 €. Les codes qui ressemblent à une plateforme sont refusés (proposer `inf-<nom>`).

## Essais Pro (26/11)
- **`user_day_counts`** (migration 0025) : par compte et par jour, `open` (GET /api/me connecté), `export_ok`, `export_nowm` (la page envoie `wm`, sinon déduit des droits du compte), avec `first_at` / `last_at`. Aucun contenu. Effacé avec le compte et après 120 jours (`retention.js`).
- **`GET /api/admin/trials`** (`functions/_lib/trialstats.js`) : activation J1 (vidéo sans filigrane dans les 24 h), conversion des essais terminés (payé / résilié / échoué), encore payants au 2e mois (2e paiement, 32 jours après la fin), actifs (3 derniers jours, 2 jours différents, vidéos par essai), par semaine de début, et la liste des essais en cours (e-mail masqué, source, `heard_from` si la colonne existe).

## Le « wow », la relance et « heard » (26/11)
- **Migration 0026** : `users.heard_from` / `heard_text` / `heard_at`, `users.email_tips` / `email_tips_at` / `email_tips_text` / `nudged_at` ; tables anonymes `step_visits (day, vid, step)` et `wow_times (day, device, secs)`, effacées après 90 jours (`retention.js`).
- **Étapes** (`metrics.js`, `STEPS`) : `POST /api/event` `step_*` → dédoublé par visite (`step_visits`), compteur `st:<étape>:<ios|android|desktop>` ; `step_preview` + `ms` → `wow_times` (0 à 6 h) ; `step_take1` / `step_take3` d'un compte connecté → `user_day_counts` `takes` / `takes3`.
- **`GET /api/admin/steps?days=&device=`** (`activation.js stepsStats`) : visites puis étapes, part de l'étape d'avant (export lancé / montage vu), `worst`, `wow {count, median, p25, p75, under60}`.
- **Consentement** : `PUT /api/account/emails {tips, lang}` (`TIPS_TEXT`, version `TIPS_CONSENT`) ; `/api/me` → `emailTips`.
- **Relance** (`projectNudges`, tâches du jour : `cloud.js`, route cron, Worker) : seulement si `NUDGE_EMAIL = "1"` ; comptes `email_tips = 1` (ou `NULL` + `email_optins` confirmé), dernières prises entre 72 h et 24 h, pas d'`export_ok` depuis, `nudged_at` vide (réservé avant l'envoi, remis à vide si Resend échoue) ; 20 par passage ; lien `?resume=1&utm_campaign=relance-projet` ; `List-Unsubscribe` + `List-Unsubscribe-Post`.
- **`GET|POST /api/emails/stop?u=&t=`** : t = HMAC(`AUTH_SECRET`, `nudge-stop:<id>`) 40 hex ; GET = page avec bouton, POST = `email_tips = 0` ; hors contrôle CSRF (les messageries postent sans Origin), la signature fait foi.
- **« heard »** (`heard.js`) : `POST /api/account/heard {answer, text?}` une fois (`heard_at IS NULL`) ; `/api/me` → `heardAsked` ; `GET /api/admin/heard` (comptes / essais / premiers paiements par réponse, 7 et 30 j, textes « Autre ») ; `recentUsers` → `heard`, `heardText`.
- **Formulaires e-mail** : `POST /api/optin/confirm|stop` acceptent `application/x-www-form-urlencoded` (Origin toujours vérifié).

## E-mails de l'essai et « Pourquoi tu arrêtes ? » (2/12)
- **Module** : `functions/_lib/trialmail.js`. Migration **0027** (colonnes `trial_welcomed_at`, `trial_midmail_at`, `cancel_seen_at`, `cancel_asked_at`, `cancel_answered_at` sur `subscriptions` ; tables `cancel_reasons` et `cancel_texts`).
- **Éteint** tant que `TRIAL_EMAILS ≠ "1"` (wrangler.toml), et seulement si `PADDLE_ENV = "production"`.
- **Bienvenue** : webhook (`trial === 'started'`, après la réponse à Paddle) puis rattrapage par les tâches du jour sous 24 h. Montant de `nextAmount` (Paddle), sinon texte sans montant. Expéditeur `99sayso de Stalak <99sayso@stalak.app>`, réponses à contact@stalak.app.
- **3e jour** : 48 h à 4 j après le début, sans `export_nowm` depuis le début, essai pas annulé, `email_tips ≠ 0` ; sans lien de désinscription ni en-tête `List-Unsubscribe` (décision du propriétaire, 2/12).
- **Annulation vue** (`cancelAfterWebhook`, après `trialAfterWebhook`) : `scheduled_change.action = cancel` ou `status = canceled` → `cancel_seen_at` ; pas pour un essai refusé, un paiement échoué (`past_due` avant), un compte supprimé ; annulation retirée → oubliée. Aussi posé par `POST /api/trial/cancel` (qui renvoie alors `why`).
- **Question** : `/api/me` → `cancelAsk {reasons, trial, textFor, textMax}` pendant 3 jours si pas de réponse. `src/account.js` montre la carte seulement au retour de « Gérer mon abonnement » (drapeau `sessionStorage['stalak:portal']`, 2 h). `POST /api/account/cancel-why {r, x?}` (`r = skip` : fermée). Sinon e-mail unique 2 h à 3 j après (`cancel_asked_at`), un lien par réponse : `GET /api/cancel-why?s&t&l&r` (page, n'écrit rien) et `POST /api/cancel-why {s, t, r, x?}` ; t = HMAC(`AUTH_SECRET`, `cancelwhy:<sub>`), 30 jours, une seule réponse.
- **Comptage** : `cancel_reasons (day, reason, kind, delay, n)` sans compte ; `cancel_texts` (« Autre », « Il manque quelque chose », 120 caractères, e-mails et numéros masqués) effacés à 90 jours (`retention.js`).
- **Tableau de bord** : `GET /api/admin/cancels` → carte « Pourquoi ils annulent » (Entonnoir) ; carte « E-mails de l'essai » avec les aperçus `/admin/emails/<clé>-<en|fr>` (fausses données ; `/admin-demo/emails/…` sur les maquettes). Démo : `tests/fixtures/cancels-seed.mjs`.
- **Rappel avant le prélèvement** : inchangé et éteint (`TRIAL_REMINDER_EMAIL`).
## « Pro offert » (2/12)
- Secret `COMP_EMAILS` (adresses séparées par des virgules, jamais dans le dépôt) : `entitlements.js compListed` → Creator Plus dans `planFor`, pour une adresse **vérifiée** et exacte. Aucune ligne `subscriptions`, donc jamais compté comme payant au tableau de bord. `/api/me` → `entitlements.offered`. Un plan payé plus grand n'est jamais baissé.

## E-mails de l'essai : déclenchement (2/12, 19 h 05)
- `GET /api/me` → `trialmail.js maybeTrialMails` : `trialMails` au plus 1 fois par heure (`cron:trialmails`), jamais sur une maquette, après la réponse.
- Worker `workers/cloud-cleanup` (pas encore déployé au 2/12) : `TRIAL_EMAILS` et prix des essais dans son wrangler.toml ; secrets `AUTH_SECRET` (même valeur que le site), `RESEND_API_KEY`, `PADDLE_API_KEY` (facultatif) dans Workers & Pages → stalak-cloud-cleanup → Settings → Variables and Secrets.
## Badges à collectionner (2/12)
- `functions/_lib/badges.js`, migration **0028** (`user_badges`). Liste = `docs/marque/filigranes/badges.json` (test).
- `POST /api/badges/drop {exportId}` (connecté) : tirage sur le serveur (`crypto`), 1 par export, 1 / 15 s, 30 / jour / compte. Abonné → `user_badges` ; gratuit → `user_badge_pending` 24 h (`pendingUntil`), récupéré par `claimPending` au premier paiement (webhook, `/api/me` ; pendant un essai : attente prolongée jusqu'à la fin), effacé par `purgePending` (retention.js) ; maquette → tiré, rien écrit. Compteur `drop_claimed`. Compteurs `daily_counts` `drop_roll`, `drop_<rareté>`, `drop_kept`, `drop_lost`, `drop_new`.
- `/api/me` → `badges {starter, owned, keep}`. `src/account.js` → `dropBadge(exportId)`. Tableau de bord : `GET /api/admin/drops`, carte « Drops de badges ».

## Liens Spotify et phrase « Stats » (3/12)
- `PUT /api/artist` : Spotify = profil d'artiste seulement (`artist.js`, rangé sans `?si=`), `spotify.link` suivi une fois (`followSpotifyShort`), sinon `400 bad_link` `reason: not_artist`.
- `/api/me` → `stats.spotifyTracking` (= `APIFY_TOKEN` saisi) : la phrase du plan de l'accueil (`src/mobile2.js`).
- `/api/event` : `cam_open`, `cam_denied`, `cam_close_empty`, `take_gallery` (P3).
