# La V2 de Stalak : la refonte dans la vraie app (29/12/2026)

Statut : **EN LIGNE sur stalak.app, pour tout le monde, depuis le 29/12 à 21 h 52** (« Mets en ligne » du propriétaire à 21 h 26), version `v9`. Petite correction à 22 h 04 (le badge, ci-dessous). `main` : `d844332` puis `0a588a2`. Migration : aucune. Fonctions du serveur : seule l'aide a changé (elle connaît les écrans de la V2), et le numéro de version.
Adresse de test de la branche : https://claude-project-thread-pdublb.stalak-site.pages.dev/fr/ (maquette : `/maquette/?test`, prêtée à un ami du propriétaire, à garder).

## Où en est la mise en ligne (30/12, 15 h 35)
- **En ligne : `v12` (« v2.3 », sans le mode Clip), `main` `2868f453`, depuis 15 h 29**, son oui de 15 h 02. Avant elle, `v11` (la cassette) de 14 h 36 à 15 h 29, `main` `6253651b`. Détail : les notes de `claude/project-thread-b89q34` et `claude/project-thread-snyygn`.
- **Revenir en arrière** (avec son accord) : déploiements Cloudflare `1e6dc0ce` (`v11`), `3163d9f1` (`v10` avec Creator Plus), `94ba4a62` (l'ancienne Stalak d'avant la V2).
- **Cette branche-ci garde le code de la `v10` et la maquette prêtée à son ami** (`/maquette/`). Ne pas la publier telle quelle : partir de `main`.
- **Un programme qui n'arrive pas est redemandé tout seul** (`src/v2/chargeur.js`, commit `1a77d66`) : en ligne depuis la `v11`. Pendant la minute qui suit une publication, un fichier neuf peut manquer chez Cloudflare ; l'accueil ne redemandait son programme qu'une fois. Essai : `manque.js`.
- **Les chiffres** : comparer par la colonne `av` de `visits`, jamais par jour. `v11` et `v12` ont la même page du son et le même tournage : on les compte ensemble.
- **Piège des essais** : servir la copie à publier avec `serveur-rel.js` (`cd <copie> && node …/serveur-rel.js 8793 public`), jamais avec un serveur dont le dossier est écrit en dur. Le 30/12 à 14 h 36, une partie des essais de la `v11` avait tourné sur la `v10` ; tout a été repassé sur la `v12` à 15 h 20. Avant de dire « les essais passent », lire le numéro de version dans la page servie.

## Creator Plus pendant la semaine à 1 $ : EN LIGNE depuis le 30/12, 11 h 50 (`main` `ee743b7`)
Demande : son « oui » du 30/12, 10 h 48 (« la personne voit le prix, clique, paie 14,99 $ tout de suite, et sa semaine à 1 $ s'arrête »). Publié sur son oui du 30/12 à 11 h 49 (carte). Migration : aucune. Version : reste `v10` (rien ne change dans le parcours des visiteurs, et la comparaison du 31/12 reste propre). Retour en arrière : déploiement Cloudflare `ddc819a9-6140-4df0-b84d-515dea1855e9` (`e14ecf9`) ; quelqu'un qui aurait déjà pris Creator Plus le garde.

- **Comment** : Creator Plus s'achète dans la fenêtre habituelle de Paddle, comme un abonnement à part, au prix normal. Une fois payé (message signé de Paddle), le serveur arrête la semaine tout de suite (`functions/_lib/weekup.js`). Carte refusée ou fenêtre fermée : rien ne change. L'autre voie (changer l'abonnement en essai puis l'activer) est écartée : les pages de Paddle se contredisent, et rien n'y est dit sur une carte refusée.
- **Si Paddle ne répond pas** : réponse 425, Paddle renvoie son message pendant deux jours ; en plus un essai par heure (`GET /api/me`, `trialmail.js`) ; au bout de 2 h, un avis sur son téléphone pour l'arrêter à la main.
- **Page des formules** : `subscription.buyNow` dans `/api/me` rend le bouton actif, avec le prix et « ta première semaine s'arrête, et Pro ne te sera pas prélevé » dessous. Après le paiement, bouton éteint (`stalak:upPaid`), puis « C'est fait » et un mot sur l'e-mail d'annulation que Paddle envoie pour la semaine. Dernière heure de la semaine : comme avant, « Dès le … ».
- **Textes** : conditions (sections 5 et 6), remboursement, aide, compteur `trial_upgraded`.
- **Relu** : `docs/appsec-review-creator-plus-semaine.md`. **Pas prouvé** : l'arrêt immédiat chez le vrai Paddle (pas de compte d'essai). Premier vrai cas à suivre : `subscriptions.trial_result = 'upgraded'`, compteur `trial_upgraded`, avis sur son téléphone si ça coince.
- **Pas fait, à savoir** : quelqu'un dont la carte a été refusée après la semaine, et qui rachète plus de 3 jours après, garde son ancien abonnement en retard chez Paddle (décision du 28/12 : ne rien changer).
- **Outils** : `plus.js` et `vrai-serveur.mjs` (vraie page, vrai code du serveur, faux Paddle), dans les outils d'essai du projet.

## Les corrections de la première nuit : EN LIGNE depuis le 30/12, 10 h 45, version `v10`, « v2.1 » dans le tableau de bord
Demande du propriétaire (30/12, 9 h 12) : « Faut vrm qu'elle soit parfaite. Faut perdre le moins de personne tout le long […] regarde toutes les datas possible […] faut savoir exactement quoi faire sans un seul doute ». Branche, commit `6813c38`. Publié sur son oui du 30/12 à 10 h 42 (carte).

**D'où ça vient** : compteurs de chaque visite (D1), 54 enregistrements Clarity de la nuit, journaux des paiements. Du 29/12 21 h 52 au 30/12 10 h 45, 168 visites.

| Public (part des visites qui…) | touchent le bouton | mettent un son | 1re prise |
|---|---|---|---|
| iPhone en direct, V1 (8 au 29/12, 1 136) | 52 % | 42 % | 32 % |
| iPhone en direct, V2 (51) | 53 % | 33 % | 22 % |
| iPhone depuis Instagram, V1 (94) | 30 % | 16 % | 7 % |
| iPhone depuis Instagram, V2 (43) | 79 % | 23 % | 21 % |
| Android depuis Instagram, V1 (11) | 64 % | 45 % | 45 % |
| Android depuis Instagram, V2 (45) | 62 % | 38 % | 36 % |

