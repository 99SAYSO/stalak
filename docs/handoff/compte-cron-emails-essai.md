# Compte rendu Comptes → Chef : les e-mails d'essai partent à l'heure (02/12/2026)

Statut : PRÊT (changement invisible : pas de maquette, règle 9)
Branche : `compte/cron-emails-essai` (partie de `main` du 2/12 au soir). Aucune migration.
Décision du propriétaire : 2/12, 19 h 05.

## Le problème vu à 14 h
Les tâches du jour (dont les e-mails d'essai) ne tournent qu'avec du trafic : `maybeCleanup` n'est appelé que sur la liste des projets en ligne et sur 2 % des événements, au plus toutes les 6 h. Le 2/12, rien n'a tourné de 7 h 27 à 14 h. **De plus, le Worker de nuit `stalak-cloud-cleanup` n'est pas déployé** : la liste des Workers du compte Cloudflare est vide (vérifié le 2/12 à 19 h 10).

## Ce qui change
1. **Côté site (marche dès la fusion, rien à saisir)** : `GET /api/me` (l'app ouverte par un compte connecté, donc aussi par les personnes en essai) lance les e-mails de l'essai au plus une fois par heure (`trialmail.js maybeTrialMails`, après la réponse). Jamais depuis une maquette (base partagée), jamais si `TRIAL_EMAILS` ≠ "1". Chaque e-mail reste envoyé une seule fois (colonnes de la migration 0027).
2. **Côté Worker de nuit** : `workers/cloud-cleanup/wrangler.toml` reçoit `TRIAL_EMAILS = "1"` et les 3 prix des essais (mêmes valeurs que le site). `index.js` appelait déjà `trialMails`. Ça servira quand le Worker sera déployé (point 3).

## Pour le propriétaire et le Chef : le Worker de nuit (facultatif, le point 1 suffit au quotidien)
Il n'existe pas encore. Pour l'avoir :
1. Le Chef le déploie une première fois : `npx wrangler deploy -c workers/cloud-cleanup/wrangler.toml` (crée le Worker `stalak-cloud-cleanup`, lancé chaque jour à 3 h 17 UTC).
2. Le propriétaire ajoute ses secrets : Cloudflare → **Workers & Pages** → **stalak-cloud-cleanup** (le Worker, pas le projet `stalak-site`) → **Settings** → **Variables and Secrets** → **Add** → Type **Secret** :
   - `AUTH_SECRET` : **la même valeur** que le secret `AUTH_SECRET` de `stalak-site` (sinon les liens « Annuler mon essai » des e-mails de nuit ne marchent pas) ;
   - `RESEND_API_KEY` : la même clé Resend que `stalak-site` (sans elle, aucun e-mail ne part) ;
   - `PADDLE_API_KEY` (facultatif) : pour le montant dans l'e-mail de bienvenue.
   Puis **Deploy** (ou relancer la commande du point 1).

## Sécurité
- Aucun secret dans le code. Le déclenchement passe par la limite `cron:trialmails` (1 par heure) ; un e-mail ne peut partir qu'une fois (réservation de colonne).
- Maquette : jamais (test).

## Fichiers
`functions/_lib/trialmail.js`, `functions/_lib/router.js` (cas `me`), `workers/cloud-cleanup/wrangler.toml`, `tests/backend/run.mjs`, `BACKEND.md`.

## Tests
Serveur **155/155** (1 nouveau : `/api/me` rattrape une bienvenue, une fois par heure, jamais sur une maquette, jamais si éteint).
