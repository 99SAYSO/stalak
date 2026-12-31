# claude/project-thread-m1zpiu (31/12) : packs de 5 à 30, paroles mot par mot, sauvegarde en ligne et badges dans la V2

**PAS EN LIGNE, attend le oui du propriétaire.** Pas de migration. Contient `main` v17 (ab4edd4) et `claude/project-thread-iv2p50` (e7233ca : « Ton compte », page de bienvenue, formules). Les deux sont à publier ensemble : publier cette branche suffit.

Sa demande : 31/12, 9 h 46 (sauvegarde en ligne, paroles mot par mot, packs de 5 à 30, « un de nos trucs les plus importants de l'abonnement Creator ») et 10 h 01 (« remettes les badges […] même avec l'abonnement, tu peux choisir si tu mets ou pas »).

## Fait (src/v2, `src/app.js` n'est pas modifié)
- **Packs 5, 10, 30** (Creator Plus) : « Coupes » → « Plusieurs vidéos d'un coup », et l'écran « C'est enregistré ». `packPan`, `packIt(n)`, `variety(n)`, `savePack` (par lots de 10 sur téléphone, un dossier compressé sur ordinateur). Un pack compte pour une dans les 12 vidéos de « Mes snippets » (`garde.js`, 60 vidéos au plus).
- **Paroles** : panneau `wstyle`. Phrase (gratuit), mot par mot et karaoké (Pro, à essayer gratuitement dans l'aperçu), 5 couleurs, écritures. Taille toujours M, en bas. Export gratuit : retour à « Phrase ».
- **Sauvegarde en ligne** (Creator Plus) : `nuage.js`, même API et même stockage que la V1. Un projet par son (`v2…`), vidéos puis prises, reprise seule après une coupure. Les anciens projets de la V1 sont sur la corde : prises et son repris, coupes refaites. Suppression en deux appuis.
- **Badges** : bouton « Badge » du montage et « Choisir » de « Ton compte » (`StalakV2.badges()`). Aucun par défaut, ou un badge gagné (en haut à gauche). Badge gagné annoncé après l'enregistrement (`#drp`). Un tirage par pack, comme dans la V1. Le choix de la V1 (`stalak:badge`) est repris et se voit dans l'aperçu.
- Aide (`functions/_lib/help-guide.js`) mise à jour.

## Essayer
- https://claude-project-thread-m1zpiu.stalak-site.pages.dev/fr/?abonne&v=1 : vue Creator Plus. Personne ne peut s'y connecter : l'espace en ligne y est simulé dans le navigateur (`nuage-essai.js`), 3 badges sont déjà gagnés et **chaque** export en fait tomber un (en vrai : 1 sur 3).
- Essayé ici (Chromium, serveur d'essai `tests/ui/cloud-server.mjs`) : pack de 5 et de 30 (30 vidéos de 11 s en 4 min 20), 3 lots de 10, deux appareils avec le même compte, montage rouvert, suppression, trois refus du serveur puis reprise, hors ligne. Serveur : 187 essais sur 187.
- Jamais essayé : vrai iPhone, vrai compte en ligne.

## Publier
1. `VERSION` est à v17 : prendre v18, ajouter la ligne dans `functions/_lib/releases.js`.
2. Refabriquer SANS `STALAK_ABONNE` : `grep -c V2_ABO public/assets/app2.*.js` = 0 et `grep -c stalak-nuage-essai public/assets/v2.*.js` = 0.
3. Les abonnés ont maintenant leurs trois fonctions : `OLD_FOR_SUBSCRIBERS` peut passer à false, mais pas avant le 31/01/2027 (mode Clip).

## Fusion avec le paywall (`claude/project-thread-rlajex`)
Conflits dans app.css, app.js, offre.js, page.html, porte.js. À garder : `#wm` visible aussi pour un abonné qui a un badge (ne pas remettre `#app.sub #wm{opacity:0}`), le calque sombre commun à `data-p=pack`, `badge` et `mark`, et `plans('pack' + n)`, `plans('nowm')`, `plans('lyrics')` à brancher sur `wall(…)`. Son texte « 10 vidéos » devient « 5, 10 ou 30 vidéos ».
