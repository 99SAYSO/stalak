Statut : PRÊT

# Où on perd des gens entre la 1re prise et la vidéo (App & montage, 2/12, 21 h)

Demande du Chef (2/12, 20 h 43, point 2). Source : base D1, `step_visits` du 25/11 au 2/12, par visite unique.

| Après le choix du passage | Visites | Montage vu | Export lancé | Vidéo faite |
|---|---|---|---|---|
| 0 prise | 24 | 0 | 0 | 0 |
| 1 ou 2 prises | 32 | 22 | 12 | 10 |
| 3 prises et plus | 59 | 56 | 36 | 18 |

## Ce que ça dit
1. **24 personnes choisissent leur passage et ne filment jamais.** Pas de compteur pour savoir si c'est la caméra refusée, la peur de filmer, ou autre chose.
2. **1 → 3 prises : l'écran pousse à s'arrêter.** Après la 1re prise, « Continuer » devient le gros bouton bleu et « Filmer une prise » passe en blanc. Aucun objectif (« 3 prises ») n'est donné : seulement « plus tu en as, plus le montage est varié ».
3. **Avec 3 prises, 1 export sur 2 échoue (36 → 18), contre 10 sur 12 avec 1 ou 2 prises.** Plus de prises = plus de mémoire. Les plantages iPhone « temps réel » (1/12) et Android (2/12) sont corrigés ; il reste des plantages iPhone pendant les images, surtout sur les passages de plus de 60 s.
4. **Montage vu → export lancé (78 → 48).** L'export en un appui est en ligne depuis le 2/12 au matin : à relire le 5/12.

## Propositions (maquettes `docs/audit/maquettes/prises-export-2026-12-02/`)
- **P1. Un objectif clair : 3 prises** (`prises-avant-apres.png`). Trois ronds de progression (caméra et liste) ; après la 1re prise, la bulle de la mascotte « Belle prise ! Encore 2 et je coupe entre elles » avec un conseil (« un autre endroit ou un plan plus serré ») ; « Filmer la prise 2 » devient le bouton bleu, « Continuer avec 1 prise » un simple lien. Rien n'est bloqué. À 3 prises, « Continuer » redevient le bouton bleu.
- **P2. Passage de plus de 60 s sur téléphone** (`export-long.png`) : avant l'export, une feuille « Ton snippet fait 72 s » propose « Exporter 30 s » (le meilleur moment, choisi par Stalak) ou « Exporter les 72 s ». Moins de plantages, et des vidéos plus courtes (mieux regardées sur TikTok). Le choix reste à la personne.
- **P3. Compter le moment « 0 prise »** (comme les compteurs d'accueil) : caméra ouverte, caméra refusée, caméra fermée sans prise.

## Décisions du propriétaire (2/12, 21 h 05)
P1 (objectif 3 prises) et P3 (compter « aucune prise ») : démo d'abord. P2 (passage long) : pas pour l'instant.

## Démo de P1 (2/12, 21 h 40)
`docs/audit/maquettes/prises-export-2026-12-02/prises-3.mp4` (15 s, HyperFrames, source dans `demo-p1/`). Les prises 2 et 3 sont raccourcies (un appui = une prise) pour que la démo reste courte ; dans l'app on repasse par la caméra comme pour la 1re.

## P3, invisible à l'écran (rien à montrer en démo)
Compteurs une fois par visite, comme ceux de l'accueil : `take_cam_open` (caméra ouverte), `take_cam_denied` (caméra refusée ou impossible), `take_cam_none` (caméra fermée sans aucune prise), `take_import` (prise importée depuis la galerie). Ils diront pourquoi 24 personnes sur 115 choisissent leur passage sans jamais filmer. Comptes : 4 noms à ajouter côté serveur, comme `home_*`.

## Codé (3/12, après le « ok » du propriétaire) — P1 et P3, pas P2
Branche `app/prises-export`, **main fusionné dedans le 3/12** (export Android, test A/B de l'accueil, compteurs). Peut partir seule, sans migration.

**Règle du propriétaire : au moins 2 prises, pas de maximum, 3 est un conseil.**
- `src/app.js` : `MIN_TAKES = 2` dans `canGo` (téléphone **et ordinateur**, Reel **et Clip**). Le bouton « Continuer » de l'étape 2 dit pourquoi il attend : « Filme 2 prises pour continuer » (0 prise), « Encore 1 prise et je coupe entre elles » (1 prise). Il n'existe pas de « Continuer avec 1 prise ». Message de la caméra après une prise : « Prise {n} enregistrée ✓ · pour la {m}, change d'endroit ou rapproche-toi ».
- `src/mobile3.js` (téléphone) : sous le titre, « Au moins 2 prises : Stalak coupe entre elles sur le rythme » ; des ronds qui se remplissent (3 au départ, un de plus à chaque prise après la 3e, jamais de limite) avec « 3 prises conseillées » → « 1 prise · encore 1 pour continuer » → « 2 prises · tu peux continuer » → « {n} prises ✓ » ; la bulle de la mascotte après chaque prise ; « Filmer la prise {n} » est le bouton bleu tant qu'il y a moins de 2 prises ; les mêmes ronds dans la caméra, au-dessus du bouton rouge. Rien de tout ça avec le son d'exemple. Le bouton qui attend reste lisible (texte foncé sur bleu clair).
- **Une vidéo importée du téléphone compte comme une prise** (vérifié par le test).

**P3 (compteurs, une fois par visite, seulement avec son propre son)** : `take_cam_open`, `take_cam_denied` (refusée ou impossible), `take_cam_none` (caméra fermée sans aucune prise), `take_import`. Côté serveur : `TAKE_STEPS` dans `functions/_lib/metrics.js` (même mécanique que `home_*` ; avec la version A/B de l'accueil s'il y en a une). **Comptes** : à toi de voir pour une carte au tableau de bord.

**À savoir** : en mode Clip, quelqu'un qui n'a qu'une seule longue vidéo ne peut plus continuer (règle des 2 prises, appliquée partout comme demandé). Un projet déjà enregistré avec 1 prise s'ouvre toujours, mais il faudra une 2e prise pour revenir à l'étape suivante. Textes FR / EN à faire relire par Marketing (`TX.*.s2`, `g0`–`gN`, `b1`–`b3s`, `recN` dans `mobile3.js` ; `nav.more1`, `nav.more2`, `rec.done` dans `app.js`). Pas essayé sur un vrai iPhone.

Capture du vrai écran : `docs/audit/maquettes/prises-export-2026-12-02/prises-dans-l-app.png`.

## Tests
`prises_objectif_ui` 20/20 (nouveau : iPhone 12 FR et EN avec une fausse caméra, import, 4 prises, compteurs, caméra fermée / refusée, son d'exemple, ordinateur). Serveur 157/157. `prises_ui` 24/24, `export_direct_ui` 14/14, `son_enregistre_ui` 26/26, `compteurs_accueil_ui` 5/5, `accueil_ab_ui` 23/23, `export_android_ui` 12/12, `refonte_mobile3_ui` 92/93 (même échec que sur main : la carte du son sur iPhone SE), `activation_rapide_ui` 16/18 (même résultat que sur main). `public/index.html` : 375 918 octets.
