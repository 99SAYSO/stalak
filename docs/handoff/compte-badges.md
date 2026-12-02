# Compte rendu Comptes → Chef : badges à collectionner, côté serveur (02/12/2026)

Statut : PRÊT (côté serveur ; rien de visible dans l'app tant que App n'appelle pas la route)
Branche : `compte/badges` (partie de `main` cc8b21b)
Demande : `docs/handoff/chef-badges-drops.md` (partie Comptes)
Maquette : https://compte-badges.stalak-site.pages.dev/admin-demo/ → Entonnoir → carte « 🎲 Drops de badges » (fausses données).

## Migration 0028 (à lancer AVANT la fusion)
`migrations/0028_user_badges.sql` : table `user_badges` (compte, badge, date du premier et du dernier drop, nombre de fois). Rien n'est effacé.

## Ce qui change
- `functions/_lib/badges.js` : la liste (identique à `docs/marque/filigranes/badges.json`, vérifiée par un test) et le tirage **sur le serveur** : 1 chance sur 3, puis Commun 65 %, Rare 25 %, Épique 8 %, Légendaire 2 %, puis un badge au hasard dans la rareté. Jamais un badge de départ. Un badge avec `plan: "creator"` (aucun pour l'instant) ne tombe que chez Creator Plus.
- `POST /api/badges/drop {exportId}` (compte connecté) : un tirage par export, au plus 1 toutes les 15 s et 30 par jour et par compte. Abonné : le badge va dans sa collection. Gratuit : rien n'est gardé. Sur une maquette : tiré, rien écrit ni compté.
- `/api/me` → `badges: { starter, owned, keep }` : les 4 badges de départ pour un abonné, les badges gagnés (gardés même si la formule s'arrête, réutilisables s'il revient), et si un drop serait gardé maintenant.
- Suppression du compte : la collection est effacée.
- Tableau de bord, onglet Entonnoir : carte « 🎲 Drops de badges » (tirages, badges tombés et part attendue de 33 %, par rareté, gardés / perdus, comptes avec une collection, qui a quoi). Comptés sans la personne (`daily_counts` `drop_*`).

## Pour App (l'appel, à brancher dans `app/filigranes-formules`)
Dans `src/account.js`, prêt à l'emploi : `window.StalakAccount.dropBadge(exportId)` (dans app.js : `ACCT.dropBadge(exportId)`).
1. **Quand ?** Juste après un export **réussi** (là où l'app envoie `export_ok`), une fois par export.
2. **exportId** : un id au hasard fait une fois par export, 8 à 64 caractères `[A-Za-z0-9_-]` (par exemple `crypto.randomUUID().replace(/-/g, '')`). Le même id renvoyé deux fois ne tire qu'une fois.
3. **Réponse** : `{ drop: null | { id, rarity, isNew, kept }, keep, repeat?, limited?, preview? }`.
   - `rarity` : `commun` | `rare` | `epique` | `legendaire` (couleurs de la demande).
   - `kept: true` (abonné) : il est dans la collection (`isNew` = premier exemplaire). `account.js` l'ajoute à `state.badges.owned` et prévient les écouteurs : la collection se met à jour seule.
   - `kept: false` (gratuit) : le poser sur **cette** vidéo seulement, puis « Tu as drop un badge Rare : passe Pro pour le garder ».
   - `drop: null` : rien n'est tombé (ou `limited` / `repeat`) : ne rien montrer.
4. **Sans compte** : ne pas appeler la route (401) ; l'app tire elle-même avec les mêmes taux, rien n'est gardé.
5. **En cas d'erreur réseau** : ne rien montrer (pas de tirage local pour un compte, sinon on pourrait tricher).
6. **La collection** pour « Format » (📐) : `ACCT.state.badges` → `starter` + `owned` = badges utilisables quand `keep` est vrai ; les autres de la liste en silhouette.

## Fichiers
Nouveaux : `functions/_lib/badges.js`, `migrations/0028_user_badges.sql`, `tests/fixtures/drops-seed.mjs`, `docs/audit/appsec-review-compte-badges.md`.
Modifiés : `router.js`, `admin.js`, `admin-page.js`, `admin-demo-data.js` (regénéré), `tools/admin_demo_data.mjs`, `src/account.js`, `tests/backend/run.mjs`, `BACKEND.md`, `public/`.

## Tests
Serveur **156/156** (2 nouveaux : la liste et les taux sur 300 000 tirages ; la route). `support_ui` 64/64. `build.py` et `build_site.py` OK. Carte vérifiée à 390 et 1280 px, sans défilement horizontal. `appsec-review` : rien à corriger (un abonné tricheur peut gagner au plus 30 tirages par jour : accepté, badges décoratifs).

## Pour Juridique
Confidentialité : la collection de badges est gardée avec le compte (badge, date, nombre) et effacée avec lui. Les drops sont comptés sans la personne.
