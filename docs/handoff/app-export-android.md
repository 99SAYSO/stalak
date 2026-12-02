Statut : PRÊT

# Export Android : retour automatique à la méthode d'avant (App & montage, 2/12 19 h 30)

Demande urgente du Chef (2/12, 19 h 05). Branche `app/export-android`, partie de `main` (`404bcb3`) : **peut partir seule**, avant les branches badges et `app/connexion-vivante`.

## Le problème (base D1, 2/12)
4 exports lancés sur Android, 0 réussi. 3 plantages : l'onglet est fermé par le navigateur pendant la fabrication des images, avec WebCodecs, sur des téléphones à 4 Go, passages de plus de 60 s (`ev_xf_android_crash` 3, `path_wc`, `st_frames`, `mem_m4`, `dur_dlong`). Après le 1er plantage, l'app réessayait déjà en « léger » : ça n'a pas suffi.

## Ce qui change (Android seulement, invisible)
1. **WebCodecs plante sur un Android** (onglet fermé, retrouvé à la visite suivante) : les exports suivants passent tout seuls par **la méthode d'avant** (le passage joué et enregistré depuis l'écran, `MediaRecorder`, léger en mémoire). Retenu 14 jours sur ce téléphone (une mise à jour de Chrome peut réparer WebCodecs).
2. **WebCodecs échoue pendant l'export** (erreur d'encodeur, de décodeur, de mémoire) : le 2e essai automatique prend la méthode d'avant, et la garde.
3. **La méthode d'avant plante aussi** : WebCodecs revient, en réglages légers (comme avant).
4. Onglet fermé **après avoir quitté Stalak** : on ne change rien (WebCodecs n'y est pour rien).
5. iPhone et ordinateur : rien ne change.

Le chemin pris reste compté (`ev_xf_path_rt` / `ev_xo_*`) : le tableau de bord montrera combien d'Android passent par la méthode d'avant.

## Limites
- Pas essayé sur un vrai Android : Playwright imite un Pixel 5 (Chrome). La méthode d'avant prend autant de temps que le passage (60 s pour 60 s).
- La personne en essai qui a planté 3 fois aura encore **un** plantage au plus, s'il était déjà retenu sur son téléphone ; sinon son prochain export passe directement par la méthode d'avant. **À Comptes / au Chef** : la prévenir par e-mail une fois en ligne.

## Fichiers et tests
- `src/app.js` : `ANDROID_DEV`, `wcBadOn` / `wcBadSet` / `rtCan`, le choix dans `exportOne`, la reprise après plantage au démarrage.
- `tests/ui/export_android_ui.py` (nouveau) : 12/12. Voisins : `export_direct_ui` 14/14, `son_enregistre_ui` 26/26, `exports_rates_ui` 80/80.
- `public/index.html` : 373 353 octets.
