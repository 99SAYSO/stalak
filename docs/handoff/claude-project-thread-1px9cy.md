Statut : PRÊT, validé par le propriétaire le 24/12 à 12 h 35 (« ok nickel »), EN LIGNE le 24/12
Branche : claude/project-thread-1px9cy
Maquette : https://claude-project-thread-1px9cy.stalak-site.pages.dev (français : /fr/)

Résumé : audit mobile du 23/12, n° 4, 6, 7, 11, 14, 15 et 16 (choisis par le propriétaire). Téléphone surtout ; l'ordinateur ne change pas d'aspect.
- **4** Ouverture : 1,5 s au lieu de 5 s environ, première visite seulement (marqueur `stalak:splash`). Plus de GSAP pour elle : `splash.js` est écrit dans la page. Accueil touchable après 1,1 s (4,2 s avant), un toucher la passe.
- **6** Son mis, aucune vidéo : « Filmer maintenant », « Choisir mes vidéos », « Garder mon son pour plus tard ». Le son et le passage restent dans le téléphone (IndexedDB) et reviennent par « Créer mon snippet », puis « Continuer avec “…” ». Sur iPhone, on dit que Safari peut l'effacer après 7 jours. Ce n'est PAS la carte d'accueil n° 5 (non retenue). Dès la 1re prise : « Filmer » et « Ma galerie » côte à côte, comme avant.
- **7** Android : Quick Share, enregistreur vocal, « Ouvrir mes fichiers », Google Photos ; plus de mots d'iPhone.
- **11** « Pick your best part » / « Choisis ton meilleur passage », quelle que soit la durée.
- **14** Écrans de moins de 600 px de haut : l'étape du passage, les prises et le montage tiennent mieux.
- **15** Zones à toucher de 44 px sur les écrans du parcours.
- **16** Page d'accueil sur téléphone, 1re visite : 5,2 Mo → 1,7 Mo. Vidéos d'exemple légères dans `/demo/lob/` ; les 12 badges ne sont plus dans le code (`/assets/badge-….webp`, chargés à la demande). L'export attend le badge ; s'il ne vient pas, la mascotte est dessinée à la place : une vidéo gratuite a toujours son filigrane.

Compteurs : `song_later`, `song_later_back` (`functions/_lib/metrics.js`).
Fichiers touchés : `src/splash.js`, `src/mobile3.js`, `src/app.js`, `src/markup.html`, `src/mobile.css`, `src/mobile2.js`, `src/mobile4.js`, `build_site.py`, `functions/_lib/metrics.js`, `site_src/demo/lob/`, `tests/ui/`, `public/`.
Migration SQL : aucune

Tests : serveur 174/174 ; accueil_confort_ui (nouveau : iPhone SE, 320 px, iPhone 13, Pixel 7), refonte_mobile_ui 108/108, refonte_mobile3_ui 95/95, refonte_mobile4_ui 77/77, sprint_conversion_ui (lot 2 adapté ; sur la fusion des trois branches : 437/438, le dernier corrigé puis lot 4 132/132), parcours_guide_ui 64/64, badges_ui 27/27, badges_drops_ui 32/32, projet_local_ui 76/76, place_pages_ui 27/27, fin_export_belle_ui 55/55, export_retrouve_ui 17/17 (iPhone fr), export_android_ui 12/12. Ordinateur 1280 et téléphone 390, FR et EN : pas de débordement ni d'erreur.
Connu : prises_objectif_ui 20/22, les 2 mêmes échecs que sur main (`take_res` ajouté depuis). guide_tous_ui non lancé (il lui faut WebKit).
Reste : mise en ligne (faite avec les branches 2761i3 et y8aipm par le fil « offre et après-export »). À l'intégration, `src/mobile3.js` et `src/app.js` sont aussi touchés par le fil « aperçu ».
