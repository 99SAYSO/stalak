# claude/project-thread-iv2p50 (31/12) : ancienne version fermée, page de bienvenue, « Ton compte »

**PAS EN LIGNE, attend le oui du propriétaire.** Pas de migration. Partie de `main` 9af95f38 (v15).

## Fait
- `/v1/` et `/fr/v1/` ramènent à l'accueil (`functions/_lib/oldversion.js`). Exception, sa décision du 31/12 (6 h 45) : abonnés d'avant le 1/01/2027, jusqu'au 31/01 inclus, comme promis dans le mail du mode Clip. `OLD_FOR_SUBSCRIBERS = false` ferme pour tous. Le moteur de la V1 chargé derrière la V2 n'est pas touché.
- `/api/me` : `entitlements.old`, seul cas où la ligne « L'ancienne version » se montre dans « Mon compte ».
- Page après abonnement (`V2.merci`) et « Ton compte » (`account()`), dans `src/v2/compte.js` et `compte.css`.
- `functions/_lib/spotify.js` : même correctif que f0o8r9, sans lui Cloudflare refuse les mises en place.

## Essayer (site fabriqué avec STALAK_ABONNE=1 seulement)
`/fr/?voir=merci`, `merci-creator`, `compte`, `compte-creator`, `compte-gratuit` : faux compte.

## Publier
1. Fusionner `main`, choisir le numéro (f0o8r9 et les fils de l'écran de fin et du paywall touchent aussi src/v2) : `main` v16 (85d777bb) est fusionnée ; `VERSION` est à v16, prendre le suivant, ajouter la ligne dans `functions/_lib/releases.js`.
2. Refabriquer SANS `STALAK_ABONNE` : `grep -c V2_ABO public/assets/app2.*.js` = 0.
3. Pousser `main` avant la branche.

## Textes corrigés (31/12, version de test)
- Page des formules de la V2 : `src/v2/formules.json` (textes remplacés et lignes enlevées), appliqué par `porte.py` et `fabrique.py`. `src/markup.html` et `src/app.js` ne changent pas, l'ancienne version garde ses textes.
- `site_src/fr/tarifs.html`, `pricing.html`, `fr/conditions.html`, `terms.html`, `functions/_lib/help-guide.js` (lignes des formules).

## Reste
- Une cinquantaine de guides (`site_src/*.html`, `site_src/fr/*.html`), `llms.txt`, deux avis de clients et la confidentialité citent encore packs, karaoké, 100 Go ou badges.
- Conditions, section des changements : e-mail 30 jours avant un changement important. Le mail du mode Clip disait « Le reste de ton abonnement ne change pas » : prévenir les abonnés actuels de la fin des packs, du mot par mot, des badges et de la sauvegarde en ligne. Décision du propriétaire.
- Jamais essayé : vrai iPhone, vrai paiement.
