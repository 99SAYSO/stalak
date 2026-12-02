Statut : PRÊT (à fusionner EN MÊME TEMPS que la fonction badges d'App et de Comptes)
Branche : legal/badges

# Juridique → Chef de projet : badges à collectionner (02/12/2026)

## Résumé
- Conditions FR/EN section 4 « Filigrane et badges » (`#badges`) + ligne Pro ; confidentialité FR/EN (`#badges`).
- **Page publique « Drop rates » / « Taux de drop »** (`site_src/drop-rates.html`, `site_src/fr/taux-de-drop.html`), dont le
  tableau est **calculé au build depuis `badges.json`** (petit bloc « Juridique » dans `build_site.py` + paire dans le plan du
  site). Chiffre corrigé : chaque rare = 4,2 % (pas 4,1 %).
- Détail, lignes rouges (ne jamais vendre de chance) et 8 demandes à App/Comptes : `docs/juridique/BADGES.md`.

## À faire par les autres (résumé)
- **App** : message aux gratuits vrai (« Passe Pro pour garder tes prochains badges », sauf si Comptes garde le dernier
  badge 7 jours) ; lien « Drop rates » sur l'écran du drop et dans la collection ; pas de fausse urgence.
- **Comptes** : tirage avec les valeurs de `badges.json` ; `"dropDailyLimit"` dans `badges.json` ; collection inutilisable
  hors abonnement mais gardée.
- **Marketing** : pas le « Faux gun » dans les pubs payantes ; la page peut servir la vidéo « drop rate ».

## Fichiers touchés
`site_src/terms.html`, `site_src/fr/conditions.html`, `site_src/privacy.html`, `site_src/fr/confidentialite.html`,
`site_src/drop-rates.html` (nouveau), `site_src/fr/taux-de-drop.html` (nouveau), `build_site.py` (bloc Juridique),
`public/` reconstruit, `docs/juridique/BADGES.md`, `docs/STATUS.md`. Pas de migration.
Conflit attendu, simple : la date « mise à jour » de la confidentialité avec `legal/compteurs-compte` (garder 2 décembre).

## Tests
`node tests/backend/run.mjs` 154/154 ; `node --check src/app.js` OK ; `build.py` OK ; 10 pages (légales + Taux de drop)
à 390 et 1280 px : pas de défilement horizontal, aucune erreur, aucun `{{…}}`.

## Skills utilisés
Aucun skill spécifique : lecture du code, rédaction, script Playwright de contrôle.
