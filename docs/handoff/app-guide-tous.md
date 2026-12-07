Statut : PRÊT

# Le guide de la mascotte pour tout le monde + la bannière cookies qui ne cache plus le bouton (App & montage, 4/12 7 h 45)

Demandes du propriétaire (4/12, 7 h). Branche `app/guide-tous`, partie de main `9536765d`. Pas de migration. Pages : `index.html` 356,6 Ko, `fr/index.html` 358,7 Ko (inchangées).
Démo : `docs/audit/maquettes/guide-tous-2026-12-04/guide-tous.mp4` (41 s, iPhone 12, anglais).

## 1. Le guide pour tout le monde (téléphone)
- Il ne se cache plus quand une vidéo a déjà été faite sur l'appareil (`snipMade()` retiré de la règle). Nouveaux marqueurs de version 2 : `stalak:gd2` (« off » = guide fini ou fermé) et `stalak:gd2:<bulle>` (home, 1b, 2b). Les anciens marqueurs (`stalak:gd:home`, `stalak:m3tip1b/2b`) sont ignorés : les anciens utilisateurs, et le propriétaire, le voient une fois.
- Avec ou sans compte : connecté, la bulle « Tap here to make your video » est sous la carte « New edit » et pointe vers « Make my video » (avant : pas de bulle du tout pour un compte connecté).
- Il s'arrête quand le parcours est fait (écran de fin d'un export) ou quand la personne le ferme : petite croix ronde sur chaque bulle (accueil, étapes, « Looks fire. Export it! »).
- « See the guide again / Revoir le guide » le relance : dans l'aide (une question proposée de plus) et dans le profil (la ligne « Revoir le tutoriel » devient « Revoir le guide » quand le guide est là). L'aide se ferme et on revient sur l'accueil.
- Le bouton principal qui pulse reste pour tout le monde, même sans bulle (accueil, étapes, export).

## 2. La bannière cookies (téléphone)
- Dans l'app, elle n'apparaît qu'après le premier toucher : le premier écran (et son bouton guidé) reste entier.
- Elle n'apparaît jamais par-dessus une feuille ou une fenêtre de l'app (« Où est ton son ? », outils du montage, caméra, aide, paywall) : elle attend, ou se met de côté le temps qu'elle soit ouverte.
- Plus petite et collée tout en bas, pleine largeur. **Mêmes mots qu'avant** (rien à relire par Juridique), « Refuse » exactement comme « Accept » (taille, graisse, couleur, 44 px de haut).
- Pendant qu'elle est là, les barres du bas de l'app (barre d'onglets, « Continue », « Export my video », cube d'aide, conseils) remontent au-dessus d'elle : le bouton montré par la mascotte reste entier. Après « Refuse » ou « Accept », tout redescend.
- Ordinateur et pages du site : inchangé (même bannière, tout de suite).

## Petits défauts corrigés au passage (iPhone SE)
- « Refrain » dépassait de son bouton à l'étape 1 en français.
- La ligne « 9:16 · 0:15 2 takes · with watermark » sous « Export my video » sortait de l'écran.

## Tests
- Nouveau : `tests/ui/guide_tous_ui.py <public>` : **101/101** (WebKit ; iPhone 12 et SE ; anglais et français ; appareil neuf, appareil qui a déjà fait des vidéos, compte connecté ; à chaque écran le bouton qui pulse est entier, ni sous la bannière ni sous la barre d'onglets ; croix ; « Revoir le guide » dans l'aide et le profil ; fin d'export ; ordinateur inchangé).
- Mis à jour : `mesure_ui` 132/132 (sur téléphone, un toucher avant d'attendre la bannière).
- Relancés : `parcours_guide_ui` 71/71, `accueil_ab_ui` 23/23, `refonte_mobile3_ui` 93/93, `refonte_mobile4_ui` 77/77, `refonte_mobile2_ui` 65/65, `aide_glacon_ui` 12/12, `paysage_telephone_ui` 14/14, `place_pages_ui` 27/27.
