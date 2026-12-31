# Export, depth map et effets à déplacer (30/12/2026, nuit)

Branche `claude/project-thread-f0o8r9`, partie de `main` `2868f453` (v12). Test : https://claude-project-thread-f0o8r9.stalak-site.pages.dev/fr/?abonne&v=35 . Aucune migration. **PAS EN LIGNE : attend son essai et son oui.** Remplace la section suivante (v=31). À jour avec main v15 : publier en **v16**.

**31/12, 7 h 47, son essai de la v=34 sur iPhone : l'export va au bout (« le site a pas crash »)**, mais micro-coupures, iPhone qui chauffe, et les poignées des effets et le curseur de lecture restent visibles par-dessus l'export et les écrans d'après. Fait dans la v=35 :
- Bâtons : `.tl` sans contexte d'empilement, ses `z-index` passaient par-dessus les `.page`. Corrigé par `isolation:isolate` (sans `overflow:hidden`, les blocs dépassent exprès).
- Rien ne tourne plus pour rien : neige `#snow` arrêtée sous une page, neige de `#pMake` en CSS, « C'est enregistré ! » lit la vidéo enregistrée (`okPlay`) au lieu de refabriquer le montage, « Mes snippets » ne le rejoue plus derrière sur téléphone (`behind`).
- La branche `claude/project-thread-wg3sta` (écran de fin, `3826525`) est fusionnée ici : l'écran de fin lit le fichier exporté. **Si celle-ci est publiée, l'autre l'est aussi** (même entrée `v16` dans `releases.js` ; compléter son texte avec les effets, ou prendre v17 si l'autre est partie avant).
- Contrôlé (Chromium, téléphone simulé) : export, fin, doigt sur la vidéo, retour, 2e export, enregistré, autres coupes, Mes snippets, sans erreur ; 0 image de montage par seconde pendant l'export et après l'enregistrement ; écran de fin sans image en retard. 186/186. La chauffe elle-même n'est pas mesurable ici : à confirmer sur son iPhone. L'encodage en chauffe toujours une partie.

**31/12, 7 h 07, son essai de la v=33 sur iPhone : la page s'est fermée pendant l'export**, avec Rejoue, Ralenti, Saccade, Coule, Bave et un filtre (sans Depth map). Cause très probable, pas prouvée sur un vrai iPhone : la mémoire. Corrigé dans la v=34 :
- Avant l'export, l'aperçu rend tout ce qu'il gardait (`Lecteur.away`) : lecteurs, réserve d'images, morceaux de fichiers, et le worker MediaPipe (`Faces.end`), le plus lourd. Sur téléphone il se ferme aussi après 30 s sans servir, et se rouvre seul.
- Pendant l'export, les grandes images d'un effet sont faites à son tour et rendues après (`past` dans `sortie.js`), et une seule prise est décodée à la fois sur téléphone (`porte.py`, `gentle`).
- Mesuré dans Chromium, téléphone simulé, mêmes effets et filtre : pointe de la page pendant l'export 1 012 Mo au lieu de 1 363. Durée inchangée. Vidéo comparée à celle d'avant : mêmes images aux mêmes moments. Annuler puis reprendre, ajouter Depth map, réexporter : sans erreur.
- `functions/_lib/spotify.js` : un test du serveur échouait au changement de mois et bloquait toute mise en place. Corrigé, 186/186.

**31/12, 6 h 59, son essai de la v=33 sur iPhone : « ça a l'air de bien marcher », mais il veut les mains détachées sur iPhone.** Fait dans la v=34 :
- Le calcul détaillé (Depth Anything V2 Small) réécrit pour le moteur déjà chargé (MediaPipe) : `site_src/vendor/voit-1/proche.tflite`, 25,5 Mo (limite Cloudflare : 26,2 Mo par fichier), images de 196 x 350. Résultat identique à 99,98 % à l'original. Fabriqué par `tools/profondeur/vers-tflite.py`.
- Mémoire de la page dans Chromium : 438 Mo, contre 430 avec le calcul léger de la v=33 et 570 avec le moteur de la v=32.
- Le calcul léger (`relief.tflite`) ne sert plus qu'après une page fermée en plein calcul. Marque renommée `stalak:relief2`.
- Contrôlé : parcours complet (son, 2 vidéos, Depth map, Flash relief, export) en forçant le calcul iPhone. Pas essayé sur un vrai iPhone.
- Cette section remplace, pour iPhone et Safari, le calcul léger décrit dessous.

