# Effets sur les snippets, pour les abonnés (28/12/2026)

Branche `claude/project-thread-f0o8r9`. Maquette : https://claude-project-thread-f0o8r9.stalak-site.pages.dev/fr/?abonne (vue abonné) et /fr/ (vue gratuite). Aucune migration. **Ne pas publier sans l'ok du propriétaire.**

## Ses décisions
- Gratuit : filigrane, aucun effet, juste les coupes. Abonné (`can('fx')` : Pro et Creator Plus) : effets, pas de filigrane.
- Trois effets, validés en vidéo le 28/12 à 22 h 37 (essai 6) :
  1. `clin` : le plan SUIVANT clignote 3 fois à la fin de la mesure, juste avant le 1. Toujours le plan qui apparaît juste après.
  2. `replay` : un moment se rejoue, sans zoom, à vitesse normale.
  3. `pile` : le même plan répété 2 puis 3 fois l'un au-dessus de l'autre, sans ligne.
- Pas d'écran avant l'export : la comparaison se fait sur l'écran de fin.
- À lui signaler : le bouton « Effets » revient pour un snippet (décision du 26/11 : pas de bouton).

## Dans le code
- `src/app.js` : `feltOne` / `feltBars` (mesure ressentie : kick ou 808 sur le 1, caisse claire, retour de la basse), `snipBuild` (place un effet par mesure au plus), `snipCut` (une coupe sur le 1), `fxPlan` / `fxAt` / `drawComposite` communs à l'aperçu et aux deux exports, `tape*` (petites images gardées pour le replay en lecture), `cmpMove` (comparaison animée).
- Choix gardé dans `stalak:fxsnip`. Le cadrage du plan répété est figé pendant un export (`it.fy`).
- Épilepsie : 3 flashs par seconde au plus (repère WCAG 2.3.1), contrôlé par le test. Ne pas augmenter.

## Tests
- `python3 tests/ui/effets_snippet_ui.py public/` : 36/36 (iPhone FR, ordinateur EN, gratuit et Pro, lecture, export, comparaison).
- Aussi : backend 176/176, export_long 47/47, refonte_mobile3 95/95 (mis à jour pour le bouton), refonte_mobile4 77/77, fin_export_belle 55/55, clip1 et deuxieme_snippet bons.
- `fin_export_ui` : 94/98, les 4 mêmes échecs sans ces changements (comparaison avec / sans logo, seuil de l'image).

## À retirer avant la mise en ligne
- `?abonne`, en haut de `src/app.js` : montre les effets sans filigrane sans se connecter, sur l'adresse de cette maquette seulement (la connexion n'y marche pas). Sans effet sur stalak.app.

## Limites
- Pas encore dans les packs, ni dans l'export en temps réel des vieux navigateurs.
- Pas essayé sur un vrai iPhone.