« Éditeur ouvert » dans son tableau de bord = au moins une prise. V1 31,8 %, V2 24,7 % : exact, mais Instagram fait 47 % des visites de la V2 et 5 % de celles de la V1. À public égal sur téléphone : Instagram 11 % puis 28 %, direct 32 % puis 19 % (petit nombre).

1. **La question du son** (là où on perd le plus : du bouton au son, 79 % dans la V1, 49 % dans la V2). La V2 ouvrait la caméra d'abord ; beaucoup l'acceptaient puis partaient sans rien toucher. Le son passe avant la caméra (`begin`), l'aide « Tu ne trouves pas ton son ? » s'ouvre seule au premier fichier non choisi, « neva die » n'est plus proposé (décision du 7/12, pas respectée dans la première V2). Que l'ordre soit LA cause est très probable, pas prouvé.
2. **Android dans Instagram, Facebook, Messenger, Threads, Telegram, LINE, TikTok** : leur navigateur n'a ni feuille de partage ni téléchargement d'un fichier fait dans la page. Vu : une personne a payé, touché cinq fois « Enregistrer » et « Partager », puis tout refait dans Chrome. Le bouton jaune ouvre le vrai navigateur (`intent://`, même visite, `?go=`) avant de commencer ; si l'appli refuse, une page montre les deux gestes à faire (TikTok : cette page tout de suite). Simulé, jamais essayé sur un vrai Android : `home_out` et `home_in` le diront. Sources : github.com/shalanah/inapp-debugger, plugwith.me (ce qui sort d'Instagram en 2026).
3. **Le tournage** : 5 personnes coincées, vues à l'image (aucune sortie visible, pause pas claire, cases touchées pour rien, prise trop courte qui repart seule). Flèche en haut à gauche, pause avec le bouton rouge, « Refaire » garde l'ancienne prise tant que la nouvelle n'est pas finie, rien ne repart seul après une prise trop courte.
4. **Creator Plus pendant la première semaine à 1 $** : refusé par le serveur depuis le 23/11 (Paddle ne facture rien pendant un essai), avec « Une erreur est survenue » ; deux clientes ou clients, 15 refus le 30/12. La page des formules donne maintenant le jour. **Décidé le 30/12 à 10 h 48, voir la section au-dessus** ; ce qui suit est l'ancienne idée, écartée : laisser passer tout de suite (Paddle : changer l'article en `do_not_bill`, puis `POST /subscriptions/{id}/activate`, qui facture le plein prix aussitôt), avec les conditions de vente et un essai en bac à sable.
5. **Bouton « TikTok »** : pour un abonné il ouvrait la connexion à TikTok, qui n'aboutit pas tant que l'appli n'est pas validée (`TIKTOK_PUBLIC = 0`). Il ouvre la feuille de partage (`D.ttk`).
6. **« Annuler »** : après être sorti de la page un instant, l'export repartait tout seul (reproduit sur la version en ligne). Obéi maintenant (`v2Off`, `expFailCat`).

**Essayé** (simulé : iPhone, Android, Mac ; français, anglais) : 24 parcours, 178 essais du serveur, le moteur de Safari (WebKitGTK : tout le parcours et le geste « retour »). Jamais un vrai iPhone ni un vrai Android.
**Pas touché, à surveiller** : la fenêtre des cookies posée au-dessus de la question du son (dans la V1 elle attend que le son soit choisi). Si le passage du bouton au son ne remonte pas vers 79 %, c'est le suspect suivant.
**À regarder après** : du bouton au son, par public ; `home_out` / `home_in` ; `take_back` ; `song_ko`. Premier contrôle le 1/01.

## Le geste « retour » (en ligne depuis le 30/12, 9 h 10, `main` `9a9265a`)
- **Le défaut** : la V2 n'avait aucune étape dans l'historique du navigateur. Glisser depuis le bord (iPhone), le bouton retour (Android) ou la flèche du navigateur quittait le site, ou le rechargeait, un montage en main. Trouvé dans les premières visites : un iPhone en France a chargé la page trois fois en dix secondes (la cause exacte de cette visite-là n'est pas prouvée, le défaut l'est).
- **La correction** (branche, commit `dc436d7`) : `src/v2/retour.js` pose une étape par écran, seulement pendant que la personne touche la page (Safari et Chrome sautent les étapes posées toutes seules). « Retour » fait ce que fait la flèche ou la croix de l'écran (`upOne` dans `src/v2/app.js`). Le montage en cours part dans « Mes snippets », « À finir » ; les prises attendent le bouton. Pendant un export, une fabrication ou un paiement, « retour » ne coupe rien. Les pages de la V1 (compte, aide) gardent leurs propres étapes. Les compteurs de Cloudflare et de Google ne voient pas ces étapes : un écran n'est pas une page.
- Aussi : le lien « Stalak » en bas de « À propos » ferme la page au lieu de tout recharger.
- **Essayé** : 33 contrôles du geste par langue et taille (téléphone, ordinateur), le tournage, le rechargement, le moteur de Safari (WebKitGTK), puis tout le reste (compte, Google, aide, paiement, pack, export, 177 essais du serveur). Pas sur un vrai iPhone.
- Publié sur son oui du 30/12 à 9 h 08 (carte), vérifié sur stalak.app dans son Chrome.

## Le premier soir (29/12, de 22 h 08 à 23 h 43, Paris)
- 11 visites, toutes sur iPhone : bouton 7, caméra ouverte 7 fois sur 7, son 3, prises 3, montage 4, 3 exports par 2 personnes, 0 raté.
- **Un visiteur aux États-Unis a tout fait sur un vrai iPhone** : filmer, exporter, se connecter avec Google, payer 1 €, revoir sa vidéo refaite sans filigrane, paroles automatiques.
- À surveiller : entre la caméra et le son (7 puis 3), le navigateur intégré d'Instagram. Trop peu de visites pour comparer avec avant.

## Revenir en arrière
- Le plus rapide : dans Cloudflare Pages, projet `stalak-site`, remettre le déploiement `94ba4a62` (code `a932c6c`). Quelques minutes.
- Par le code : `STALAK_V2=0 python3 build_site.py --domain stalak.app --email contact@stalak.app`, puis publier : la V1 revient à l'adresse principale.
- Dans les deux cas, les vidéos de « Mes snippets » restent dans les téléphones, mais l'ancienne version ne les montre pas. Comptes et abonnements : rien ne change.