**31/12, 0 h 10, son essai de la v=32 : Depth map fermait la page, deux fois de suite.** Cause mesurée, pas prouvée sur un vrai appareil : la mémoire (moteur de Safari, WebKitGTK : page de 1 à 1,8 Go avec le calcul fin). Corrigé dans la v=33 :
- Calcul fin (Depth Anything V2, `/vendor/relief-2/`) seulement sur ordinateur avec Chrome ou Edge (`roomy` dans `src/v2/visage.mjs`). iPhone, Android, Safari, Firefox : calcul léger (MiDaS, `/vendor/voit-1/relief.tflite`), environ +100 Mo au lieu de +240 (mesuré dans Chromium). Silhouette nette, mains fondues dans le corps.
- Page fermée en plein calcul : marque `stalak:relief1` dans localStorage. La fois d'après, calcul léger ; encore une fois, l'effet est refusé avec un message.
- Un visage introuvable (vieux Safari) ne fait plus échouer un effet.
- `/vendor/*` est en cache un an : tout changement de `worker.mjs` demande un nouveau nom de dossier.
- Contrôlé : son Chrome (calcul fin, export), téléphone simulé (calcul léger, export), réouverture d'un montage puis Depth map. Le calcul léger ne tourne pas dans WebKitGTK (pas de WebGL dans un worker) et l'export n'y a pas abouti en 30 s : **iPhone et Safari jamais essayés pour de vrai.**

## Sa demande
30/12, 22 h 46 : l'export « a pas mal galéré » avec plusieurs effets, la depth map est « moins bien réussie qu'avant », et pouvoir placer l'effet où on veut, avec sa durée, « vraiment facilement ».

## Ce qui est fait
- **Export** : l'export refaisait toute l'analyse de chaque effet au lieu de reprendre celle de l'aperçu ; au-delà de 6 effets analysés en même temps, ils se chassaient de la mémoire (effet perdu ou recalculé sans fin) ; ajouter ou enlever un effet déplaçait et recalculait les autres. Les trois sont corrigés : analyse partagée (`Lecteur.keyOf`, `Sortie.prepare`), deux analyses à la fois (`Styles.ready`), les effets posés ne bougent plus (`S.put`, `held()`).
- **Depth map** : MiDaS remplacé par Depth Anything V2 Small, celui de la vidéo d'essai (`site_src/vendor/relief-2/`, 31 Mo plus 4 à 7 Mo de moteur, chargés seulement pour Depth map et Flash relief, dans un worker fermé après 12 s). Carte graphique si le navigateur le permet, sinon processeur, une image sur 3 ou 4 et le mouvement suivi entre les deux.
- **Placer soi-même** : dans Effets et sous la vidéo, chaque effet est un bloc rose sur la frise. On le glisse (il saute de temps en temps), on tire son bord blanc (1 à 4 temps). Rien à régler sinon. Rejoue et Ralenti se déplacent seulement là où une coupe le permet, sans changer de durée. Code : `Montage.places`, `ends`, `byHand`, et `slideFx`, `move1` dans `app.js`. Gardé dans le brouillon et dans « Mes snippets » (clé `put`). Un remix garde les effets déplacés à la main.

## Vérifié
- 3 000 montages au hasard, 14 923 gestes : 0 faute.
- Son Chrome (Mac), exemple de l'appli, 7 effets : 3 exports sur 3, 6 s, 3,8 s et 2,2 s. Depth map prête en 8 s la première fois, puis 2 s ; 0 image en retard pendant les ajouts.
- Téléphone simulé au doigt, ordinateur à la souris : sans erreur. Parcours gratuit pas rejoué. **PAS essayé sur un vrai iPhone ni sur Safari.** L'appareil de son essai n'est pas connu.

