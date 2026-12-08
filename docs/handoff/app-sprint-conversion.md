# Compte rendu : Sprint conversion (`app/sprint-conversion`)

Statut : PRÊT (maquette entière validée par le propriétaire le 8/12/2026 à 19 h 25 : les 4 lots, les 4 séries de retouches, la qualité de l'aperçu, le projet gardé sur iPhone et le correctif des exports ratés ; à fusionner par le Chef, aucune migration)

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

## Lot 4 : accueil, son, passage, fin (écrans 1 à 3 et 11) — fait (App, 7/12, téléphone)

Lot 3 validé par le propriétaire le 7/12 à 12 h 03.

- **Écran 1, accueil : un seul écran pour tout le monde.** Sur téléphone, quelqu'un qui n'est pas connecté voit le même accueil que quelqu'un de connecté (le « lobby » validé le 5/12 : le snippet du propriétaire au milieu, 2 prises, le gros bouton jaune « Make my snippet → »), avec le titre « Your song. Your takes. Your music video. », la bulle « Tap here to make your first snippet! » la première fois, et « Free forever · No signup needed » sous le bouton (seulement si on n'est pas connecté). Connecté : « Hey sayso » en plus. Les vidéos restent celles du propriétaire, puis celles de l'utilisateur après son premier snippet.
- **Fin du test A/B `homeAB2`** : plus de tirage, plus de version envoyée avec les compteurs. Les compteurs restent (`home_view`, `home_song`, `home_src_*`).
- **Barre du bas** : Home, Edits, « + », Account. L'onglet Stats est caché, son code et sa page restent.
- **Pas de « Try a demo »** : ni sur l'accueil (« See an example » n'y est plus), ni à l'étape du son.
- **Écran 2, « Add your song »** (STEP 1 OF 3) : l'ancienne feuille « Où est ton son ? » devient un écran entier : « Upload my song », « Use audio from a video », « Can't find your song? » (AirDrop, WhatsApp et Voice Memos sont dedans, en 3 onglets). Icônes dessinées.
- **Écran 3, « Pick your best 15 seconds »** : 15 s / 30 s / 60 s, **15 s choisies d'office** (au refrain quand Stalak en trouve un, sinon aux 15 s les plus fortes) ; plus de ligne « Tempo detected » ; gros bouton rond « Listen to this part » avec l'endroit du passage à côté ; « Change song » ; bouton jaune « Use this part ».
- **Écran 11, vidéo prête** : « Save video » en jaune, et « Same song, new version » dessous (garde le son et le passage, ramène aux prises ; les prises déjà là restent, on peut en retirer ou en ajouter).

### À savoir (lot 4)

