Statut : PRÊT

# Mesurer les plantages d'export, et le bandeau après un plantage (App & montage, 3/12 22 h)

Demande du propriétaire (3/12, 22 h). Branche `app/mesure-exports`, partie de main (`8f16fd04`). Pas de migration. **Le moteur d'export n'est pas touché** : on attend d'abord une semaine de chiffres.

## 1. Deux champs de plus dans `expX()` (listes fermées)
- `res` : la plus grande prise utilisée dans le montage, mesurée sur son petit côté. Valeurs : `r720` (800 px ou moins), `r1080` (jusqu'à 1 300 px), `r4k` (au-delà). Si aucun plan n'existe encore, on prend toutes les prises.
- `takes` : le nombre de prises. Valeurs : `k2` (2 ou moins), `k3`, `k4p` (4 et plus).
- Rien sur la personne ni sur la vidéo.

Où ces champs sont envoyés :
- `export_fail` (y compris `closed` et `crash`) et `export_retry` : dans `x`, avec les autres champs, comme avant ;
- `export_start` et `export_ok` : **nouveau**, un `x` qui ne contient que `{ res, takes }` (un seul export ou un pack) ;
- le plantage retrouvé à la visite suivante (`stalak:expRun`) : il contient aussi `res` et `takes`.

Code : `src/app.js` (`expRes`, `expTakes`, `expX`, `beginExport`, et les deux `export_ok`).

**Pour Comptes** :
- côté serveur, `EXPORT_X` doit accepter `res: ['r720','r1080','r4k']` et `takes: ['k2','k3','k4p']` ;
- `export_start` et `export_ok` portent maintenant `x` : il faut le compter, par exemple `ev_xs_*` et `ev_xo_*` ;
- d'ici là, le serveur ignore ces champs sans erreur (rien ne casse).

## 2. Bandeau « Reprendre mon montage » après un plantage
Quand la visite suivante trouve un export qui ne s'est jamais terminé (le navigateur a fermé la page, souvent par manque de mémoire), un bandeau s'affiche en haut. Les deux premières lignes : « Ton export s'est arrêté » et « Ton montage est gardé sur ce téléphone. Le prochain export sera plus léger. ». Dessous, le bouton « Reprendre mon montage », et un ✕.
- Le bandeau n'apparaît que s'il y a vraiment un montage à reprendre : celui gardé sur l'appareil (`LP.offered`) ou un montage déjà revenu à l'écran. Après l'exemple, il n'y a rien de gardé, donc pas de bandeau.
- Un appui rouvre le montage, comme « Reprendre ton snippet ? ». Le bandeau disparaît après l'appui, après ✕, ou dès qu'un nouvel export commence. Il ne revient pas au rechargement suivant.
- Le message de plantage d'avant reste aussi.

Code :
- `src/app.js` : `crashWas`, `crashBarUi`, et les textes `crash.*` en français et en anglais ;
- `src/theme.css` : `.crashbar`.

## Tests
- `exports_rates_ui` : 100/100. Il est étendu pour vérifier :
  - `export_start` et `export_ok` avec `res` et `takes` ;
  - le plantage avec ses champs ;
  - pas de bandeau sans montage gardé ;
  - le bandeau quand un montage est gardé, et ✕ qui le ferme ;
  - plus de bandeau au rechargement.
- Voisins : `export_android_ui` 12/12, `export_direct_ui` 14/14, `projet_local_ui` 76/76.
- Serveur : 164/164.
- `public/index.html` : 394 745 octets, sous la limite de 400 000.
