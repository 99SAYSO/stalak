# L'écran de fin sans bug (31/12/2026, 7 h 38 à Paris)

Statut : **PAS EN LIGNE, attend son oui.** Branche `claude/project-thread-wg3sta`, partie de `main` `9af95f3` (`v15`). `v16` (« v2.7 »), pas de migration.
Test : https://claude-project-thread-wg3sta.stalak-site.pages.dev/fr/?abonne&v=1

Sa demande : « ça bug toujours quand on est sur la page de l'image 3 » (« Your video is ready », Creator Pro, iPhone) et « aucun bug, freeze, crash ».

## Causes
1. **Un doigt sur la vidéo ramenait la version gratuite par-dessus** (sans effets, décalée de la vraie), et elle y restait. Le curseur gratuit / Pro est caché chez un abonné mais répondait encore. Reproduit à l'identique : sa capture montre la couture à 98 % et la lueur jaune éteinte.
2. **La page refaisait tout le montage en direct** (3 prises, ralentis, effets) juste après l'export. Mesuré, téléphone simulé, 8 premières secondes : 18 images en retard et 41 sautées.
3. Le décor de scène s'arrêtait net au milieu de l'écran.

## Ce qui change
- Abonné : l'écran de fin lit le fichier exporté lui-même, avec un seul décodeur (`openMade`, `madeFilm` dans `app.js` ; `Lecteur.once`, `Lecteur.whole` dans `lecteur.js`). 0 image en retard, 0 sautée. Si le fichier est illisible, on revient au montage en direct.
- Le doigt ne change plus rien ; il relance le son si le téléphone l'avait coupé.
- Repris de `f0o8r9` (`dc942fc`), sans les nouveaux effets : l'aperçu rend sa mémoire avant l'export (`Lecteur.away`), une prise décodée à la fois sur téléphone (`gentle`), et le correctif de `functions/_lib/spotify.js`.
- Neige du montage arrêtée sous les pages ouvertes ; `.tl` isolée (curseur de la frise).
- Compte gratuit : comparaison gratuit / Pro inchangée, toujours en direct.

## Vérifié (Chromium, téléphone simulé)
Abonné avec effets, sans effets, format 4:5, page rechargée, fichier volontairement illisible, et gratuit : export, doigt, retour, 2e export, enregistré, « Mes snippets », modifier. Aucune erreur. **Jamais essayé sur un vrai iPhone ni sur Safari.** Mesuré sur la page de fin : 1 009 Mo contre 1 333.

## Avant de publier
Le site de la branche est fabriqué avec `STALAK_ABONNE=1`. Refabriquer SANS, refusionner `main`. Retour en arrière : `main` `9af95f3`.