- **Le bouton « Chorus » n'est plus affiché** sur téléphone (l'image cible n'a que 15 / 30 / 60 s). Le refrain reste le point de départ choisi tout seul, et la bulle « We picked the chorus. Drag to change it. » le dit toujours.
- **Avant, le passage choisi d'office pouvait faire jusqu'à 30 s** (tout le refrain). Maintenant c'est 15 s, comme demandé.
- **« Post on TikTok » + étiquette PRO** : l'étiquette est prête, mais le bouton reste caché tant que TikTok n'a pas validé l'appli (règle en vigueur ; rien à faire ici le jour où `TIKTOK_PUBLIC` passe à 1). Pas testé à l'écran, puisque le bouton n'apparaît pas.
- **« Free forever »** est une promesse écrite sur l'accueil : à faire relire par Juridique avant la mise en ligne.
- **L'ancien accueil des non-connectés** (grande mascotte, « Make my video », note 4,7/5) n'est plus affiché sur téléphone mais son code est toujours là (les anciens tests `accueil_a_ui` et `accueil_ab_ui` le testent encore, en le demandant exprès). À retirer dans un ménage à part si le propriétaire garde le nouvel accueil. Conséquence : la note 4,7/5 n'est plus sur l'accueil du téléphone.
- **Ordinateur : rien ne change** (accueil, son, passage, fin).
- Anciens tests mis à jour : `ou_est_ton_son_ui` et `compteurs_accueil_ui` (nouvel écran du son), `parcours_guide_ui` (plus de bouton « Chorus »), `suite_clarity_ui` (il comptait 3 choix rapides alors qu'il y en a 4 depuis le « 60 s » du 4/12 : il échouait déjà sur main).
- Tests qui échouent **aussi sur main** (vérifié en les lançant sur main le 7/12, sans rapport avec le sprint) : `export_igloo_ui`, `fin_export_belle_ui`, et 2 lignes de `refonte_mobile4_ui`.

## Retouches du 7/12 après-midi (demandées par le propriétaire à 13 h 56, à valider sur la maquette)

Fait, sur téléphone :

- Accueil : le « + » est au milieu de la barre du bas (la place de Stats reste, vide) ; plus de mascotte guide à côté de la bulle ; les 2 prises à gauche, une flèche, le résultat « Made with Stalak » plus grand à droite avec une lueur jaune animée ; titre plus gros, penché, en deux couleurs (« Your song. Your takes. » blanc, « Your music video. » jaune).
- Sous « Make my snippet » : une ligne légère « ★★★★★ 4.7/5 · Rated by rappers » (étoiles jaunes), puis « Free forever · No signup needed ». La note est lue dans la page (moyenne réelle des 30 avis). Le propriétaire avait proposé « recommandé par des milliers de rappeurs » : le compteur réel est de 453 vidéos montées, donc la phrase dit seulement ce qui est vrai ; à lui de trancher s'il veut une autre phrase.
- « Add your song » : une couleur légère par entrée (bleu, vert, jaune), la neige tombe en fond.
- « Can't find your song? » : chaque étape a sa place (58 px au moins), les ronds ne passent plus sur le texte.
- Montage : une couleur par outil dans la barre du bas.
- Écran « Export your snippet » : glaçon et couronne redessinés (SVG), qui bougent doucement (GSAP, rien si « réduire les animations »). Les animations de l'app sont en GSAP ; HyperFrames sert aux vidéos (décision du 3/12).

Pas de code, réponses données au propriétaire :

- Prise plus sombre que les autres après un tournage dans Stalak : aucun filtre n'est posé par l'app sur une prise filmée (`look` ne sert qu'aux prises de démonstration). Pistes : une prise passée par un autre chemin de lecture (copie légère ré-encodée, plage de couleurs) ou filmée en HDR. Non reproduit ici : il faut le « Copy info for the team » d'un projet où ça arrive.
- « Make a pack » plus visible et paroles plus simples : idées proposées, en attente de son choix.

Tests : `sprint_conversion_ui` lot 4 seul 91/91 (15 vérifications ajoutées), serveur 171/171.

## Retouches du 7/12, 2e série (demandées par le propriétaire à 14 h 43, à valider sur la maquette)

- **Accueil** : la ligne de note est plus légère et plus basse (étoiles 12,5 px sans contour, texte fin). Barre du bas : l'onglet Stats ne garde plus sa place vide ; Accueil et Montages se partagent la moitié gauche, le « + » reste au milieu, Compte est au milieu de la moitié droite. À savoir : avec 3 onglets autour d'un « + » centré, des écarts tous égaux sont impossibles ; pour ça il faudrait un 4e onglet à droite.
- **Prise plus sombre que les autres dès 3 prises** (le propriétaire : avec 2 prises, non). Cause la plus probable, trouvée dans le code : les copies légères de l'aperçu se font 2 à la fois et jamais pendant la lecture ; avec 3 prises, une prise reste montrée depuis son original pendant que les deux autres le sont depuis leur copie. Sur un appareil où la copie ne ressort pas avec la lumière de l'original, cette prise paraît plus sombre. Correction : chaque copie est comparée à son original sur la même image (`colorFit`, `src/app.js`) ; si la lumière diffère, la copie est corrigée à l'affichage (`lutApply`). L'export n'a jamais utilisé les copies. Le journal d'aide dit maintenant « copie légère : mêmes couleurs que l'original » ou « lumière différente… corrigée ». **Non vérifié sur un vrai iPhone** : non reproduit sur Chrome (les copies y ont la bonne lumière) ; vérifié avec une copie assombrie exprès (crochet de test `__stalakCopyTint`).
- **Paroles** (« oui fais ça ») : l'outil Paroles du montage ouvre un panneau du bas, la vidéo reste visible : un champ pour coller, « Done » (Stalak cale sur la voix avec le calage automatique existant), puis « Your lyrics are on the video », « Change the lyrics », « Remove » et le style dessous. « Write them for me » (Pro) lance la transcription existante. « Fix a line » garde l'ancien écran pour corriger phrase par phrase. Le panneau remonte au-dessus du clavier (`visualViewport`), à vérifier sur iPhone.
- **« Make a pack », idée A** : carte sur l'écran de fin, sous « Same song, new version » : 5 images de ses prises en éventail, « ×5 », « Make my 5 videos » en jaune avec l'étiquette CREATOR+. Sans Creator Plus : ouvre les offres, la vidéo finie reste derrière. Avec : lance le pack de 5. Cachée avec l'offre à 1 € et avec moins de 2 prises.
- **+ et − d'une prise** : enlevés aussi sur ordinateur (« oui »). Les messages « À vérifier » et « Son illisible » disent maintenant de refaire la prise. Il n'y a plus de moyen de recaler une prise à la main (⇄ reste pour un passage répété).
- **Écran des offres** : décor du haut réduit d'un quart (« réduis-le ») : 31,5 % de l'écran au lieu de 42 %, mascotte réduite de même. Remplace pour cet écran la règle du 4/12 « le haut ne change pas » (notée dans « Mes goûts »).

## Retouches du 7/12, 3e série (demandées par le propriétaire à 21 h 23, à valider sur la maquette)

Tout est sur téléphone, dans le parcours en 3 étapes.

- **Accueil** : sous le titre, « Auto lip-sync. Cuts on beat. Ready to post. ». Sur la vidéo « Made with Stalak » (l'exemple seulement, jamais la vidéo de la personne) : j'aime, commentaires, partages à droite et vues en bas, qui grimpent. La mascotte revient (il l'avait enlevée à 13 h 56, il la redemande autrement) : 20 % plus grande, à droite au-dessus du bouton, pose « pointe » (`/img/mascot-pointe.webp`), un mouvement toutes les 6,5 s ; bulle bleu glace « Let's make your first snippet! » seulement tant qu'aucun snippet n'a été fait (`stalak:snips`). L'ancienne bulle du bas n'est plus affichée. À savoir : la pose existante pointe vers la gauche (vers la bulle), pas vers le bas ; une pose qui pointe le bouton demande un nouveau dessin (ChatGPT, planche officielle).
- **Choix du passage** : une ligne sous le titre, « Drag the blue box to select your favorite part. ». Rien d'autre.
- **Add your takes** : la mascotte parle dans une bulle, selon le nombre de prises : 0 « Rap the same part in 2 different videos. », 1 « Nice! One more take and I'll do my magic. », 2 « You're ready! Let's make your snippet. », 3 et plus « Perfect! More angles, better cuts. ». L'ancienne bulle « Tap, rap your part, tap again. » n'est plus affichée à cette étape.
- **Montage** : « Your snippet is ready! » au-dessus de la vidéo. Le gros bloc « Export » sous le montage n'est plus affiché sur téléphone (classe `m3-expc`) : il reste le bouton jaune du bas, la page ne défile plus. L'aperçu se lançait déjà tout seul (lot 2). Badges Pro / Creator+ : déjà présents sur « Write them for me » et sur la carte du pack ; pas encore passés en revue filtre par filtre.
- **Paroles** (le plus gros morceau) :
  - Cause la plus probable de « je les ai calées et elles ne sont pas apparues » : le calage lisait parfois les paroles comme celles du morceau entier et plaçait les phrases hors du passage choisi. Depuis le panneau, elles sont toujours calées **dans le passage** (`autoSync(false, true)`), et l'aperçu se lance tout seul après « Done ». Le panneau baisse (47 % de l'écran) dès que les paroles sont posées, pour laisser voir la vidéo.
  - L'ancien écran des paroles n'est plus joignable depuis le parcours : tout est dans le panneau. Toucher une phrase : corriger son texte, « Earlier », « Later » (0,1 s, la phrase se rejoue), « Delete ». « Place by tapping » : le son part, un gros bouton TAP, une touche au début de chaque phrase. « Write them for me » (Pro) inchangé.
  - Limite connue, à décider : le calage automatique des paroles collées se fait à l'oreille (voix, syllabes), sans reconnaissance des mots. Pour un calage « intouchable », il faudrait passer par la transcription (Workers AI) pour tout le monde : coût serveur, donc décision du propriétaire avec Comptes.
- **Free / Pro** : Pro liste 4 avantages (No watermark, Unlimited exports, Unlock all filters, Unlock Clip mode). Une seule phrase sous le bouton, avec la vraie date : « 7 days free, then $7.99/month from Dec 14. Auto-renews until canceled. » (à faire relire par Juridique). Glaçon et couronne : plus de bout qui dépasse de la case. L'ordre des cartes à tester : pas fait, il faut un compteur par version (Comptes).
- **Vidéo prête** : aperçu réduit d'un quart (52 % de la hauteur d'écran au lieu de 69 %). La carte des conseils par e-mail n'est plus affichée sur cet écran.
- **Pack** : carte remontée juste sous « Save video », avant « Same song, new version » ; « Film once. Post all week. », « Turn your takes into 30 different snippets. Keep promoting your song without filming again. », « Make my 30 videos · CREATOR PLUS », pastille « ×30 », cartes qui s'ouvrent en éventail et bougent, reflet sur le bouton. Toujours cachée avec l'offre à 1 €.
- **Pack, fiabilité** : essayé ici sur un iPhone simulé, 3 prises, passage de 12 s : 5 vidéos en 59 s, 30 vidéos en 65 s, sans erreur. Corrigé : (1) après un pack l'écran de fin dit « Your 30 videos are ready » et ne repropose plus le pack ; (2) sur un téléphone qui sait partager des fichiers, « Save my 30 videos » ouvre la liste de partage avec les 30 MP4 (« Enregistrer 30 vidéos » les met dans Photos) au lieu d'un .zip ; (3) demandé depuis l'écran de fin, si 30 ne tient pas dans la mémoire du téléphone, le plus gros pack possible est fait à la place ; le refus s'affiche aussi dans la bulle du haut. **Non vérifié sur un vrai iPhone** : la mémoire de Safari et le partage de 30 fichiers.

## Retouches du 7/12, 4e série (demandées par le propriétaire à 23 h 44, à valider sur la maquette)

- **Accueil** : la bulle de la mascotte a une pointe vers la mascotte ; elle n'apparaît que tant qu'aucun snippet n'a été fait (déjà le cas). Nouvelle pose où la mascotte pointe le bouton jaune vers le bas : dessinée par ChatGPT dans le Chrome du propriétaire (à sa demande, d'après la pose actuelle et la planche officielle), détourée ici : `/img/mascot-pointe-bas.webp` (373×500). Même hauteur qu'avant pour ne pas couvrir la vidéo ; tous les 6,5 s elle se penche deux fois vers le bouton.
- **Choix du passage** : la bulle de la mascotte ne répète plus la consigne : « I picked your chorus. Give it a listen! » / « I picked a part for you. Give it a listen! ». Le titre suit la durée choisie : « Pick your best 15 / 30 / 60 seconds » (`E.segLen`, `h1Len`).
- **Add your takes** : dès le départ, les places disent « Take 1 », « Take 2 » et « Optional » (la 3e plus grise). À 0 prise, sous « Rap the same part in 2 different videos. » : « Try different angles or locations! ». Le compteur « 0/2 takes added » de son image n'est pas ajouté : la bulle et le bouton le disent déjà, et la place manque sur iPhone SE.
- **Free / Pro** : « Unlock Clip mode » devient « Make a real music video (Clip mode) ».
- **Pack** : « Film once. Post all month. » et « 30 different snippets. 30 days of content. All from the takes you just filmed. ». Variété : les vidéos d'un pack ne changent plus seulement de prise à l'écran, elles alternent aussi le rythme des coupes (posé, normal, nerveux). Mesure sur 30 vidéos, 3 prises, passage de 12 s : médiane 34 % des plans qui changent d'une vidéo à l'autre (le journal d'aide l'écrit à chaque pack). Pour une vraie variété (filtres, zooms, autre passage du son), il faut un lot à part.
- **Paroles** : le calage à l'oreille n'est plus proposé dans le panneau. Le bouton principal est « Place them by tapping » (le son part, un gros TAP). « Write them for me » (Pro, transcription) reste.
- **Vitesse d'enregistrement** (demande nouvelle) : **pas faite**, proposée comme lot à part (voir la réponse au propriétaire) : elle touche le tournage, le calage des prises, l'aperçu et l'export.

## 8/12, nuit : qualité de l'aperçu du montage (le propriétaire, essai sur son iPhone, journaux de 3 prises)

- **Aperçu plus net** : les copies légères de l'aperçu passent de 360×640 à 720×1280 sur téléphone (540×960 sur ordinateur), à 4 Mb/s, et le dessin de l'aperçu de 540×960 à 720×1280 sur téléphone (`SMALL`, `PREV`). L'export n'a jamais utilisé ces copies : il lit les originaux en 1080×1920 à 10 Mb/s. Filet de sécurité : si la lecture rame (plus de 5 % d'images lentes, ou plus de 25 % d'images de prise en retard), l'aperçu repasse en 540×960 pour le reste de la visite, et le journal l'écrit.
- **Images perdues** : nouvelle mesure dans le journal à chaque lecture : « images des prises à l'heure N % (x en retard sur y) · aperçu 720×1280 ». Sur un iPhone simulé : 100 %. Sur le vrai iPhone, c'est cette ligne qui dira si l'aperçu saute des images.
- **Tournage** : 10 Mb/s en 1080p au lieu de 5 (l'iPhone filme en H.264 « baseline », qui a besoin de plus de débit pour rester net), 6 Mb/s en dessous.
- **« projet dans le téléphone : pas gardé (Error) »** à chaque étape dans son journal : le projet n'était jamais gardé sur son iPhone. Safari peut refuser de garder tel quel un fichier venu de la caméra ou du sélecteur ; il est maintenant gardé en copie de ses octets, et le journal donne la vraie erreur. Non vérifié sur iPhone.
- Son journal confirme la correction de la prise sombre : « copie légère : lumière différente de l'original sur cet appareil, corrigée à l'affichage » pour 1 prise sur 3, puis 2 sur 3.

## 8/12, 4 h : les micro-saccades de l'export (vidéo exportée envoyée par le propriétaire)

- Analyse de sa vidéo (`stalak-v1-916.mp4`, 1080×1920) : 450 images, exactement 30 par seconde, aucun trou dans le temps. Mais 22 images sont la copie exacte de la précédente, regroupées dans 3 passages (3,4–4,8 s ; 9,4–10,8 s ; 12,6–14,2 s), une toutes les 7 à 8 images, sans image sautée à côté. C'est la signature d'une prise qui n'a que ~26 images par seconde : la caméra de l'iPhone ralentit dans la pénombre pour laisser entrer plus de lumière (ses prises de 3 h 45 sont très sombres : lumière moyenne 44/19/61 sur 255). Le moteur de Stalak n'y est pour rien : `tests/ui/fluidite_ui.py` (30/30) mesure 0 image en double, 0 sautée sur des prises régulières, export simple et pack.
- Changé : la caméra est d'abord demandée à 30 images par seconde **minimum** (`camStream`), puis sans ce minimum si l'appareil refuse. Sur iPhone, ça devrait garder 30 i/s dans le noir (image un peu plus sombre ou plus granuleuse). Non vérifié sur un vrai iPhone.
- Projet gardé dans le téléphone : son 2e journal montre « UnknownError Error preparing Blob/File data » même avec une copie en Blob. Les fichiers sont maintenant gardés en octets bruts (ArrayBuffer) quand Safari refuse, et relus en fichier. Vérifié en simulant le refus de Safari dans Chromium ; pas sur un vrai iPhone.
- Nouvelle ligne du journal après chaque prise filmée : « tournage : fluidité de la caméra : N trou(s) de plus de 47 ms, seconde la plus pauvre X images ».

## 8/12, 8 h : exports ratés (« seulement 37,2 % réussis ces 3 derniers jours », urgent)

- Dans la base (lecture seule) : 54 des 59 échecs sont du 7/12, presque tous sur ordinateur, en pack, « encoder », en moins de 10 s, 4 prises 720p, mémoire 8 Go : un seul abonné Creator Plus sur Mac qui a relancé son pack une cinquantaine de fois (dont une partie avant le correctif ca4e4c0 de la nuit). Aucun échec le 8/12 à 7 h 30.
- Cause probable restante : sur ce Mac, l'encodeur matériel est refusé, et l'encodeur logiciel de Chrome ne fait peut-être que le profil H.264 « baseline » ; ca4e4c0 ne le demandait qu'en profil « high », donc « non pris en charge » et échec quand même.
- Corrigé : l'encodeur logiciel est cherché dans tous les profils (high, main, baseline) ; une fois trouvé, il est gardé pour toute la visite (les exports suivants y vont directement, sans échouer d'abord) ; une panne de l'encodeur du son n'est plus prise pour une panne de l'image.
- Nouveau compteur, liste fermée, sans donnée personnelle : `ev_xf_why_*` (aenc son, vcfg image refusée au départ, venc image pendant le travail, venc_nosw plus d'encodeur logiciel, vdec lecture des prises, frame, mem, other). Les prochains échecs diront ce qui a cassé.
- Vérifié en simulation (Mac dont l'encodeur matériel est refusé, avec ou sans profil baseline seul) : pack de 5 réussi dans les deux cas. Lent sans encodeur matériel (~45 s par vidéo de 12 s).
- Les échecs iPhone (crash 38) ne sont pas traités ici : déjà en partie corrigés le 4–5/12 (une vidéo = un encodeur), à revoir avec le nouveau compteur.

## Fichiers

- `src/sprint.js` (nouveau), `src/app.js` (3 blocs marqués « Sprint conversion » : `exportOne`, `plBuy`, l'objet `StalakSprint` après `mobInit()`), `src/mobile4.js` (récapitulatif et lien du paywall), `build_site.py` (le fichier `/assets/sprint.<hash>.js`), `functions/_lib/metrics.js` (noms des compteurs).
- `site_src/img/mascot-pouce.webp`, `mascot-pointe.webp` (poses officielles, pour les lots suivants).
- `tests/ui/sprint_conversion_ui.py` (nouveau).
- Lot 4 : `src/app.js` (`lobAll()`, `lobUi`, `HOME_AB` éteint, `segAutoRef`, `updateNav`, `ed.again / segPlay / segOn`), `src/mobile.css` (accueil, barre sans Stats), `src/mobile3.js` (écran du son, étape du passage), `src/mobile4.js` (écran de fin), `src/sprint.js` (`home`).
- Lot 3 : `src/sprint.js` (écran 10), `src/app.js` (`exportOne` : 720p `S.exp720`, `S.skipAsk`, l'offre après l'échec ; `StalakSprint.light / crashed / lightGo` ; ligne `exps.keep` ; mots `xs.0` à `xs.3`), `src/markup.html` (les 4 étapes en français), `src/mobile3.js` (style de l'écran d'export).
- Lot 2 : `src/mobile3.js` (étapes Prises et Montage du téléphone), `src/sprint.js` (écran 6), `src/app.js` (paliers `tk.sp`, `sprintSync()`, bouton `#next2`, clé `sc.make`, objet `StalakSprint`), les 4 tests ci-dessus.
- Pas de migration.

## Tests

- `python3 tests/ui/sprint_conversion_ui.py $PWD/public` : **366/366 avec les 4 lots** (dont un vrai export 720p et un vrai retour après onglet fermé ; environ 15 minutes ; `SC_ONLY=4` pour le lot 4 seul) (iPhone 12, iPhone SE, ordinateur 1280 px ; EN et FR ; un vrai export gratuit de bout en bout).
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

Le « ok » du propriétaire sur le lot 4. Suivi par projet (un identifiant de projet sur les compteurs d'étapes) : pas commencé, il faut une table côté serveur (Comptes). Les deux questions ouvertes : + et − des prises sur ordinateur ; décor du haut de l'écran Offres.