## Avant de publier
`main` `000a104a` (v13, sans l'offre à 1 $) est déjà fusionnée ici le 31/12, après l'essai dans son Chrome ; parcours, glisser et export rejoués sur téléphone simulé. Reste : refabriquer SANS `STALAK_ABONNE`, ajouter `v14` en tête de `functions/_lib/releases.js`, refusionner `main` si elle a encore avancé.

---

# Les effets gardés après son tri (30/12/2026, soir)

Branche `claude/project-thread-f0o8r9`, code `e7438b94`, partie de `main` `2868f453` (v12). Test : https://claude-project-thread-f0o8r9.stalak-site.pages.dev/fr/?abonne&v=31 . Aucune migration. **PAS EN LIGNE : attend son essai et son oui.**

## Sa demande
30/12, 21 h 11 : « c'est bon c'est trié par contre depth map je veux aucun texte, ecriture etc dessus, juste l'effet genre ». Son tri : 28 gardés, 20 enlevés.

## Ce qui est fait
- Gardés : Rejoue, Ralenti, 13 styles d'avant (sans Acide), et 13 nouveaux : Depth map, Flash relief, Billets, 1 par 1, Visage calé, Panneaux, Miroir, Papier, Vieille télé, Saccade, Coule, Bave, Mains.
- **Clignote et 1, 2, 3 sont enlevés de cette version, mais sont ENCORE EN LIGNE** : ils partiront du site avec cette version, sur son oui.
- Flash relief : 2,5 flashs par seconde au plus (épilepsie), plus lent que le reel.
- Mains : seulement si ses deux mains forment un cadre. 1 par 1, Panneaux : seulement si la personne est bien détourée. Jamais sur un moment où la vidéo coupe elle-même (vidéo déjà montée). Un effet exigeant prend la place d'un autre du même genre au lieu d'être refusé.
- Modèles ajoutés dans `site_src/vendor/voit-1/` : `relief.tflite` (MiDaS v2.1 small, MIT, 17 Mo, chargé seulement pour Depth map et Flash relief), `mains.task` (Apache 2.0, 7,5 Mo, seulement pour Mains).

## Vérifié
- Placement : 5 112 montages au hasard, 0 faute (relancé après les corrections, sans faute signalée).
- Son Chrome (Mac), exemple de l'appli : 60 images/s, 0 en retard ; Depth map prête en 6 à 9 s la première fois, Mains 3 s, les autres 1 s ; premier export de 16 s en 7 à 10 s, 2,3 s ensuite.
- **1 export raté sur 25 environ**, le tout premier, message « L'export n'a pas marché ». Pas reproduit en 9 premiers exports sur page neuve. Cause NON trouvée : à surveiller.
- Téléphone simulé, ordinateur, parcours gratuit : sans erreur. PAS essayé sur un vrai iPhone.

## Avant de publier
Refabriquer SANS `STALAK_ABONNE`, monter le numéro de version (encore `v12`), refusionner `main`.

---

# Les effets du reel, à poser sur un snippet (30/12/2026)

Branche `claude/project-thread-f0o8r9`, code `86878833`, partie de `main` `2868f453` (v12). Test : https://claude-project-thread-f0o8r9.stalak-site.pages.dev/fr/?abonne&v=30 . Aucune migration. **PAS EN LIGNE : attend l'essai et le oui du propriétaire.**

## Sa demande
30/12, 17 h 46 : « on devrait aussi l'ajouter à stalak enfaite mdrrr ils sont super stylé » (les 15 effets du reel recréés pour Stalak Clip).

## Ce qui est fait
- 14 styles dans le panneau Effets, après les 4 d'avant : Chaleur, Code, Nuit, Clones, Éclats, Glace, Feu, Rouge, Repérage, Fantôme, Paillettes, Acide, Étoiles, Négatif. 13 viennent du reel, le Négatif est un ajout.
- Écartés : n° 11 (datamosh, visage illisible) et n° 14 (cadre des mains, il faut filmer le geste exprès).
- Un style = un look sur UN plan, 0,5 à 2 s, qui part d'une coupe ou d'un temps. Jamais deux à la suite, jamais juste après un clignotement.
- Choix de Claude, à valider : aucun style allumé d'office ; réservés aux abonnés comme les 4 autres (essai libre dans l'aperçu) ; quand il n'y a plus de place, le premier choisi s'éteint avec un message.

