# Compte rendu : Sprint conversion (`app/sprint-conversion`)

Statut : EN COURS (lots 1, 2 et 3 sur 4 livrés le 7/12/2026)

Demande : `docs/handoff/chef-sprint-conversion.md` (branche `chef/sprint-conversion`). Lot 1 : conversation « Marketing & croissance ». À partir du lot 2 : conversation « App & montage ».

Maquette : https://app-sprint-conversion.stalak-site.pages.dev

Rien ne part sur stalak.app avant le « ok » du propriétaire sur la maquette.

## Lot 1 : offres et paiement (écrans 8, 12, 13) — fait

- **Écran 8, « Export your snippet »** (nouveau, `src/sprint.js`) : avant chaque export gratuit. Carte Free (0 $, « Unlimited exports », « With Stalak watermark », vrai bouton « Export for free ») et carte Pro (« MOST POPULAR », prix du mois, « No watermark », « Start my free week → », la phrase de l'essai et la ligne légale de Juridique avec la date). Lien « See all plans » vers l'écran Offres. Téléphone : plein écran ; ordinateur : colonne au centre du même ciel.
- **Écran 13, « How your free week works »** (nouveau) : avant la connexion et Paddle, dès qu'une offre avec essai est choisie (depuis l'écran 8, l'écran Offres, la feuille « All plans », la page des formules sur ordinateur). 5 lignes, date et montant calculés à partir de l'offre choisie (`trialFor`, `plAmounts`). « Continue to payment » ouvre le paiement ; « Back to my video » ne paie rien et revient à l'écran d'avant. Sans essai (compte qui l'a déjà eu, code partenaire) : pas d'écran 13, paiement direct, et l'écran 8 dit « Get Pro ».
- **Écran 12, Offres** (`src/mobile4.js`) : le haut ne change pas. Sous le bouton : récapitulatif « Today $0.00 / <date>, then every year $49.99 » (suit l'offre cochée) et lien « Keep the free version ». Le récapitulatif est sous le bouton, pas au-dessus : au-dessus, le bouton sortait de l'écran sur iPhone.
- Paddle fermé sans payer : on retrouve l'écran 8 et son montage. Formule payée pendant que l'écran 8 est ouvert : il se ferme, l'export suivant est sans filigrane.
- Compteurs ajoutés (serveur : `functions/_lib/metrics.js`, liste `EVENTS`) : `export_ask`, `export_ask_free`, `export_ask_pro`, `recap_open`, `recap_continue`, `recap_back` ; déjà acceptés pour les lots suivants : `sync_done`, `preview_auto`, `export_light_offer`, `export_light_ok`.

## Lot 2 : prises, synchro, aperçu (écrans 4 à 7) — fait (App, 7/12, téléphone)

- **Écrans 4 et 5, « Add your takes »** (`src/mobile3.js`) : « STEP 2 OF 3 », 3 places (la 3e et les suivantes « Optional »), chaque prise avec son numéro, sa durée et **une seule petite croix** (plus de + ni de −), **« Film now » et « My gallery »** côte à côte, un seul bouton jaune « Make my snippet → », grisé tant qu'il n'y a pas 2 prises.
- **Le bandeau** remplace les ronds et la bulle de la mascotte : rien à 0 prise, « 1 take added. Add 1 more! », « Syncing your takes to the beat… » tant que les prises ne sont pas toutes calées, et le **vert « 2 takes ready. You're good to go! » seulement quand elles le sont**. La ligne de nouvelles du haut (« All the takes are synced ») et la carte « Stalak monte ta vidéo » ne s'affichent plus à cette étape.
- **Écran 6, « Syncing your takes to the beat »** (nouveau, `src/sprint.js`) : « Make my snippet » se touche dès que 2 prises sont là. Si elles sont encore en cours de calage, cet écran s'ouvre : une ligne par prise (« Take 1 · Ready », « Take 2 · 62% »), la bulle « Nothing to do… ». Quand tout est prêt, le montage se fait dessous, l'écran s'efface et **l'aperçu s'ouvre et se lance tout seul**. La flèche retour ramène aux prises (rien ne s'ouvre plus tout seul). Prises déjà calées : le montage s'ouvre directement, sans cet écran.
- **Le pourcentage est vrai mais par paliers** : l'app ne mesure pas le calage en continu, elle connaît ses étapes (fichier ouvert 25 %, index lu 45 %, son décodé 80 %, calé 92 %). La barre avance d'un palier à l'autre, elle n'invente rien entre deux.
- **Écran 7, aperçu** : plus de « Version 1 », de « 39 shots » ni de « Zoom + » ; la vidéo, la frise et les **5 outils visibles sans défiler** (icônes dessinées, plus d'emoji) ; bouton jaune « Export my video ». La carte « Stalak monte ta vidéo » et la ligne « Lyrics: No lyrics » ne s'affichent plus là.
- Compteurs envoyés : `sync_done` (les prises ont fini de se caler pendant l'écran 6), `preview_auto` (l'aperçu s'est ouvert tout seul).

### À savoir (lot 2)

- **Ordinateur : rien ne change** à l'étape des prises (les + et − y restent : c'est le seul moyen de recaler à la main une prise que Stalak n'a pas su caler). Sur téléphone ils ont disparu, comme demandé. À trancher par le propriétaire s'il les veut aussi retirés sur ordinateur.
- Sur le plus petit iPhone (320 px de large), l'aperçu perd 10 px de haut pour laisser les 5 outils visibles.
- Le bouton principal passe au **jaune** à l'étape des prises et au montage (image cible). L'étape du son garde son bouton bleu jusqu'au lot 4.
- Anciens tests mis à jour pour ce nouveau dessin : `prises_objectif_ui` (bandeau, deux boutons, une croix), `refonte_mobile3_ui` (titres, bouton jaune), `apercu_prises_ui` (taille de l'aperçu sur le plus petit iPhone).

## Lot 3 : export (écrans 9 et 10) — fait (App, 7/12)

Lot 2 validé par le propriétaire le 7/12 à 11 h 29 (« ok » après son test sur la maquette).

- **Écran 9, export en cours** (téléphone) : l'igloo ne change pas. Sous la barre, une seule ligne : « About 12 s left · Keep Stalak open » (« Keep Stalak open » seul tant que la durée n'est pas connue, pour que rien ne saute). Les 4 étapes en mots courts : « Getting your takes ready », « Making the cuts and effects », « Putting everything together », « Finalizing your video (MP4) » (ces mots changent aussi sur ordinateur). Elles se cochent toujours au fil du vrai travail.
- **Écran 10, « Your iPhone ran out of memory »** (nouveau, `src/sprint.js`) : « Your takes are safe », « Same cuts, same lip sync », « Lighter file: 720p instead of 1080p » ; boutons « Export in 720p » (jaune) et « Try again in full quality ». Il s'ouvre dans deux cas, sur téléphone seulement :
  1. l'export a manqué de mémoire **dans la page**, deux fois (le 2e essai automatique de Stalak reste : il sauve des exports sans rien demander) ; l'écran remplace l'ancien message rouge « vidéo trop lourde » ;
  2. **le navigateur a fermé l'onglet** pendant l'export (le cas le plus courant sur iPhone) : à la visite suivante, l'écran s'ouvre dès que le projet gardé dans le téléphone est retrouvé. Les deux boutons font revenir les prises tout seuls, puis lancent l'export, sans repasser par « Export your snippet ».
- **Le moteur sait faire du 720p** : même montage, fait en 720 × 1280 (ou 1280 × 720 en Clip), à 5 Mbit/s au plus, avec les réglages sûrs. Vérifié : le MP4 s'ouvre, fait 720 × 1280, a la même durée, le même cadrage et le filigrane au même endroit (image comparée à celle du 1080p) ; le fichier pèse à peu près la moitié.
- Le mot du titre suit l'appareil : iPhone, iPad, « phone ». L'écran ne s'ouvre pas après un pack, ni si l'export raté était déjà en 720p (là, l'ancien message reste : passage plus court).
- Compteurs : `export_light_offer` (écran montré), `export_light_ok` (vidéo 720p faite).

### À savoir (lot 3)

- **Pas mesuré sur un vrai iPhone** : le 720p allège les images fabriquées et le fichier, mais les prises d'origine (souvent en 4K) sont toujours décodées en entier. Rien ne prouve encore que le 720p passe là où le 1080p plante : c'est à lire dans les compteurs (`export_light_offer` contre `export_light_ok`) après la mise en ligne.
- « Try again in full quality » refait l'export en 1080p avec les réglages sûrs et un débit plus léger (comme avant après un onglet fermé).
- La barre « Ton export s'est arrêté » d'avant ne s'affiche plus quand l'écran 10 s'ouvre (elle reste pour un pack ou sur ordinateur).

## Fichiers

- `src/sprint.js` (nouveau), `src/app.js` (3 blocs marqués « Sprint conversion » : `exportOne`, `plBuy`, l'objet `StalakSprint` après `mobInit()`), `src/mobile4.js` (récapitulatif et lien du paywall), `build_site.py` (le fichier `/assets/sprint.<hash>.js`), `functions/_lib/metrics.js` (noms des compteurs).
- `site_src/img/mascot-pouce.webp`, `mascot-pointe.webp` (poses officielles, pour les lots suivants).
- `tests/ui/sprint_conversion_ui.py` (nouveau).
- Lot 3 : `src/sprint.js` (écran 10), `src/app.js` (`exportOne` : 720p `S.exp720`, `S.skipAsk`, l'offre après l'échec ; `StalakSprint.light / crashed / lightGo` ; ligne `exps.keep` ; mots `xs.0` à `xs.3`), `src/markup.html` (les 4 étapes en français), `src/mobile3.js` (style de l'écran d'export).
- Lot 2 : `src/mobile3.js` (étapes Prises et Montage du téléphone), `src/sprint.js` (écran 6), `src/app.js` (paliers `tk.sp`, `sprintSync()`, bouton `#next2`, clé `sc.make`, objet `StalakSprint`), les 4 tests ci-dessus.
- Pas de migration.

## Tests

- `python3 tests/ui/sprint_conversion_ui.py $PWD/public` : **290/290 avec les lots 2 et 3** (dont un vrai export 720p et un vrai retour après onglet fermé) (iPhone 12, iPhone SE, ordinateur 1280 px ; EN et FR ; un vrai export gratuit de bout en bout).
- `node tests/backend/run.mjs` : 171/171. `build.py` passe (la version claude.ai n'a pas ces écrans : rien n'y change).
- Sous test automatique, `src/sprint.js` reste éteint sauf si le test le demande (`window.__stalakSCon`), comme les autres fichiers téléphone.

## Décidé par le propriétaire le 7/12 à 10 h

- Lot 1 testé sur la maquette : « tout est bien ».
- **« Higher quality » retiré** de la carte Pro (un export Pro a la même qualité qu'un export gratuit aujourd'hui). La carte Pro dit : « Unlimited exports », « No watermark ».
- Les deux phrases sous le bouton Pro de l'écran 8 (maquette + Juridique) restent telles quelles.
- **La suite du sprint passe à la conversation « App & montage »** (la demande avait été envoyée à Marketing par erreur). Marketing ne touche plus à cette branche.

## Pour App, qui reprend

- Partir de cette branche (`git fetch origin app/sprint-conversion`), ne pas en créer une autre : la maquette du propriétaire est liée à son nom.
- Le lot 1 vit dans `src/sprint.js` ; l'app lui parle par `window.StalakSprint` (bloc après `mobInit()` dans `src/app.js`). Les écrans des lots suivants peuvent y aller, avec le même habillage (`screen()`, `top()`, `show()`).
- Les poses `site_src/img/mascot-pouce.webp` et `mascot-pointe.webp` sont prêtes (écran 10, accueil).
- **Question ouverte sur l'écran Offres** : l'audit (`docs/audit/2026-12-06-synthese-growth-ux.pdf`, page 4) conseille de réduire le décor du haut d'environ 25 % pour mieux expliquer les offres. La demande du Chef dit au contraire que le haut ne change pas (règle du 4/12). Pas fait dans le lot 1. Le propriétaire a posé la question le 7/12 à 10 h : lui demander sa décision avant d'y toucher. Si le décor est réduit, le récapitulatif peut remonter au-dessus du bouton.
- Pas encore tranché : la fenêtre « avec / sans logo » après certains exports et l'offre à 1 €, à voir avec l'écran 11.
- Suivi par projet (un identifiant de projet sur les compteurs d'étapes) : pas commencé ; il demande une table côté serveur, à voir avec Comptes.

## Reste à faire

Lot 4 (écrans 1 à 3 et 11, barre du bas sans Stats, fin du test A/B), suivi par projet.
