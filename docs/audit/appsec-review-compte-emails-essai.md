# AppSec review — compte/emails-essai (02/12/2026)
Scope / authority: dépôt 99SAYSO/stalak, branche `compte/emails-essai` partie de `main` 34a8582 ; relecture du code changé et de ses appelants, tests locaux seulement (base SQLite en mémoire, faux Paddle et faux Resend). Rien testé contre la production. Exclus : le reste du serveur, Paddle et Resend eux-mêmes.
Threat model :
- Biens : l'adresse e-mail des abonnés, le statut de leur abonnement, les réponses (raisons), la boîte d'envoi (réputation de l'expéditeur), le tableau de bord.
- Acteurs : un abonné, un inconnu qui a un lien (transfert d'e-mail, scanner de messagerie), un autre site (CSRF), quelqu'un qui devine des liens.
- Entrées : webhook Paddle (signé), `GET/POST /api/cancel-why` (lien signé), `POST /api/account/cancel-why` (connecté), `/api/me` (`cancelAsk`), `/admin/emails/*` (Cloudflare Access), `/admin-demo/emails/*` (maquettes seulement, fausses données), tâches du jour.
- Frontières : navigateur → serveur ; Paddle → webhook ; serveur → Resend ; tableau de bord → cadre d'aperçu.
Release advice : on peut continuer dans ce périmètre (tout est éteint derrière `TRIAL_EMAILS = "0"`).

| ID | Gravité / confiance | Fichier | Conditions / impact | Correction / test |
|---|---|---|---|---|
| A1 | Faible / confirmé (par conception) | trialmail.js `whyLink` | Le lien de l'e-mail permet à qui le reçoit (transfert) de répondre une fois à la place de la personne. Il ne montre ni e-mail ni compte, n'agit pas sur l'abonnement, expire 30 jours après l'annulation. | Accepté. Test : jeton d'un autre abonnement et faux jeton refusés (404), réponse prise une seule fois. |
| A2 | Info | trialmail.js `cleanWhyText` | Le texte libre peut contenir des données personnelles. Il est gardé à part, sans lien avec le compte, 90 jours ; adresses e-mail et longs numéros masqués à l'enregistrement ; affiché au tableau de bord par `textContent`. | Test : « me@x.com », « 06 12 34 56 78 » remplacés ; purge à 90 j. |
| A3 | Info | admin pages | Le cadre d'aperçu est autorisé (`frame-src 'self'`) ; la page d'aperçu n'a aucun script, `frame-ancestors 'self'`, `X-Frame-Options: SAMEORIGIN`, cadre `sandbox="allow-same-origin"` sans scripts. Données inventées seulement. | Tests : aperçu derrière Access (403 sans jeton), démo 404 hors maquette. |

Vérifications :
| Contrôle | Statut | Méthode | Preuve |
|---|---|---|---|
| Lien signé (HMAC AUTH_SECRET, séparé de celui de l'annulation), comparaison à temps constant | PASS | lecture `trial.js whyToken`, `trialmail.js subForWhy` ; test « why are you stopping » | jeton de `trial/cancel` refusé sur `cancel-why` |
| Usage unique | PASS | `UPDATE … WHERE cancel_answered_at IS NULL` | 2e réponse → `already` |
| Un GET n'écrit rien (scanners de messagerie) | PASS | test : GET puis aucune ligne `cancel_reasons` | idem |
| CSRF sur les POST | PASS | `checkCsrf` (JSON + Origin) | Origin étrangère → 403 |
| Pas d'e-mail dans les réponses ni les liens | PASS | tests `doesNotMatch(/@/)` | idem |
| Limite de débit | PASS | 20/h par IP (lien), 20/h par compte (app) | lecture router.js |
| Injection HTML (page, carte, tableau de bord) | PASS | valeurs vérifiées par motif (`sub_…`, hex 64) avant d'être écrites dans le script ; carte et tableau en `textContent` | lecture |
| Pas d'écriture depuis une maquette (base partagée) | PASS | `PREVIEW_BLOCKED` étendu aux 2 POST | lecture router.js |
| Production seulement, éteint par défaut | PASS | `trialMailsOn` = `TRIAL_EMAILS = "1"` et `PADDLE_ENV = production` | tests « off / sandbox : nothing » |
| Dépendances | PASS | aucun paquet ajouté | `git diff` sans package.json |
| Secrets | PASS | aucun secret dans le code ; `AUTH_SECRET` et `RESEND_API_KEY` déjà existants | lecture |
| Avis de sécurité en ligne sur des dépendances | NOT RUN | aucune dépendance nouvelle | — |

Coverage / residual risk : pas de test sur un vrai Resend ni un vrai Paddle ; le délai de réponse du webhook de Paddle n'est pas mesuré (la carte relance `/api/me` 2 fois en 6 s).
Suite : rien à corriger avant la maquette.