## Où
`src/v2/styles.js` (dessin WebGL2, le même pour l'aperçu et l'export), `visage.mjs` (visage, silhouette, points, dans un worker), `montage.js` (`looks()` : où ils tombent), `lecteur.js`, `sortie.js`, `app.js`, `page.html`, `app.css`, `fabrique.py`. Modèle ajouté : `site_src/vendor/voit-1/seg.tflite` (250 Ko, chargé seulement si besoin). `src/app.js` non touché. Les anciens effets de la V1 (jamais publiés) sont retirés de la branche.

## Vérifié
- 5 124 montages au hasard : 0 faute de placement. 19 sans aucune place ; dans 268, un effet d'avant perd sa place au profit du style alors que son bouton reste allumé (toléré).
- Son Chrome (Mac), avec l'exemple de l'appli : 60 images/s, 0 image en retard ; 1er style prêt en 1 s, puis 0,3 s ; export 1080x1920 de 15 s en 7,5 s, styles aux bons moments.
- iPhone simulé 390x844, ordinateur, parcours gratuit 375x667 (sans effet, avec filigrane) : sans erreur.
- PAS essayé sur un vrai iPhone : fluidité et temps d'export à regarder là en premier.

## Avant de publier
Refabriquer SANS `STALAK_ABONNE` (`python3 build_site.py --domain stalak.app --email contact@stalak.app`, puis `python3 build.py`), monter le numéro de version (encore `v12` ici), refusionner `main`. Outils d'essai : `/mnt/project-files/effets-abonnement/styles-du-reel/outils/`.

---

# Avant : les 4 premiers effets (28 et 29/12), EN LIGNE dans la V2 depuis le 29/12

Branche `claude/project-thread-f0o8r9`. Maquette : https://claude-project-thread-f0o8r9.stalak-site.pages.dev/fr/?abonne (vue abonné) et /fr/ (vue gratuite). Aucune migration. **Ne pas publier sans l'ok du propriétaire.**

## Ses décisions
- Gratuit : filigrane, aucun effet, juste les coupes. Abonné (`can('fx')` : Pro et Creator Plus) : effets, pas de filigrane.
- Trois premiers effets, validés en vidéo le 28/12 à 22 h 37 (essai 6) :
  1. `clin` : le plan SUIVANT clignote 3 fois à la fin de la mesure, juste avant le 1. Toujours le plan qui apparaît juste après.
  2. `replay` : un moment se rejoue, sans zoom, à vitesse normale.
  3. `pile` : le même plan répété 2 puis 3 fois l'un au-dessus de l'autre, sans ligne.
