# claude/project-thread-iv2p50 (31/12) : ancienne version fermée, page de bienvenue, « Ton compte »

**PAS EN LIGNE, attend le oui du propriétaire.** Pas de migration. Partie de `main` 9af95f38 (v15).

## Fait
- `/v1/` et `/fr/v1/` ramènent à l'accueil pour les visiteurs et les gratuits (`functions/_lib/oldversion.js`). Tous les abonnés la gardent : le propriétaire veut garder packs de 5 à 30, mot par mot et sauvegarde en ligne (31/12, 9 h 46), et la V2 ne les a pas encore (fil « Remettre packs, paroles et sauvegarde »). Quand elle les aura : `OLD_FOR_SUBSCRIBERS = false`, pas avant le 31/01/2027 (mode Clip).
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
- Badges : sa demande du 31/12, 10 h 01 (« remettes les badges […] même avec l'abonnement, tu peux choisir si tu mets ou pas »). Ils sont de nouveau dans les formules, tarifs et conditions ; ne sont plus vendus que : tailles de texte et calage au tap.
- « Ton compte » a une carte « Tes badges » (compte.js, `D.allBadges()` dans porte.js). Son bouton « Choisir » n'apparaît que si `StalakV2.badges()` existe : c'est le fil « Remettre packs, paroles et sauvegarde » qui la fait, avec le gain en fin d'export et le choix.
- **Ne pas publier ces textes avant ce fil, ou garder l'ancienne version ouverte aux abonnés** (elle a le choix du badge). main v17 (effets) est fusionnée ici.
- Page des formules de la V2 : `src/v2/formules.json`, appliqué par `porte.py` et `fabrique.py` (`src/markup.html` et `src/app.js` ne changent pas). Et `site_src/fr/tarifs.html`, `pricing.html`, `fr/conditions.html`, `terms.html`.

## Reste
- E-mail aux abonnés : aucun pour l'instant. Il en faudra un 30 jours avant la fermeture complète.
- Jamais essayé : vrai iPhone, vrai paiement.

## 31/12, 10 h 25
La branche m1zpiu (packs, mot par mot, sauvegarde en ligne, choix du badge) est fusionnée ici. Page de bienvenue et conditions mises à jour : ces fonctions sont dans la nouvelle version. À publier ensemble, en v18.
