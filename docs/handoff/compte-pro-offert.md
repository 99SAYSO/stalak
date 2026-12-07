# Compte rendu Comptes → Chef : « Pro offert » (COMP_EMAILS) (02/12/2026)

Statut : PRÊT
Branche : `compte/pro-offert` (partie de `main` a1e77e3) — à intégrer **avant** `compte/emails-essai` (demande du propriétaire). Les deux branches ne touchent pas les mêmes lignes.
Aucune migration.

## Ce qui change
- Nouveau **secret** Cloudflare `COMP_EMAILS` : adresses e-mail séparées par des virgules. Un compte dont l'adresse **vérifiée** est dans la liste a **Creator Plus** sans paiement ni Paddle. Comparaison exacte (majuscules ignorées, pas de « +tag » ni de points Gmail).
- Aucune ligne d'abonnement : le tableau de bord ne le compte nulle part comme abonné payant (ni MRR, ni abonnés, ni « Derniers inscrits » en Pro).
- Un abonné payant qui a déjà Creator Plus garde son abonnement. Un abonné Pro de la liste passe à Creator Plus, sans changer son abonnement Paddle.
- Adresse retirée de la liste → Gratuit tout de suite (au prochain déploiement qui prend le secret).
- `/api/me` → `entitlements.offered = true`. Compte : « Stalak Creator Plus · offert » / « offered », sans bouton « Gérer » (il n'y a rien chez Paddle). Petite modification dans `apSubLine` de `src/app.js` (2 clés de traduction).

## Pour le Chef (le propriétaire te le demande)
Cloudflare → Workers & Pages → stalak-site → Settings → Variables and Secrets → Add → type **Secret**, nom `COMP_EMAILS`, valeur = l'adresse du compte Stalak du propriétaire (à lui demander, jamais dans le dépôt ni dans un compte rendu). Production (et Preview si besoin), puis un nouveau déploiement.

## Fichiers
`functions/_lib/entitlements.js`, `src/app.js`, `wrangler.toml` (commentaire), `tests/backend/run.mjs`, `BACKEND.md`, `docs/audit/appsec-review-compte-pro-offert.md`, `public/` reconstruit.

## Tests
Serveur **150/150** (1 nouveau). `build.py` et `build_site.py` OK. Compte vérifié à l'écran (390 px FR, 1280 px EN) avec une réponse `/api/me` simulée : « Stalak Creator Plus · offert », bouton masqué, aucune erreur. `appsec-review` : rien à corriger.

## Pour Juridique
Rien de public : c'est un accès offert par le propriétaire, sans paiement.
