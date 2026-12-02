Statut : EN COURS (maquette à valider par le propriétaire)

# Branche `app/filigranes-formules` : les filigranes « pochoir » (demande `docs/handoff/chef-filigranes-pochoirs.md`)

Partie de main `1c42cff` (2/12). Remplace la proposition des 4 badges du 2/12 au matin, abandonnée : les badges sont ceux du propriétaire, dans `docs/marque/filigranes/`.

**Maquette** : https://app-filigranes-formules.stalak-site.pages.dev (`/fr/`). Mode d'emploi :
1. faire un montage, puis toucher l'outil « Format » (📐) à l'étape Montage ;
2. sur la maquette, un compte gratuit voit un badge au hasard dans la vidéo ;
3. le choix d'un badge se voit avec un compte Pro.

Captures : `docs/audit/maquettes/filigranes-pochoirs-2026-12-02/`
- `maquette-filigranes.png` : la feuille « Format » en Pro avec « Glace » choisi, puis une image exportée gratuite (« Dollars », en haut à droite) et une image exportée Pro (« Glace », fixe en haut à gauche), sur fond de ciel clair ;
- `fr-2-gratuit-format.png` : la même feuille pour un compte gratuit ;
- `planche-*.jpg` : les planches contact.

## Ce qui est fait (étape 1 de la demande)
- **Les badges** : `site_src/badges/` (les 4 PNG avec « stalak.app », copiés de `docs/marque/filigranes/`) et `site_src/badges/badges.json`. Une ligne par badge : `id`, `file`, `fr`, `en`, `rarete`, `gratuit`.
  - `python3 tools/badges.py` les met dans `src/app.js` entre `/*@BADGES*/` et `/*BADGES@*/` (WebP 320 px, en data URL, environ 21 Ko chacun : la version claude.ai les a aussi).
  - **Ajouter un badge** = un PNG, une ligne, relancer. Rien d'autre à changer : la liste est prête pour les drops et la collection.
- **Gratuit** :
  - à chaque vidéo, un badge du tirage (`gratuit: true` : glace, dollars, spirale ; **pas gun**), tiré au hasard ;
  - l'aperçu montre celui que portera le prochain export, et un autre est tiré après chaque export réussi ;
  - il saute de coin en coin toutes les 5 s, dans les mêmes 4 coins hors des zones de TikTok et Instagram (`WM_SAFE`), comme avant ;
  - les boutons des badges ouvrent Pro (« Sans filigrane »).
- **Pro et Creator Plus** :
  - **aucun badge par défaut** ;
  - à l'étape Montage, « Aucun » ou un des 4 badges, gun compris (le tirage du gratuit ne le contient pas, le choix d'un abonné oui ; à retirer en une ligne si le Chef le décide après sa vérification des règles des pubs) ;
  - le badge est **fixe en haut à gauche**, dans la zone visible ;
  - le choix est gardé sur l'appareil pour le prochain montage.
- **Taille** : 15 % de la largeur (de la hauteur pour un clip 16:9). Opacité 85 %.
- **Lisible sur fond clair** : un contour sombre doux, c'est-à-dire la forme élargie d'environ 1 %, adoucie, encre `#0a0d14` à 60 %, comme dans `essai-sur-video.png`. Il remplace l'ombre d'avant.
- **Aucun pseudo** sur un badge.
- **Où se fait le choix** :
  - téléphone : dans la feuille « Format » de l'étape Montage ;
  - ordinateur : dans les réglages de l'étape Montage, avant « Prises ».

  Les boutons montrent le visage du badge (le « stalak.app » est coupé dans le bouton pour mieux les distinguer). Une phrase dessous : « Vidéo gratuite : un badge au hasard… Choisis le tien, ou aucun, avec Pro » ou « Ton badge reste dans le coin du haut… Aucun par défaut. »
- `public/index.html` ne grossit pas (399 660 octets) : le choix et son style sont créés par `app.js`.

Fichiers :
- `src/app.js` : `BADGES`, `badgeNext`, `badgeMine`, `wmMark`, `wmExpMark`, `wmSprite`, `wmDraw`, `badgeUi`, textes `badge.*`, export ;
- `src/mobile3.js` : la feuille « Format » ;
- `site_src/badges/` ;
- `tools/badges.py` ;
- `tests/ui/badges_ui.py`.

## Planche contact (skill `planche-contact`)
- 4 vidéos exportées de 12 s (gratuit « Glace », gratuit « Dollars », Pro « Glace », Pro « Aucun »), une image toutes les 0,5 s : 100 images vérifiées.
- Badge lisible sur le ciel blanc et sur le bois ; jamais dans les zones rouges ; il saute d'un coin à l'autre à 5 s et à 10 s sans glisser ; la vidéo Pro garde son badge fixe en haut à gauche ; la vidéo Pro « Aucun » n'en a pas.
- **0 problème restant.**

## Tests
- `badges_ui` 23/23 (nouveau) ;
- `formules_ui` 137/137 : l'échec connu du filigrane d'une vidéo gratuite ne se produit plus ;
- `refonte_mobile3_ui` 93/93, `fin_export_ui` 98/98, `exports_rates_ui` 80/80, `vente_ui` 63/63 ;
- serveur 149/149.

## Ce qu'il reste au propriétaire
- Regarder la maquette : la feuille « Format », la taille du badge et son contour. Dire « ok » ou ce qu'il faut changer.

## Pour les étapes suivantes (rien de codé)
- La rareté est déjà dans `badges.json` ; le tirage peut la prendre en compte.
- Les badges débloqués d'un abonné iront dans son compte (avec Comptes). Pour l'instant, tout abonné peut choisir les 4.

## Goûts appliqués (skill `stalak-da`)
- Badges du propriétaire, non générés ;
- pas de pseudo ;
- choix au moment du montage ;
- un seul bouton d'action principal par écran ;
- texte lisible (blanc et contour sombre).
