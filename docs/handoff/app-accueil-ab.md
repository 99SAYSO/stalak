Statut : PRÊT

# Accueil du téléphone : test A/B « aujourd'hui » contre « snippet + mascotte qui guide » (App & montage, 2/12 20 h 45)

Demande du propriétaire (2/12 : « il faut tenter plusieurs écrans d'accueil et voir lequel convertit le mieux »). Démo validée (« ok », 20 h 09) : `accueil-v5.mp4` sur la branche `app/parcours-pertes`. Branche `app/accueil-ab`, partie de `app/compteurs-accueil` (elle la contient : **mettre celle-ci en ligne suffit**). Pas de migration.

## Ce qui change
- **Chaque téléphone tire une version au hasard, une fois, et la garde** (sur l'appareil seulement) : « a » = l'accueil d'avant, « b » = la nouvelle. Seulement l'accueil **sans compte connecté**. Les ordinateurs ne sont pas dans le test.
- **Version b** : la vidéo d'exemple du site (`/demo/edit.mp4`, 408 Ko, chargée seulement en version b) tourne en boucle, sans son, à la place de la grande mascotte, avec « Fait avec 3 prises · ★ 4,7 » dessus et la petite mascotte à côté. Pour quelqu'un qui **n'a jamais fait de vidéo sur ce téléphone** : la bulle « Appuie ici pour créer ton premier snippet ! » pointe le bouton, qui a un contour jaune qui bat ; la phrase sous le titre laisse la place à la bulle. Après une première vidéo : la vidéo d'exemple reste, sans bulle ni contour jaune.
- « Réduire les animations » : le même écran, sans mouvement.
- Capture du vrai écran : `docs/audit/maquettes/parcours-2026-12-02/accueil-b-dans-l-app.png`.

## Pas encore fait
- **« Ton dernier snippet » à la place de la vidéo d'exemple** pour ceux qui reviennent (idée du propriétaire) : à faire ensuite, il faut d'abord vérifier que l'app garde la dernière vidéo sur le téléphone.
- Pas essayé sur un vrai iPhone.

## Comment lire le résultat (base D1, `daily_counts`)
Une fois par visite, par version : `ab:home_view:a|b` (accueil vu) → `ab:home_song:a|b` (« Choisir mon son ») → `ab:step_song:a|b` (son chargé) → `ab:step_export_ok:a|b` (vidéo faite). Avec ~95 visites par jour : environ 2 semaines avant de conclure. App relit les chiffres le 9/12 et le 16/12.

## Pour Comptes
- `functions/_lib/metrics.js` : `home_view` ajouté à `EVENTS` / `HOME_STEPS` ; liste `AB = ['a', 'b']` ; compteurs `ab:<étape>:<version>` pour les `home_*` et les `step_*`.
- `src/account.js` : une ligne dans `event()` pour laisser passer `ab` (« a » ou « b » seulement).
- Une carte « Test de l'accueil » au tableau de bord serait utile, si tu veux.

## Pour Marketing
Deux textes nouveaux, FR et EN, à relire : `hb.bub` (« Appuie ici pour créer ton premier snippet ! » / « Tap here to make your first snippet! ») et `hb.tag` (« Fait avec 3 prises » / « From 3 takes »).

## Tests
`accueil_ab_ui` 23/23 (nouveau : iPhone 12 FR/EN, iPhone SE, version a, déjà une vidéo, ordinateur, moins d'animations). Serveur 157/157. `compteurs_accueil_ui` 5/5, `ou_est_ton_son_ui` 23/23, `export_direct_ui` 14/14, `refonte_mobile_ui` 102/102. `public/index.html` : 375 918 octets (limite 400 000). Sous test automatique, l'accueil reste en version « a » sauf si le test demande l'autre.
