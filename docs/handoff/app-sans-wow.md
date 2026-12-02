Statut : PRÊT

# Branche `app/sans-wow` — l'aperçu « wow » de 10 s retiré proprement

Demande du propriétaire (29/11) : « ça perturbe ». Le Chef de projet avait déjà éteint le wow en urgence (`WOW_ENABLED = false`, main `b9c7801`). Cette branche retire le code.

Partie de main `b9c7801`.

## Ce qui est retiré (`src/app.js`)
- Le module du wow : `WOW`, `WOW_ENABLED`, `wowShould`, `wowFiles` (le préchargement des 4 Mo d'exemple au choix du son), `wowBox` et la carte `#wowBox` avec son style, `wowPlay`, `wowStart`, `wowClear`, `wowEnd`.
- Les appels au wow :
  - « Continuer » de l'étape 1 refait simplement `go(2)` ;
  - le changement d'étape n'enlève plus de prises d'exemple ;
  - l'export n'a plus de garde pour le wow ;
  - le son choisi n'est plus marqué `wowFresh`.
- La garde du wow dans `lpWorth` : le projet gardé dans le téléphone n'exclut plus que l'exemple.
- Les textes `wow.*`, en français et en anglais.

## Ce qui reste
- L'évènement **`step_preview`** : c'est l'activation. Il part la première fois que la personne voit son montage avec **ses propres prises**, au passage à l'étape 4. Il porte la durée depuis l'arrivée. Le serveur (`metrics.js`) ne change pas.
- Le reste de l'activation rapide ne change pas :
  - « Reprendre ton snippet ? » à la bonne étape ;
  - l'écran avant la caméra ;
  - « Montages » vide ;
  - les autres évènements d'étape ;
  - le tutoriel en 3 écrans.
  - Le style des boutons de l'écran caméra et de « Montages » vide est gardé.

## Tests
- `tests/ui/activation_rapide_ui.py` : 18/18. Le test attendait encore `#wowBox`. Il vérifie maintenant que :
  - « Continuer » mène directement aux prises ;
  - il n'y a aucune prise d'exemple, aucune lecture et aucun `#wowBox` ;
  - `step_preview` n'est pas envoyé tant qu'il n'y a pas de prise à soi.
- Tests voisins réussis : `refonte_mobile_ui` 102/102, `vente_ui` 63/63, `projet_local_ui` 76/76, `retour_arriere_ui` 10/10, `fin_export_ui` 98/98, `refonte_mobile3_ui` 93/93, `refonte_mobile4_ui` 81/81, serveur 149/149.
