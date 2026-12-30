# AppSec review : Creator Plus pris pendant la semaine à 1 € (30/12/2026)
Scope / authority : dépôt `99SAYSO/stalak`, branche `claude/project-thread-pdublb`, arbre de travail contre `83c86c6`. Fichiers : `functions/_lib/weekup.js` (nouveau), `paddle.js` (webhook, portail, changement de formule, remboursement), `entitlements.js`, `trial.js`, `trialmail.js`, `notify.js`, `trialstats.js`, `src/account.js`, `src/app.js`. Essais locaux seulement (base en mémoire, faux Paddle), lecture seule de la base réelle. Pas de compte Paddle « sandbox » : aucun vrai arrêt essayé.

Threat model :
- Biens : l'argent de la personne (ne pas payer Pro et Creator Plus), l'argent de Stalak (pas de Creator Plus gratuit), l'abonnement des autres.
- Acteurs : personne honnête, personne qui modifie la page (les identifiants de prix sont publics), Paddle (messages signés, en double, en désordre, en retard), Paddle en panne.
- Entrées : `POST /api/paddle/webhook` (signé), `GET /api/me`, la fenêtre de paiement de Paddle (`customData.user_id` écrit par la page).
- Frontière : seul Paddle dit qu'un paiement est fait. La page n'a aucun pouvoir : `buyNow` n'est qu'un affichage.

Release advice : **proceed within reviewed scope**. Premier vrai cas à suivre (Telegram).

| ID | Sévérité / confiance | Fichier | Conditions / impact | Correction / test |
|---|---|---|---|---|
| U1 | Élevé / confirmé (protégé) | weekup.js `stopWeeks` | Paddle n'arrête pas la semaine (panne, verrou) : Pro prélevé en plus de Creator Plus. | Réponse 425 : Paddle renvoie son message pendant deux jours ; en plus, un essai par heure ; après 2 h ou un refus définitif, un avis au propriétaire pour l'arrêter à la main. Tests : panne, verrou, coupure, clé refusée. |
| U2 | Élevé / confirmé (protégé) | weekup.js `replacedWeeks` | Creator Plus gratuit : la règle du 23/11 (T6 de `appsec-review-essai-gratuit.md`) reste. | On ne change pas l'abonnement en essai : Creator Plus est un achat à part, au prix normal, actif seulement une fois payé. Un essai gratuit de Creator Plus forcé dans la page reste refusé et n'arrête rien (`status = 'active'` exigé). |
| U3 | Élevé / confirmé (protégé) | weekup.js `replacedWeeks` | Arrêter l'abonnement de quelqu'un d'autre, ou un ancien abonnement normal. | Même compte, même environnement, prix de l'offre à 1 € seulement, et un abonnement plus récent payé ; une semaine finie depuis plus de 3 jours n'est jamais touchée. Lu dans la vraie base le 30/12 : 16 abonnements de l'offre, **0 serait arrêté** à la mise en ligne. |
| U4 | Moyen / confirmé (protégé) | app.js `plUpBuy`, `PL_UP_KEY` | Payer deux fois : double appui, page rechargée avant que le compte change, page restée ouverte. | Une seule fenêtre à la fois, droit redemandé au serveur juste avant, bouton éteint après le paiement (gardé 24 h dans le navigateur). Essais : triple appui, rechargement, message jamais arrivé, semaine finie entre-temps. |
| U5 | Moyen / confirmé (protégé) | weekup.js | Deux messages de Paddle en même temps (« created » et « activated ») : deux arrêts. | Verrou de 20 s par semaine (`rate_limits`), une seule demande. Test. |
| U6 | Faible / confirmé (accepté) | account.js `customData` | `user_id` vient de la page : on peut payer Creator Plus pour un autre compte, dont la semaine s'arrête alors. | Existait déjà pour tout achat. Il faut connaître l'identifiant (aléatoire, jamais montré) et payer 14,99 $ ; l'autre y gagne Creator Plus. |
| U7 | Faible / confirmé (protégé) | paddle.js `portalLinks` | Après l'achat avec une autre adresse, « Gérer mon abonnement » ouvrait la semaine arrêtée : impossible d'annuler Creator Plus. | L'abonnement qui compte d'abord. Test. |
| U8 | Info | weekup.js | Achat dans les toutes dernières minutes : Pro peut être prélevé juste avant l'arrêt. | Pas proposé dans la dernière heure ; sinon avis au propriétaire pour rembourser à la main, jamais tout seul. Test. |

Dependencies : aucune ajoutée ni changée.
Secrets hygiene : aucun secret écrit ni affiché ; `PADDLE_API_KEY` et `PADDLE_WEBHOOK_SECRET` lus dans l'environnement (valeurs factices dans les tests). Journaux : identifiant d'abonnement et code d'erreur seulement.

| Check | Statut | Commande | Résultat |
|---|---|---|---|
| Tests serveur | PASS | `node tests/backend/run.mjs` (4 parts : `PART=1/4`…) | 184/184, dont 6 nouveaux « 30/12 … » |
| Parcours entier, vraie page + vrai code du serveur + faux Paddle | PASS | `plus.js` (outils d'essai) | payé au mois et à l'an, carte refusée puis acceptée, page rechargée, Paddle en panne, fenêtre bloquée, triple appui, semaine finie, dernière heure, renouvellement déjà arrêté, mois normal ; fr et en, 320 à 1440 px, V2 et ancienne version |
| Ancien serveur, sans le nouveau droit | PASS | `semaine.js` | la page garde l'ancien comportement (« Dès le … ») |
| Vraie base, lecture seule | PASS | requête de `replacedWeeks` | 0 abonnement concerné à la mise en ligne |
| Arrêt immédiat chez le vrai Paddle | NOT RUN | pas de compte sandbox | même route et même clé déjà utilisées 3 fois en production sur une semaine à 1 €, avec `next_billing_period` ; seul `immediately` est nouveau |

Coverage / residual risk : premier vrai arrêt à suivre ; clients de Corée du Sud (Paddle peut verrouiller un abonnement pendant leur délai légal : avis au propriétaire après 2 h).
