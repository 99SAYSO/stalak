# Compte rendu Comptes → Chef : e-mails d'essai et raison de l'annulation (02/12/2026)

Statut : EN COURS (code fini et testé ; attend le « oui » du propriétaire sur les textes EN/FR de la maquette, puis passe PRÊT)
Branche : `compte/emails-essai` (partie de `main` 34a8582)
Demande : `docs/handoff/chef-emails-essai.md`
Maquette : https://compte-emails-essai.stalak-site.pages.dev/admin-demo/ → onglet « Entonnoir », cartes « Pourquoi ils annulent » et « E-mails de l'essai » (aperçus EN/FR, téléphone et ordinateur). Aperçu direct d'un e-mail : `/admin-demo/emails/welcome-en` (clés : welcome, welcome-year, welcome-offer1, welcome-noamount, midtrial, why-trial, why-paid, page-why, reminder ; `-en` ou `-fr`).

## Tout est éteint
`TRIAL_EMAILS = "0"` dans wrangler.toml. Rien ne part et aucune question n'est posée tant que ce n'est pas `"1"`, et seulement pour les vrais paiements (`PADDLE_ENV = "production"`). Les annulations, elles, sont déjà notées (heure seulement) dès la migration, pour la carte.

## Migration 0027 (à lancer AVANT la fusion, après le « oui » du propriétaire)
`migrations/0027_trial_emails.sql`, rien n'est effacé :
- 5 colonnes sur `subscriptions` : `trial_welcomed_at`, `trial_midmail_at` (chaque e-mail une seule fois), `cancel_seen_at` (l'annulation vue), `cancel_asked_at` (e-mail « pourquoi » parti), `cancel_answered_at` (réponse reçue ou carte fermée) ;
- table `cancel_reasons` : un compteur par jour, raison, sorte (essai gratuit / offre 1 € / payant) et délai (moins d'1 h / moins de 24 h / plus) ; ni compte ni e-mail ;
- table `cancel_texts` : le petit texte libre facultatif, sans lien avec le compte, effacé au bout de 90 jours ;
- 2 index.

## Ce qui change
1. **Bienvenue dans l'essai** (une fois, au vrai début de l'essai, webhook Paddle ; rattrapé par les tâches du jour sous 24 h si Resend ne répond pas) : langue du compte, signé « 99sayso de Stalak », réponses vers contact@stalak.app. Ce que l'essai débloque, 3 choses à essayer, bouton « Ouvrir Stalak », puis encadré « Ton essai, en clair » : date de fin, montant réel demandé à Paddle (sinon phrase sans montant), et comment l'arrêter en 2 gestes (bouton « Annuler mon essai » → page qui confirme, lien signé déjà existant). Version propre à l'offre à 1 €.
2. **3e jour** (48 h à 4 j après le début) : seulement sans vidéo sans filigrane depuis le début, jamais après une annulation ni à un compte désinscrit des conseils. **Sans lien de désinscription** (décision du propriétaire, 2/12) : un seul e-mail, lié à l'essai qu'il a commencé.
3. **Rappel avant le prélèvement** : rien allumé, rien changé (`TRIAL_REMINDER_EMAIL`). Son texte est visible dans les aperçus (« reminder »).
4. **« Pourquoi tu arrêtes ? »** : une seule question, facultative.
   - Dans l'app : une carte quand la personne revient de « Gérer mon abonnement » dans les 2 h (faite par Comptes dans `src/account.js`, rien à faire pour App). La croix = « passé », jamais redemandé.
   - Sinon : un seul e-mail court, 2 h à 3 jours après l'annulation, un lien par réponse (signé, valable 30 jours, une seule réponse, ne contient pas d'e-mail). Le lien ouvre une page avec la réponse déjà cochée et un bouton « Envoyer » (un GET n'enregistre rien, à cause des scanners de messagerie).
   - Aussi sur la page d'annulation de l'essai (après « C'est annulé »).
   - Pas posée : essai refusé par le serveur, paiement échoué, compte supprimé, annulation retirée, personne qui a encore un autre abonnement.
5. **Tableau de bord** : carte « Pourquoi ils annulent » (7 / 30 j : annulations par sorte, délai, part qui répond, tableau des raisons, textes libres) et carte « E-mails de l'essai » (aperçus).

## Plus aucun lien de désinscription dans les e-mails (décision du propriétaire, 2/12)
- E-mail du 3e jour : sans lien ni en-tête `List-Unsubscribe`.
- Relance d'un montage pas fini (`activation.js`, éteinte) et e-mail de confirmation des conseils (`optin.js`) : lien et en-têtes retirés, remplacés par « Réponds simplement « stop » à cet e-mail » (réponses vers contact@stalak.app).
- La phrase des cases a changé (nouvelles versions de consentement `v2-2026-12-02`) :
  - conseils de fin de vidéo : « … Je peux me désinscrire à tout moment en répondant « stop » à un e-mail. » / « … I can unsubscribe at any time by replying “stop” to any e-mail. » (`optin.js`, `src/markup.html`, `src/app.js`, et la citation dans `privacy.html` / `fr/confidentialite.html`) ;
  - relance et conseils du compte : « … depuis mon compte ou en répondant « stop » à un e-mail. » (`activation.js` `TIPS_TEXT`).
- Les anciens liens déjà envoyés (`/api/emails/stop`, `/api/optin/stop`) marchent toujours.
- **À faire à la main** : chaque réponse « stop » doit être traitée (adresse effacée des conseils, ou case des conseils décochée sur le compte), au plus tard sous 10 jours ouvrés (règle américaine CAN-SPAM). La conversation « Mails » peut les repérer dans stalak.alaska@gmail.com.

## Fichiers
Nouveaux : `functions/_lib/trialmail.js`, `migrations/0027_trial_emails.sql`, `tests/fixtures/cancels-seed.mjs`, `docs/audit/appsec-review-compte-emails-essai.md`.
Modifiés : `paddle.js` (appel après le webhook, `prevStatus`), `trial.js` (jeton et lien « pourquoi », exports), `router.js` (2 routes, `cancelAsk` dans `/api/me`, bloquées sur maquette), `mail-layout.js` (blocs `steps` et `choices`), `cloud.js`, `workers/cloud-cleanup/index.js`, `retention.js`, `admin.js`, `admin-page.js`, `functions/admin/[[path]].js` et `functions/admin-demo/[[path]].js` (aperçus, `frame-src 'self'`), `src/account.js` (carte), `admin-demo-data.js` (regénéré), `wrangler.toml`, `BACKEND.md`, tests.

## Tests
- Serveur : **153/153** (4 nouveaux tests).
- `support_ui` **64/64** (admin-page.js touché), `analytics_ui` 76/76, `mesure_ui` 132/132.
- `build.py` et `build_site.py` passent ; syntaxe de `src/app.js` et `src/account.js` OK.
- Captures vérifiées : e-mails EN/FR à 390 px et 1280 px sans défilement horizontal, carte de l'app EN/FR à 390 px, cartes du tableau de bord.
- `appsec-review` : rien à corriger (`docs/audit/appsec-review-compte-emails-essai.md`).

## Pour App
Rien à faire : la carte est dans `src/account.js`. Contrat si App veut la placer autrement : `/api/me` → `cancelAsk {reasons, trial, textFor, textMax}` ; `POST /api/account/cancel-why {r, x?}` (`r = skip` pour fermer).

## Pour Juridique
- **Désinscription sans lien** (décision du propriétaire, 2/12) : vérifier que « répondre « stop » » suffit en France (CNIL, LCEN) et aux États-Unis (CAN-SPAM) pour les e-mails de conseils, et la nouvelle phrase des cases et de la page de confidentialité.
- **Écart à corriger déjà en ligne, sans lien avec cette branche** : les conditions EN (« We email you to confirm… and again 2 days before the first full-price charge ») et FR (« puis un rappel 2 jours avant le premier prélèvement au prix normal ») promettent pour l'offre à 1 € un e-mail de confirmation et un rappel 2 jours avant. Notre rappel est éteint depuis le 23/11 (`TRIAL_REMINDER_EMAIL`). L'e-mail de bienvenue de cette branche couvrirait la confirmation, mais pas le rappel. À trancher : rallumer le rappel (au moins pour l'offre à 1 €) ou corriger la phrase.
- Essai gratuit : les conditions disent seulement « Paddle t'envoie en général un e-mail avant la fin de l'essai », sans promesse de notre rappel : cohérent avec un rappel éteint.
- Confidentialité, à ajouter : l'e-mail de bienvenue de l'essai (service, lié à l'achat) ; l'e-mail du 3e jour (conseil d'usage pendant l'essai, **sans lien de désinscription** par décision du propriétaire du 2/12 : confirmer qu'il peut passer pour un e-mail de service lié à l'essai, en France et aux États-Unis (CAN-SPAM)) ; l'e-mail et la carte « Pourquoi tu arrêtes ? » ; les données : heures d'envoi et d'annulation sur l'abonnement, compteurs des raisons sans compte, texte libre facultatif sans lien avec le compte, **effacé après 90 jours (à valider)**.

## Ce qui reste au propriétaire
1. Regarder les textes sur la maquette et dire « oui » (ou ce qu'il faut changer).
2. Après le « oui » : le Chef lance la migration 0027, fusionne, puis le propriétaire met `TRIAL_EMAILS = "1"` dans wrangler.toml (ce n'est pas un secret) quand Juridique a validé la confidentialité.
