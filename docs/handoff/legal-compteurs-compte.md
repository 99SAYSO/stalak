Statut : PRÊT
Branche : legal/compteurs-compte

# Juridique → Chef de projet : confidentialité, compteurs d'activité par compte (02/12/2026)

## Résumé
Correction d'une phrase **fausse depuis le 26/11** : la confidentialité disait que les compteurs ne contiennent « ni
compte ». Or `user_day_counts` (migration 0025) compte, par compte connecté et par jour : app ouverte, prises (1re, 3e),
vidéo finie, avec ou sans filigrane, heures de la première et de la dernière, effacé à 120 jours et avec le compte.
Nouveau paragraphe « Activity of your account » / « Activité de ton compte » (`#account-activity` / `#activite-compte`),
phrase de la section Cookies ajustée, date de mise à jour au 2 décembre 2026. **Vrai dès aujourd'hui : à publier vite.**

## Fichiers touchés
`site_src/privacy.html`, `site_src/fr/confidentialite.html`, `public/` reconstruit, `docs/STATUS.md` (section Juridique).
Pas de migration.

## Tests
`node tests/backend/run.mjs` 149/149 ; `node --check src/app.js` OK ; `build.py` OK ; 8 pages légales à 390 et 1280 px :
pas de défilement horizontal, aucune erreur, aucun `{{…}}`.

## Pour Comptes (à savoir)
Si vous ne comptez plus les prises que pour les comptes qui ont accepté le rappel (recommandé, voir
`docs/juridique/RELANCE_EMAIL.md`), prévenez-moi : je retire « prises filmées » du paragraphe.

## Maquette
Changement de texte visible : à montrer au propriétaire sur la maquette de la branche avant `main`.