## Ce qui a été vérifié sur stalak.app (dans son Chrome, 29/12 au soir)
- Fichiers identiques à ceux du dépôt ; `/` et `/fr/` en v9, `/v1/` et `/fr/v1/` en v8 et non indexées, `/maquette/` absente.
- Parcours entier avec un son et trois prises importés, avec son compte : montage, effets, export (7 s), « C'est enregistré ! », « Mes snippets », page du compte, aide (elle répond avec les vrais noms des boutons).
- En visiteur : vrais prix, page de connexion, offre à 1 €, fenêtre de paiement de Paddle ouverte puis fermée sans rien taper.
- L'ancienne version et la galerie en ligne (`/v1/#galerie`).
- **Trouvé là et corrigé** : le badge choisi dans l'ancienne version (`stalak:badge`) était posé sur les vidéos d'un abonné sans être montré avant, et la V2 n'a pas de quoi l'enlever. Dans la V2, plus jamais de badge (`badgeMine`, `src/v2/porte.py`).
- **Jamais fait par Claude** : un vrai iPhone, une vraie connexion, un vrai paiement, les paroles automatiques en ligne. Un visiteur les a faits le 29/12 au soir, sans erreur (« Le premier soir », ci-dessus).

## Comparer avec avant
- Dans `visits`, la colonne `av` vaut `v9` pour la V2 et `v8` pour l'ancienne version et tout ce qui précède. Mêmes noms d'étapes que la V1, plus trois à elle : `take_cam_open`, `take_cam_denied`, `take_import`.
- Avant, du 14 au 28/12 : accueil vu 1 229, bouton touché 719 (58 %), son mis 569 (46 %), 1re prise 465 (38 %), montage vu 389 (32 %), export réussi 172 (14 %), vidéo récupérée 149 (12 %).

## Publier la suite
1. `git worktree add --detach /tmp/rel origin/main`, puis dedans `git merge --no-ff --no-commit claude/project-thread-pdublb`.
2. Vérifier que `site_src/maquette/`, `public/maquette/` et `tools/publier-maquette.mjs` restent absents de main.
3. `python3 build_site.py --domain stalak.app --email contact@stalak.app`, puis `python3 build.py`, puis `git add -A public` (les conflits dans `public/` se règlent ainsi).
4. `grep -c V2_ABO public/assets/app2.*.js` doit donner 0 : la vue abonné d'essai n'existe que si on fabrique avec `STALAK_ABONNE=1` (adresse de test).
5. Tests du serveur, puis publier.