- 29/12, 10 h 21 : jamais un seul clignotement (3, ou 2 si une coupe est trop proche). 10 h 23 : le plan répété, pas forcément à la fin, et jamais avec le visage coupé (« on voit que le haut de mon crâne »).
- 29/12, 11 h 38 à 11 h 58, d'après un Reel fait sur Triller (essai 8 validé : « très très beau, c'est parfait ») : `glisse` (le plan part à vitesse normale et descend petit à petit à 0,35, jamais d'un coup), `lent` (plan entier à 0,4), tous deux finis par un flash blanc sur le 1 (0,45 s de montée, 0,5 s de descente). Ralenti fluide comme CapCut : images créées entre les images. PROPOSITION de Claude, appliquée : un de chaque au plus par snippet, jamais deux ralentis de suite (les lèvres décalent pendant le ralenti).
- Pas d'écran avant l'export : la comparaison se fait sur l'écran de fin.
- À lui signaler : le bouton « Effets » revient pour un snippet (décision du 26/11 : pas de bouton).

## Dans le code
- `src/app.js` : `feltOne` / `feltBars` (mesure ressentie : kick ou 808 sur le 1, caisse claire, retour de la basse), `snipBuild` (place un effet par mesure au plus), `snipCut` (une coupe sur le 1), `fxPlan` / `fxAt` / `drawComposite` communs à l'aperçu et aux deux exports, `tape*` (petites images gardées pour le replay en lecture), `cmpMove` (comparaison animée).
- Ralentis : `SLOW`, `sloT` (vitesse), `snipSlow` (le plan qu'il leur faut), `SLO` (tout le reste) : `flowKit` mesure le mouvement entre deux images dans les deux sens, dans un worker (environ 0,04 s par paire en 180 × 320) ; `SLO_FS` déplace et mélange (WebGL2) ; `SloMaker` pour les exports, image par image ; `sloLook` prépare l'aperçu quand rien ne joue (aussi en lecture sur ordinateur). `FrameSource.pairAt` donne les deux images autour d'un moment.
- Choix gardé dans `stalak:fxsnip`. Plan répété (29/12) : `site_src/vendor/voit-1/face.mjs` (BlazeFace seul, environ 4 Mo compressés, dans un worker) repère le visage aux endroits possibles, pour les abonnés avec les effets allumés seulement ; ce n'est pas la « Meilleure prise auto », qui reste éteinte. `pileLook` regarde, `pileFace` vérifie que le visage tient en entier dans la bande sur toute la durée, `snipHold` ajuste la coupe ; sinon un autre effet prend la place. Une fois par snippet au plus, 2 montages sur 3 visent le milieu, Régénérer le déplace.
- Épilepsie : 3 flashs par seconde au plus (repère WCAG 2.3.1), contrôlé par le test. Ne pas augmenter.

## Tests
- `python3 tests/ui/effets_snippet_ui.py public/` : 52/52 le 29/12 (`844` ou `ordinateur` en 3e argument pour une moitié ; iPhone FR, ordinateur EN, gratuit et Pro, lecture, export, comparaison).
- Aussi : backend 176/176, export_long 47/47, refonte_mobile3 95/95 (mis à jour pour le bouton), refonte_mobile4 77/77, fin_export_belle 55/55, clip1 95/95 ; deuxieme_snippet bon le 28/12, 69/72 le 29/12 (une vignette dessinée trop tard sur une machine lente, pareil sans les changements du 29/12).
- `fin_export_ui` : 94/98, les 4 mêmes échecs sans ces changements (comparaison avec / sans logo, seuil de l'image).

## À retirer avant la mise en ligne
- `?abonne`, en haut de `src/app.js` : montre les effets sans filigrane sans se connecter, sur l'adresse de cette maquette seulement (la connexion n'y marche pas). Sans effet sur stalak.app.

## Limites
- Navigateur sans worker de module ni OffscreenCanvas (iPhone avant iOS 16.4) : pas de plan répété, les deux autres effets seulement.
- Repérage pas fini au moment de l'export : pas de plan répété dans cet export.
- 29/12, 14 h 28, il ne tombait sur aucun ralenti : (1) `snipBuild` en met maintenant un dans chaque montage où un plan le permet (27 sur 27 avec l'exemple, 3 rythmes) ; (2) Lecture attend que le ralenti soit prêt (`sloHold`, 3 s au plus ; 1 à 1,7 s sur son Mac juste après un remix). Au-delà de 3 s, ou sans WebGL2 : le plan normal et le flash.
- Un remix lancé pendant la lecture reprend là où elle en était : un ralenti placé plus tôt ne se voit pas (comportement d'avant, non changé).
- Une main très rapide ou qui passe devant le visage reste un peu floue pendant le ralenti.
- Pas encore dans les packs, ni dans l'export en temps réel des vieux navigateurs.
- Pas essayé sur un vrai iPhone.

## Vu dans le vrai Chrome du propriétaire (MacBook Air, 29/12, 12 h 30)
- Aperçu : 60 images par seconde, aucune figée pendant le ralenti, blanc total à 3,08 s ; ralenti préparé en 0,7 s. Export de 12 s avec effets : 1,8 à 2,0 s, comme sans effets.
- **À corriger à part, déjà là sans ce travail** : l'encodeur vidéo s'arrête souvent (« export : Encoding error »). L'appli réessaie seule et réussit le plus souvent, sinon « L'export n'a pas marché ». Compté : 9 erreurs et 1 échec sur 7 exports sans effets, 14 erreurs et 0 échec sur 7 avec effets ; sur la maquette `claude-project-thread-0e4074` (sans ce travail), 7 erreurs et 3 échecs sur 8. Pas mesuré sur stalak.app. Cause pas trouvée (encodeur du Mac occupé, ou réglage).
