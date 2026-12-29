# Effets sur les snippets, pour les abonnés (28/12/2026)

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