## Comment c'est fait
- **`src/app.js` n'est pas touché.** La V2 a son dossier, `src/v2/` : `page.html`, `app.css`, `app.js` et ses programmes, réunis par `fabrique.py`, que `build_site.py` appelle à la fin. `porte.py` met une porte (`porte.js`, `window.StalakV2`) dans une **copie** de `src/app.js`, par 25 remplacements exacts. Si un des textes cherchés change dans `src/app.js`, la fabrication s'arrête et dit lequel.
- **`STALAK_V2=0 python3 build_site.py …` fabrique la V1 seule, identique à avant** (vérifié : seules les dates du jour changent). C'est aussi le site à prendre pour les essais automatiques `tests/ui`, qui attendent la V1 à la racine.
- Commande complète (sans les options, les pages légales perdent l'adresse de contact) : `python3 build_site.py --domain stalak.app --email contact@stalak.app`, puis `node tools/publier-maquette.mjs`.
- `/` et `/fr/` : la V2, 156 Ko au lieu de 375. `/v1/` et `/fr/v1/` : l'app d'avant, non indexée, liée depuis « Mon compte ». Titre, description, données structurées et texte de présentation gardés sur la nouvelle page d'accueil.
- La V2 vit dans un Shadow DOM (`#v2`). Le programme de l'app se charge derrière, en silence, après le premier affichage : export (mémoire, reprises, qualité maximale), filtres, paroles, filigrane, compte, paiement, TikTok, compteurs. Mêmes noms de compteurs que la V1, pour comparer.

## Ce qui marche en vrai
- Export : images prises une par une dans les vraies vidéos, avec les effets et le ralenti. Contrôle image par image : 427 sur 427 à la bonne place, son calé à moins d'un millième de seconde.
- Offre à 1 € partout où Pro est proposé, montants lus chez Paddle ou bouton sans prix. Payée depuis l'écran de fin : la même vidéo est refaite seule, une seule fois, sans filigrane et avec les effets.
- « Mes snippets » gardés dans le téléphone (12 vidéos, le montage des 3 dernières reste modifiable). Page rechargée : l'écran de fin revient seul (décision du 23/12), un montage en cours demande « On reprend ton montage ? ».
- 10 vidéos d'un coup (Creator Plus) : au moins 3 temps sur 10 montrent une autre prise que dans chacune des autres (règle du 7/12), comptées comme un seul export, un bouton « Enregistrer les 10 ».
- Le son des vidéos exportées est remis exactement à l'heure des images (l'app d'avant : 48 ms de retard sur Mac, voir plus bas « À reprendre sur stalak.app », point 3).
- **« Encoding error » sur Mac : cause trouvée et corrigée dans la V2** (point 4 plus bas). Dans son Chrome, version en ligne : 60 exports de suite, 60 réussis (sans la correction, au moins 12 se seraient arrêtés), et un pack de 10 complet en 19 s.
- Fenêtre des cookies (`src/v2/cookies.js`, mêmes mots, mêmes deux boutons, `src/consent.js` inchangé) : à côté du téléphone sur ordinateur ; sur téléphone, seulement sur « Tu rappes sur quel son ? » et « Ta vidéo se prépare », jamais sur l'accueil ni sur un bouton.
- Paroles collées ou automatiques, corrigées ligne par ligne, posées en bas de l'image. Formats 9:16, 4:5, 1:1.

## Ce que la V2 n'a pas (l'ancienne version l'a encore)
Clip de la chanson entière, coupes à la main, styles des paroles, galerie en ligne, choix du badge, « Meilleure prise auto », plans d'ambiance.

---

# Refonte proposée : la caméra devient l'accueil (maquette du 28/12/2026)

Statut : EN COURS. Il aime beaucoup la version, les animations et le montage (28/12, 23 h 46). Le 29/12 à 3 h 08 **il choisit l'accueil 1, « Plein écran »** et signale que ses vidéos ne se lancent pas toutes seules à l'arrivée : corrigé, à confirmer sur son iPhone. À 9 h 59 il garde cet accueil mais le trouve « pas assez beau ». La grotte de glace est refusée à 11 h 07. À 12 h 13 **il choisit « La banquise, mer de nuit »** sur image : construite dans la maquette, il l'essaie à 13 h 02 et donne 11 retours, tous repris le même jour (ci-dessous). À 14 h 54 l'import de ses playbacks est refusé : réparé, en ligne à 16 h 16. À 16 h 44 il aime beaucoup la version et envoie le lien à un ami ; seul point à retoucher, la page « Mes snippets ». À 16 h 53 **il choisit « Sur la corde »** sur image : construite et en ligne vers 17 h 25, son avis est attendu. Rien n'est changé sur stalak.app.
Maquette : https://claude-project-thread-pdublb.stalak-site.pages.dev/maquette/ (sans filmer : `?m=demo` ; anglais : `?l=en` ; pour la montrer à quelqu'un qui ne connaît pas Stalak, sans l'onglet « Maquette » : `?test`)
Planche avant / après : https://claude.ai/artifact/UG8MLfzX1PD9TNdHcRPn2Y (ses images datent d'avant le 29/12 à 13 h : à refaire quand il aura validé les nouveaux écrans, la maquette fait foi)
Migration : aucune.

**Ne pas fusionner `site_src/maquette/` ni `public/maquette/` dans main** : c'est une page d'essai, à part de l'app, non indexée.

## Demande (28/12, 22 h 35)
Refaire Stalak en entier d'après nos données et montrer une maquette. À la place de l'accueil et de « Créer mon snippet », on filme directement : en arrivant, la personne comprend qu'elle peut tourner ses vidéos. Raccourcir encore.

## À reprendre sur stalak.app, même sans la refonte (trouvé le 29/12, rien n'y est changé)
1. **Vidéo raccourcie sans être réencodée** (QuickTime, certaines applis) : le fichier garde des images cachées avant le début, et une « liste de montage » (`edts/elst`) qui dit de les sauter. L'aperçu les saute, la lecture image par image de `src/app.js` (`indexedSpec` + `FrameSource`) non : l'image prise pour l'export est celle de 1,4 s et 0,6 s plus tôt sur deux essais. **Les lèvres sortiraient en retard à l'export alors que l'aperçu est juste.** Mesuré avec le code de l'app, pas sur un export complet : à confirmer. Remède : la lecture de cette liste dans `site_src/maquette/lecteur.js` (`shown`, `start`, et `back` pour les temps sous zéro, que Safari perd).
2. **Calage du son par le rythme** (`align` dans `src/app.js`) : sur une instrumentale qui tourne en boucle, une vidéo importée peut être posée une ou plusieurs mesures à côté, et la bonne place n'est pas toujours dans les choix proposés par le bouton ⇄. Mesuré avec le code de l'app sur trois instrumentales (« Emotions » et deux autres), extraits de 15 s pris n'importe où : bonne place 4 à 11 fois sur 24 selon le cas. Celui de `site_src/maquette/caler.js` : 16 fois sur 16 dans chaque cas (net, micro de téléphone, voix par-dessus, bruit, extrait de 6 s). Pas mesuré sur un son fini avec une voix, qui a plus de repères. Les prises filmées dans l'app ne sont pas touchées, leur place est connue.
3. **Le son des vidéos exportées sort un peu après l'image** (trouvé le 29/12 au soir en exportant dans son Chrome, sur Mac : 48 ms). L'encodeur de son (AAC) commence toujours par un petit silence à lui (2 112 échantillons sur Mac) et le fichier ne le dit pas : les lecteurs le jouent. `src/app.js` ne s'en occupe pas (`encodeAudio`), les vidéos de stalak.app ont donc le même retard. **Corrigé dans la V2** : `v2Late` mesure le retard sur les morceaux de son du fichier, `v2OnTime` l'écrit dans l'en-tête (`edts/elst` et groupe `roll`), les images et le son ne sont pas touchés (`src/v2/porte.js`). Mesuré après correction : 0 échantillon d'écart dans Chrome sur son Mac, dans ffmpeg et dans WebKit. Pour la V1, les deux mêmes fonctions suffisent quand la vidéo est encodée en entier (`store.finish()`) ; pour les packs assemblés par morceaux (`fastStart: 'in-memory'`, pas de place gardée après l'en-tête), il faut en plus décaler les adresses (`stco`). Les iPhone sans encodeur de son (`recordAudio`) ne sont pas concernés.
4. **« Encoding error » à l'export sur Mac** (la panne notée le 29/12 dans la conversation des effets, « 3 échecs sur 8, cause inconnue »). Cause : ce n'est pas l'image, c'est **l'encodeur de son**. De temps en temps, Chrome sur Mac refuse tout nouvel encodeur AAC (`AudioEncoder`) pendant une seconde, puis tout remarche. Mesuré dans son Chrome le 29/12 au soir : 4 000 encodeurs ouverts à la suite, 2 périodes de refus de 1,00 s chacune ; selon les moments, 2 exports sur 50, puis 12 sur 41, tombent dedans. Le nouvel essai automatique de `src/app.js` part une demi-seconde après, donc dans la même seconde de refus, et échoue aussi : la personne voit « L'export n'a pas marché ». Un pack s'arrête en route. **Corrigé dans la V2** : `v2Sound` (`src/v2/porte.js`) redemande le son seul, pendant 4 s au plus, pendant que les images continuent. Pour la V1, la même fonction autour de `encodeAudio` suffit (6 lignes, aucune autre retouche). Peu de monde touché sur stalak.app (peu d'exports sur Mac : une seule panne `ev_xf_why_aenc` comptée depuis le 2/12), mais c'est celle que le propriétaire rencontre.

## Deux retours pendant son essai du 29/12, en ligne à 17 h 52 (commit f42012a)
- **17 h 37 : « Mon fichier » doit ouvrir Fichiers directement**, sans le menu de l'iPhone (photothèque, prendre une photo, choisir un fichier). Cause : Safari traduit `accept="audio/*"` en « vidéo » (WebKit, bogue 242110, toujours ouvert) et ne saute le menu que si la liste ne contient ni image ni vidéo. La liste de `#fSong` nomme donc chaque sorte de son. **Ne jamais y remettre `audio/*` ni `audio/mp4`** (Apple range ce dernier avec les vidéos). Les autres appareils gardent l'ancienne liste, posée par `app.js`. À confirmer sur son iPhone ; si le menu revient, essayer sans `.m4a`. « Une vidéo de ma galerie » garde forcément le menu.
- **17 h 42 : « j'appuie tout en bas sur terminer, ça fait rien. Ça freeze »**. Cause : la nouvelle page avec le programme de la version d'avant (le bouton « Terminé » n'existait plus dans la version en ligne). Refait à l'identique : erreur dans `lib()`, vidéo figée. Styles et programmes sont maintenant **dans** la page, avec `node tools/publier-maquette.mjs`, qui remplace la copie à la main de `site_src/maquette/` vers `public/maquette/`. La page arrive aussi plus vite (prête en 2,7 s au lieu de 4,1 s sur un réseau lent). L'app en ligne n'a pas ce défaut, ses fichiers portent leur version dans leur nom.
- Sur stalak.app, le bouton du son accepte aussi les vidéos (`accept="audio/*,video/*,…"`) : le menu de l'iPhone y est donc normal. Pour l'enlever, il faudrait deux boutons comme ici.
- Scripts : `melange.js` (nouvelle page, ancien programme), `appareils.js` (ce que « Mon fichier » demande sur chaque appareil), `arrivee.js` (vitesse d'arrivée).

## « Mes snippets », son retour du 29/12, 16 h 44 : « on sait pas on est où, pourquoi tout est là-dedans ? »
**Règle : cette page ne montre que ses vidéos.** Choix sur image à 16 h 53, « Sur la corde » (`/mnt/project-files/refonte-camera/mes-snippets-3-pages.jpg`, n° 2 ; page finie : `mes-snippets-corde.jpg`). Tout est dans `site_src/maquette/corde.css`, `#pLib`, `#pSn` et `#pAcc` de `index.html`, et le bloc « Mes snippets » de `app.js`.
- **La corde** : deux vidéos par ligne, la dernière en premier avec « Nouveau » (une seule étiquette, retirée quand on quitte la page). Une ligne incomplète se finit par la place en pointillés de la prochaine. À partir de 3 vidéos la page glisse et la deuxième corde dépasse en bas. Celle que le lecteur tient en mémoire bouge, sans le son ; les autres sont des images.
- **En grand** : la vidéo vient de la corde, joue avec son son, se poste, ou retourne à son montage (`put`, `load`). Tout ce qui fait un snippet est gardé avec lui (`snap`). Refermée, elle retourne à sa place.
- **« Mon compte »** : formule et « Passer Pro », connexion, comment ça marche (à déplier), nous écrire, langue. Le pack de 10 reste après l'enregistrement et sur l'écran de fin.
- **Sorties** : flèche seulement quand on vient du logo ; elle rend l'écran d'avant tel qu'il était, passage du son compris. La page est silencieuse, même ouverte depuis la caméra.
- **Vérifié** : 390×844, 390×664, 375×553, 430×932, 820×1180, ordinateur, téléphone couché, mouvement réduit, moteur de Safari ; de 0 à 5 snippets, trois formats ; son parcours avec un son et des playbacks importés, caméra permise puis refusée, ancien snippet rouvert en 0,5 s ; dans son Chrome, 299 images en 5 s, la plus longue 18 ms. Jamais sur un vrai iPhone.
- Scripts : `corde.js` à `corde5.js`, `corde-imp.js` (son parcours complet), `son-page.js` (ce qu'on entend sur chaque écran), dans `/mnt/project-files/refonte-camera/outils-essai/`.

## Son retour du 29/12, 14 h 54 : « j'ai importé mes playbacks, ils me disent qu'il y a un problème »
**Son parcours d'essai, toujours le même** : un son à lui, puis des playbacks déjà filmés sur ce son. À refaire avant chaque lien, avec l'habitude de l'iPhone simulée.
- **Cause** : sur iPhone, une vidéo gardée en mémoire ne se dit jamais prête (`loadeddata`) tant qu'elle n'est pas jouée ; la page la refusait au bout de 9 s. Reproduit en simulant cette habitude ; son appareil n'est pas confirmé. Le fichier est maintenant lu directement (`importer.js`, `lecteur.js`).
- **Lèvres** (`caler.js`, nouveau) : le son de la vidéo est posé sur le son onde contre onde, dans quatre morceaux de 3 s, avec une tolérance si la lecture d'origine était un peu trop rapide ou trop lente (0,025 %). Écart de 2 ms au plus dans tous les cas réalistes. Un autre morceau n'est jamais pris pour le bon. Si rien n'est sûr, l'ancien calage par le rythme sert de secours.
- **Vidéos raccourcies** : la liste de montage du fichier est suivie, images identiques à l'original (Chromium et moteur de Safari).
- **Effets** (`montage.js`) : un effet allumé se voit au moins une fois. Avant, avec les quatre effets, « Rejoue » manquait toujours sur 15 s à 120, 135 et 140 BPM.
- **Message** : une vidéo vraiment illisible est nommée, les autres passent.
- **Vérifié dans son Chrome** : trois vidéos HEVC 4K importées, lues en 0,52 s, montage à l'écran en 3 s, puis quatre effets ensemble : 1 376 images, 0 en retard, 0 sautée. Aussi essayés : 290 Mo, tournée sur le côté, très courte, WebM, MP4 en morceaux. Jamais sur un vrai iPhone.
- **Piège** : 1 à 3 minutes après « success », Cloudflare sert encore un mélange d'anciens et de nouveaux fichiers. Relire chaque fichier plusieurs fois (`cache: 'reload'`) avant d'envoyer le lien.
- Outils d'essai : `/mnt/project-files/refonte-camera/outils-essai/` (scripts seulement).

## Ses 11 retours du 29/12, 13 h 02, et ce qui a été refait
1. **Texte de l'accueil** « trop gras, on voit pas bien, on comprend pas ». Trois textes montrés en vidéo, **il choisit le 1 à 14 h 04 : « Filme-toi sur ton son. » / « On te fait le montage. »** DM Sans, vrais mots dans la page (plus d'image), un mot par demi-temps de la musique, puis un trait sous « montage ». Anglais : « Rap your song on camera. » / « We do the edit. »
2. **Bouton jaune** : il saute sur le rythme, une lumière le traverse, le point rouge bat.
3. **« La vidéo saccade grave quand on met des effets »** : la lecture est refaite, voir plus bas. **Règle : aucun bug au moment du montage.**
4. **Prises** : le système plaît et reste. Le bouton pendant la 3e prise effaçait les prises ; corrigé, plus aucun appui ne perd quelque chose.
5. **Écran de fin** : la barre passe toute seule sur la vidéo. À gauche, gratuit avec le filigrane ; à droite, Pro sans filigrane et avec les effets. Elle arrive côté Pro juste avant chaque effet, et on peut la tirer du doigt.
6. **Page après l'enregistrement** : « C'est enregistré ! », la vidéo, TikTok, Instagram, Partager, puis « On en fait un deuxième ? » (d'autres coupes, un autre passage, 10 vidéos d'un coup).
7. **Passage du son** : on glisse ; 30 s et 60 s marchent.
8. **« Fais-le écouter à Stalak »** : retiré.
9. **Paywall de la croix du filigrane** : sa vidéo en haut, quatre petits films de sa vidéo (sans filigrane, effets, paroles, filtres), un vrai avis, un bouton « Retirer pour 1 € », les conditions, « Garder le filigrane ».
10. **Écran d'export** : voir 5.
11. **Abonnements** : une case « Pro » à gauche de « Enregistrer ma vidéo » ; quand un effet ou un filtre Pro est posé, une bande « Tu essaies les effets Pro, Garder pour 1 € » ; « 10 vidéos d'un coup » pour Creator Plus. Rien ailleurs.

**La lecture du montage** (`montage.js`, `lecteur.js`, `ralenti.js`, `visage.mjs`, commentés) :
- Cause des saccades : trois balises vidéo recalées à chaque coupe et à chaque effet. Maintenant chaque prise est décodée image par image et les images sont prêtes une demi-seconde à l'avance ; la musique donne l'heure.
- Les coupes sont calculées une fois, avec la place de chaque effet : ajouter ou enlever un effet ne déplace aucune coupe, et ne s'arrête pas de jouer.
- Quatre effets, ceux de la branche `claude/project-thread-f0o8r9` : clignotement, replay, plan répété, ralenti (essai 8). Le plan répété garde le visage entier : trois fois si le visage est petit, deux fois s'il est plus près, sinon l'effet est grisé avant qu'on le touche.
- Le ralenti n'est proposé que si la puce graphique suit (mesurée une fois, moins de 14 ms par image). Un téléphone qui ne sait pas décoder image par image garde l'ancienne lecture, avec le clignotement seulement.

**Essayé** : tout le parcours au doigt avec les exemples et avec de vraies prises filmées par une fausse caméra, trois tailles de téléphone (375 × 553 à 390 × 844), ordinateur, anglais, sans décodeur, moteur de Safari. Dans son Chrome (Mac) : quatre effets ajoutés et enlevés pendant la lecture, 0 image en retard, aucune pause de plus de 24 ms. **Jamais sur un vrai iPhone.**

**À reprendre dans l'app si la refonte est retenue** : l'aperçu de `src/app.js` alterne aussi des balises vidéo.

## Son choix du 29/12, 12 h 13 : « La banquise, mer de nuit »
Choisi sur image, après plusieurs essais montrés avant de construire (sa règle de 11 h 07, pour ne pas gaspiller de crédits) :
- 11 h 07 : grotte de glace refusée, « ça fait trop ». Il veut moderne, des prises beaucoup plus petites, des bords droits sur les vidéos.
- 11 h 24 : l'idée « Montage » (vidéo plein écran, fine bande de montage, titre, un bouton) lui plaît, mais « trop strict ». En fond, sa vidéo avec les effets.
- 11 h 34 : « toujours trop carré, lisse, net ». Tout devient fait main : pellicule qui ondule, papier à grain, lettres irrégulières.
- 11 h 50 : il aime la mascotte appuyée sur la pellicule, mais il faut garder le froid et la banquise.
- 12 h 01 : il garde « La banquise », mais la vraie glace « casse notre DA ». **Règle : glace et neige toujours dessinées en cartoon, comme la mascotte.**

Ce qui est construit (`site_src/maquette/`) :
- **Image** : sa vidéo plein écran, la pellicule des trois prises posée sur une banquise en cartoon, la mascotte derrière, la mer bleu nuit, le titre, un seul bouton. Mêmes mots qu'avant.
- **Ce qui bouge** : la pellicule défile avec la vidéo ; le cadre jaune saute à chaque coupe sur la prise à l'image et l'écrit (« Prise 2 ») ; la mascotte hoche la tête sur le temps ; la banquise flotte ; la neige tombe à côté du visage. Un appui sur la vidéo met le son.
- **Film** `a/accueil.mp4` (2,3 Mo, 720×1088, 30 images par seconde, 8,8 s, trois mesures) tiré de `stalak-v3-916.mp4`, un seul effet, juste avant le drop. Sa vidéo n'a que deux lieux : les deux plans dehors sont nommés Prise 1 (de près) et Prise 3 (de loin), la voiture Prise 2.
- **Dessins** : `a/mascotte.webp`, `a/bord.webp`, `a/banquise.webp`, `a/rides.webp`, `a/bouton.webp`, titres et mots du bouton en image (`a/titre-*.webp`, `a/go-*.webp`, lus par les lecteurs d'écran grâce à `#say`). La pellicule est une seule image (`a/bande.webp`) courbée sur l'onde de la glace par la page. Sources : `/mnt/project-files/refonte-camera/sources-cartoon/`.
- **Poids à l'arrivée** : environ 340 Ko d'images. Les images des autres écrans se chargent après.
- **Essayé** : huit tailles d'écran, français et anglais, moteur de Safari (lecture automatique permise puis interdite), son, sans décodeur, animations réduites, réseau lent (titre et bouton en 1 s, banquise en 2 s, pellicule en 5 s), appui fait trop tôt, parcours complet jusqu'à la vidéo prête (exemples et caméra simulée). Jamais sur un vrai iPhone.
- Fichiers devenus inutiles, laissés en place : `a/glace.webp`, `a/mur.webp`, `a/cadre-*.webp`, `a/k1-3.jpg`, `a/still.jpg`.

## Son avis du 29/12, 9 h 59 : on garde l'accueil 1, mais plus beau (décor refusé à 11 h 07)
« On garde celui-ci mais tu peux pas l'améliorer encore ? Je trouve bien mais pas assez beau. » Même accueil (vidéo plein écran, titre, 3 prises, un bouton, mêmes mots), nouveau décor : on regarde la vidéo depuis l'intérieur d'une grotte de glace.
- **Dessins** faits avec ChatGPT dans son Chrome, dans le trait de la mascotte, puis détourés : stalactites (`a/glace.webp`), mur de glace avec trois fenêtres (`a/mur.webp`), neige (`a/neige.webp`, reprise sur tous les écrans), tas de neige sur le bouton (`a/tas-g.webp`, `a/tas-d.webp`), cadres glace, jaune et rouge (`a/cadre-*.webp`). Originaux sur fond vert et recettes : `/mnt/project-files/refonte-camera/decor-glace/`.
- **Titre** en capitales avec du relief, dessiné en SVG dans la page (fr et en). Contour noir fin, deux fois plus fin que celui des dessins, d'après sa règle du 29/12 à 9 h 55 (« le texte doit être ultra lisible »). La phrase reste lue par les lecteurs d'écran (`#say`).
- **Film** `a/accueil.mp4` refait (3,1 Mo, 1040×1088 : la vidéo à gauche, les trois prises à droite) : plus net, couleurs plus chaudes pour le snippet, prises neutres pendant « Tu filmes ». La page recadre chaque plan pour que le visage reste au-dessus du titre.
- **Mouvement** : à l'arrivée la glace descend et le mur monte de la neige ; la fenêtre de la prise à l'image devient jaune, rouge quand on filme ; en partant, le mur rentre dans la neige et le bouton devient le bouton rond.
- **Première vue** écrite dans la page : image, titre et bouton sont là avant les programmes, et un appui fait trop tôt est gardé.
- **Vidéos qui partent seules, renforcé** : un téléphone occupé peut mettre plus d'une seconde et demie à donner la première image. Avant, la page abandonnait et passait à la vidéo ordinaire, que l'iPhone refuse en économie d'énergie. Elle essaie maintenant les deux et garde ce qui démarre.
- Essayé : 12 tailles d'écran, français et anglais, 15 cas de démarrage (vidéo refusée, sans décodeur, décodeur lent ou en panne, réseau lent, animations réduites), moteur de Safari, parcours complet. Jamais sur un vrai iPhone.

## Son choix du 29/12, 3 h 08 : l'accueil 1, et ses vidéos partent seules
« Le 1. Mais quand on arrive sur la page, les vidéos du menu se lancent pas toutes seules. » Les accueils 2 et 3 sont retirés de la maquette.

Deux causes possibles sur iPhone, corrigées toutes les deux (on ne sait pas laquelle il a eue) :
- La page attendait que la vidéo se dise prête avant de la lancer. Un iPhone ne le dit pas pour une vidéo gardée en mémoire (bug WebKit 270772, vu sur iOS 17.4).
- En économie d'énergie, un iPhone refuse de lancer une vidéo sans un appui, même muette (bug WebKit 216887).

Ce qui change dans la maquette (`site_src/maquette/app.js`, de `homeLoad` à `startEx`) :
- L'accueil n'utilise plus une vidéo du navigateur. Un seul petit film (`a/accueil.mp4`, 10,7 s : le snippet puis le tournage) est décodé image par image (`VideoDecoder`) et dessiné dans la page, à l'arrivée, sans rien demander au téléphone. Il démarre avant la fin du téléchargement.
- Si le téléphone ne sait pas le faire (avant iOS 16.4) : vidéo ordinaire, et si elle est refusée, une vraie image, puis la lecture au premier appui.
- Un appui sur la vidéo met le son, un deuxième le coupe. Animations réduites : un seul tour, puis une image fixe.
- Le premier appui de la visite prépare aussi les autres vidéos (caméra d'exemple, montage), pour qu'elles ne soient pas refusées ensuite.
- Fichiers devenus inutiles, laissés en place : `a/home.mp4`, `a/home3.mp4`, `a/h1-3.jpg`, `a/b1-3.jpg`.

**À savoir pour l'app en ligne** (lu dans `src/app.js` de main, lignes 14174 à 14193, pas vérifié sur un téléphone) : les 3 vidéos de l'accueil actuel sont lancées de la même façon, et rien n'est prévu si l'iPhone refuse. En économie d'énergie, elles restent donc sans doute figées sur leur image. L'app sait déjà décoder image par image (`FrameSource`), la même correction est possible.

## Son avis du 29/12, 2 h 43 : un seul bouton sur l'accueil
« Sur l'écran d'accueil il doit pas y avoir plusieurs boutons, il doit y avoir que le bouton pour commencer, pas d'autre choix. » **Règle retenue pour l'accueil.**
- Il ne reste que « Filmer ma 1re prise », plus grand. Retirés : « J'ai déjà filmé », « Comment ça marche », l'icône du son, « Pro », l'étiquette « Fait avec Stalak », les cœurs, commentaires et partages. Les trois prises sont une seule bande de film, pour ne pas ressembler à des boutons.
- « J'ai déjà filmé » est à l'étape d'après, à gauche du bouton rouge (et tout de suite si la caméra est refusée). À ne pas supprimer : à l'étape des prises, 179 visites sur 493 (36 %) importent des vidéos déjà faites, 314 ouvrent la caméra (compteurs du 14 au 28/12).
- « Comment ça marche », Mes snippets, le compte, le pack et Stalak Pro s'ouvrent en touchant le logo. Un appui sur la vidéo met le son.
- Conseil donné à ce moment : le 2, parce que sans « Comment ça marche » l'accueil doit tout expliquer seul. Il a choisi le 1.

## Son avis du 29/12, 1 h 46, et ce qui a été refait
1. **« J'aime toujours pas l'écran d'accueil, améliore-le. »** Le 2e accueil (trois petites cartes en cascade, puis la vidéo plein écran, bouton rond) est refusé. Trois accueils différents à choisir, même phrase et même gros bouton jaune « Filmer ma 1re prise » :
   - **1, Plein écran** : la vidéo finie occupe l'écran. On voit « Tu filmes » pendant que les prises 1, 2, 3 se remplissent en bas, puis la prise à l'image s'allume à chaque coupe.
   - **2, Avant, après (conseillé)** : à gauche les trois prises, une flèche, à droite « Ta vidéo ». La plus proche de l'accueil en ligne (validé le 7/12).
   - **3, Trois bandes** : les trois prises l'une au-dessus de l'autre, sans ligne (comme l'effet « 1, 2, 3 » validé), puis la vidéo finie en grand.
2. **« La lecture de la vidéo dans l'onglet montage bug. »** Cause : à chaque coupe, la vidéo qui revenait à l'écran montrait d'abord une vieille image d'elle-même (environ 0,2 s). Les prises jouent maintenant cachées et l'aperçu ne dessine que l'image du bon moment. À reprendre dans l'app si la lecture y saute aussi : `src/app.js` alterne également des balises vidéo.
3. **« La page pour choisir si on exporte gratuitement ou en Pro, je l'aime pas. »** Page retirée : « Enregistrer ma vidéo » enregistre tout de suite. Une petite croix sur le filigrane, dans le montage, montre la vidéo sans filigrane et l'offre à 1 €. L'écran de fin garde son allure validée le 23/12, mais sa vraie vidéo y joue, plus grande, avec les deux boutons « Retirer pour 1 € » et « Enregistrer gratuitement ».
   **Cela change sa décision du 28/12** (garder la question d'export simple). Compteurs du 14 au 28/12 : question vue 219 fois, 171 gratuit, 15 Pro, 33 partis sans choisir (15 %). L'offre à 1 € est touchée 14 fois sur 201 à cette question (7 %) et 12 fois sur 138 à l'écran de fin (8,7 %).

## Son avis du 28/12, 23 h 46
« Est-ce qu'un mec qui vient avec zéro connaissance, il va comprendre comment ça marche ? » **Règle retenue : l'accueil doit être compris par quelqu'un qui ne connaît rien à Stalak.**
Ce qu'un inconnu ne pouvait pas deviner avant : la vidéo finie n'arrivait qu'après 4,6 s, le son n'était jamais cité, rien ne disait que c'est le même passage 3 fois, les cases numérotées étaient vides, « Exemple » avec un point rouge ressemblait à un enregistrement en cours.
Gardé dans les trois accueils : dès la première image, trois prises nommées, la phrase « Rappe ton son 3 fois. On fait le montage. », un seul gros bouton.
Vérifier avec de vraies personnes : montrer la page `?test` 5 secondes, la cacher, demander « ça sert à quoi ? tu fais quoi en premier ? ».

## Les chiffres qui la justifient (compteurs D1, 14 au 28/12, par visite)
- Accueil vu 1 229 → « Créer mon snippet » 719 → son mis 569 → 1re prise 465 → montage vu 389 → export lancé 172 → vidéo récupérée 149.
- 4 visites sur 10 partent de l'accueil sans rien toucher. Depuis Instagram : 74 arrivées, 18 touchent le bouton, 2 vidéos.
- Filmer dans Stalak finit plus souvent : 97 vidéos sur 284 (34 %), contre 31 sur 153 (20 %) avec des vidéos importées. C'est un lien, pas une preuve de cause.
- Arrivée → premier montage : 3 min 01 (médiane).

## Le parcours proposé
Deux écrans, l'accueil puis la caméra, et la neige qui monte pour donner un choix puis redescend.
1. Arrivée : les 3 prises et la vidéo montée, gros bouton jaune « Filmer ma 1re prise ». La caméra n'est demandée qu'après ce geste (d'après Google, une demande sans geste est acceptée 12 % du temps, 30 % après un geste).
2. « Tu rappes sur quel son ? » : fichier, son d'une vidéo, ou le faire écouter. Stalak propose le passage (15 s), on le déplace du doigt.
3. Un appui : 3 prises à la suite, comptées sur le beat, 5 s entre deux (refaire, pause).
4. Le montage arrive tout seul. Outils à droite, « Effets » pour les abonnés (place prête pour la branche `claude/project-thread-f0o8r9`).
5. « Enregistrer ma vidéo » en un appui, puis l'écran de fin avec sa vidéo qui joue, avec ou sans filigrane.
Cas prévus : caméra refusée, ouverture dans Instagram, vidéos de la galerie, pas de fichier.

Environ 11 touchers et 6 écrans aujourd'hui avant de voir son snippet, 5 touchers et 2 écrans dans la maquette.

## Décisions passées que ça changerait (à faire valider)
- Accueil actuel (deux prises → résultat, « Créer mon snippet ») remplacé par la caméra.
- Écrans « son » et « passage » remplacés par une fiche et une bande.
- Barre du bas et « + » supprimés : « Mes snippets », compte, aide et pack derrière le logo.
- Outils de l'aperçu à droite de la vidéo.
- Question d'export avant l'enregistrement retirée (il l'avait gardée le 28/12).
Inchangés : prix, offre à 1 €, filigrane, gratuit, allure de l'écran de fin.

## Ce qui est vrai, ce qui est simulé
Vrai : caméra, enregistrement, calage, recherche du beat, passage proposé, montage, aperçu (fonctions copiées de `src/app.js` dans `engine.js`). Simulé : export, compte, paiement, paroles automatiques, filtres avancés.

## Tests
Parcours complet joué au doigt sous Chromium, avec les prises d'exemple et avec une caméra simulée ; vidéos de la galerie, caméra refusée, son à l'oreille ; neuf tailles de téléphone de 320 × 568 à 430 × 932, ordinateur ; FR et EN. Aucune erreur.
Arrivée sur l'accueil (29/12, 3 h) :
- Sous Chromium : lecture automatique refusée, vidéo qui ne se dit jamais prête, décodeur absent, en panne ou coupé en route, réseau lent (300 Ko/s : première image à 0,5 s), animations réduites. Le film part seul dans tous les cas, sauf un : décodeur absent et lecture refusée en même temps (anciens iPhone), où l'on voit une image jusqu'au premier appui.
- Avec le moteur de Safari (WebKitGTK 2.52.6), lecture automatique interdite : le film part seul, un appui met le son, un deuxième le coupe. L'ancienne version, au même endroit, restait figée.
- Sur l'adresse de test, dans son Chrome : le film part seul, sans aucun appui.

Adresse de test ouverte dans son Chrome : elle n'envoie pas de morceaux de fichier (réponse 200 à une demande partielle), donc une vidéo lue directement ne peut pas avancer ni reculer ; les vidéos d'exemple sont téléchargées en entier puis jouées depuis la mémoire. **Pas testé sur un vrai iPhone.**

## Si le propriétaire dit oui
Le faire dans `src/` (accueil 1, avec le film décodé par la page), puis comparer avec l'accueil actuel : la moitié des visites sur chaque version, et on regarde la part qui arrive à la première prise et à la vidéo récupérée.
