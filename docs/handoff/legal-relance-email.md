Statut : PRÊT (à fusionner SEULEMENT avec les changements d'App et de Comptes ci-dessous)
Branche : legal/relance-email (construite sur legal/compteurs-compte)

# Juridique → Chef de projet : e-mail de relance « Tes 3 prises t'attendent » (02/12/2026)

## Résumé
Vérification complète dans `docs/juridique/RELANCE_EMAIL.md`. **Verdict : ne pas allumer `NUDGE_EMAIL` pour l'instant.**
Aujourd'hui la case de consentement n'existe pas dans l'app, donc la relance ne partirait qu'aux adresses de la liste
« conseils » du 7/11, qui n'ont pas accepté ce rappel et à qui la confidentialité promet que leur adresse n'est pas
rattachée à un compte.

## Fichiers touchés
- `site_src/privacy.html`, `site_src/fr/confidentialite.html` : section « Reminder of an unfinished edit » / « Rappel d'un
  montage pas fini » (`#reminder` / `#rappel`), ligne Resend. `public/` reconstruit.
- `docs/juridique/RELANCE_EMAIL.md` (nouveau).

## Conditions pour fusionner cette branche et mettre `NUDGE_EMAIL = "1"`
1. **App** : la case (jamais cochée d'avance, texte exact `TIPS_TEXT` FR/EN) sous les prises pour un compte connecté, et
   dans le compte pour cocher/décocher (`PUT /api/account/emails`).
2. **Comptes** : retirer de `projectNudges` le repli sur `email_optins` (ne garder que `u.email_tips = 1`), adapter le test.
3. **Comptes + propriétaire** : adresse postale (boîte postale ou domiciliation, pas celle des parents) dans le pied des
   e-mails de conseils et de relance (CAN-SPAM). J'attends l'adresse du propriétaire.
4. Ensuite seulement : fusionner cette branche (confidentialité) en même temps.

## Migration SQL
Aucune.

## Tests
- `node tests/backend/run.mjs` : 149/149. `node --check src/app.js` OK, `build.py` OK.
- 8 pages légales à 390 et 1280 px : pas de défilement horizontal, aucune erreur, aucun `{{…}}` ; ancres présentes.

## Maquette
Changement de texte des pages légales : à montrer au propriétaire sur la maquette de la branche avant `main`.

## Skills utilisés
Aucun skill spécifique : lecture du code, recherche web (FTC, CNIL), script Playwright de contrôle.
