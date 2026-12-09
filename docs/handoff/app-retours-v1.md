# Compte rendu : retours Clarity et compteurs depuis la v1 (`app/retours-v1`)

Statut : PRÊT (maquette validée par le propriétaire le 10/12/2026 à 0 h 33 ; à fusionner par le Chef, aucune migration)

Demande : message du Chef du 9/12 (4 points). Branche partie de main `fdf74fb` (v1 en ligne, Sprint conversion fusionnée).

Maquette : https://app-retours-v1.stalak-site.pages.dev

Rien ne part sur stalak.app avant le « ok » du propriétaire sur la maquette.

## Ce qu'on a trouvé

En simulant un téléphone lent (processeur ÷4, réseau 1,6 Mb/s), l'accueil changeait trois fois de visage pendant le chargement :
1. l'ancien écran (« Your song is done… », bouton bleu « Choose my song ») ;
2. puis le guide (« Make my video »), avec le bouton plus bas ;
3. puis, une dizaine de secondes après, le vrai accueil (« Your song. Your takes. Your music video. », les exemples, le bouton jaune).

Le bouton descendait de 195 px sous le doigt : c'est d'où viennent les taps « Make my video » sans effet et la CLS de 0,91. Avant que l'app soit chargée, un tap sur le bouton ou sur les exemples ne faisait rien.

## Ce qui est fait

1. **Exemples de l'accueil** (« Your snippet », « Take 1 », « Take 2 ») : un tap ouvre la vidéo en grand, depuis le début et avec le son. Son étiquette est au-dessus, le gros bouton jaune « Make my snippet » en dessous (il ferme et lance le montage). On ferme avec ✕, en touchant à côté ou avec Échap. Un tap donné avant que l'app soit prête est gardé, puis la vidéo s'ouvre dès que l'app est prête. Compteur `lob_view` (un par visite).
2. **« Make my snippet » sans effet** : l'accueil final est écrit directement dans la page (`src/markup.html` : titre, sous-titre, exemple avec images fixes, bulle). Un petit script en tête de page (`build_site.py` LOB_PRE, téléphone seulement) met la mise en page de l'accueil avant la première image. L'app la garde (`lobPre`) jusqu'à ce que le script Sprint soit là, puis reprend l'exemple tel quel (`data-pre`, sans écran noir). Le bouton dit « Make my snippet » dès le départ. Un tap avant que l'app soit prête est gardé : le bouton reste enfoncé, la flèche bat, puis « Add your song » s'ouvre dès que possible. Compteur `home_early_tap`. Rien ne recouvre le bouton : vérifié sur iPhone 12, SE, Pixel 5, iPad Mini, nouveau visiteur ou non.
3. **Exports iOS longs** : sur iPhone ou iPad, avant une vidéo de plus de 45 s en pleine qualité, l'écran « Long video: let's go easy on your iPhone » propose « Export in 720p » en premier, et « Export in full quality » en second. Il reprend l'écran 10 du Sprint, avec `why: 'long'`. Une fois par visite ; l'écran « Export your snippet » n'est pas montré deux fois. Compteur `export_long_offer`. Les compteurs du 9/12 : 3 vrais échecs iOS (2 crashs, 1 page fermée) pour 25 réussis, sur des passages de 60 s et plus.
4. **Performance mobile** :
   - CLS : sur le téléphone lent simulé, l'accueil ne bouge plus (0,188 → 0) ; le bouton reste au même endroit du début à la fin.
   - LCP : les deux polices du premier écran (Lilita One, DM Sans) sont demandées tout de suite. La mascotte de l'ancien écran n'est plus préchargée sur téléphone, à la place de celle de l'accueil (`mascot-pointe-bas`). Les exemples ont des images fixes légères (`/demo/example/take2.jpg`, `take3.jpg`, 19 Ko).
   - INP : plus de reconstruction de l'accueil ni de remplacement des vidéos pendant le chargement. Les taps faits pendant le chargement sont gardés au lieu d'être perdus.
   - Le bandeau cookies n'est pas en cause (déjà placé au-dessus de la barre le 4/12).

## Fichiers

- `src/markup.html` : accueil du téléphone écrit dans la page ; taps gardés avant que l'app soit prête (bouton et exemples).
- `build_site.py` : script de tête LOB_PRE ; préchargement des polices et de la mascotte de l'accueil ; mascotte de l'ancien écran préchargée sur ordinateur seulement.
- `src/app.js` : `lobPre`, `lobAll`, `lobUi` (reprise de l'exemple de la page), `lobTapUi` / `lobView` (vidéo en grand), proposition 720p avant un long export iOS, textes `lob.t1`, `lob.t2`, `lob.close`, `lob.tap`.
- `src/sprint.js` : écran 10 en version « vidéo longue » (`liLT`, `liL2`, `liL3`, `liLFull`).
- `src/mobile.css`, `src/style.css` : vidéo en grand, bouton en attente, accueil caché hors téléphone.
- `functions/_lib/metrics.js` : compteurs `home_early_tap`, `lob_view`, `export_long_offer`.
- `site_src/demo/example/take2.jpg`, `take3.jpg` : images fixes des exemples.
- `tests/ui/place_pages_ui.py` : préchargement des mascottes selon l'écran.

## Tests

- Serveur 171/171.
- Pages qui passent en entier : sprint_conversion, compteurs_accueil, suite_clarity, ou_est_ton_son, accueil_a, paysage_telephone, parcours_guide, refonte_mobile, refonte_mobile2 65/65, refonte_mobile3, reglages_accueil, apercu_depart, fin_export, exports_ab, projet_local, stats_tap 15/15, place_pages 27/27 (adapté au nouveau préchargement).
- Échecs qui existent déjà sur main (vérifié sur une copie de main) : refonte_mobile4 57/59, retours_26_11, activation_rapide, analytics.
- accueil_ab 22/23 : la bulle de l'ancienne version b (plus montrée depuis la fin du test A/B) est à 1,5 px du titre au lieu de 4. Cause : les polices arrivent plus tôt.
- guide_tous et fondu_duree n'ont pas pu tourner : WebKit n'est pas installé ici.

## À vérifier sur un vrai téléphone

Les vrais chiffres Clarity (LCP, INP, CLS) quelques jours après la mise en ligne.
