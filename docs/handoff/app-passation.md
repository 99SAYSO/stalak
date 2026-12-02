Statut : PRÊT

# Passation de la conversation « App & montage » (29/11)

## Le rôle
Conversation **« App & montage »** de Stalak (stalak.app). Elle s'occupe de l'éditeur, des écrans du téléphone, de l'export, des filtres, des animations de l'app et de leurs tests.
- Elle ne publie jamais : seul le Chef de projet fusionne dans `main`.
- Elle travaille sur des branches `app/…`.
- À la fin de chaque demande, elle donne le nom de la branche et un résumé pour le Chef.
- Elle répond en français, simplement : le propriétaire n'est pas développeur.
- Jamais de mot de passe ni de clé dans le code ou la conversation.

## Façon de travailler
**À chaque demande** :
1. Lire `docs/handoff/chef-<sujet>.md` sur main, puis `docs/STATUS.md`.
2. Lire « Mes goûts » : page « Studio Stalak », collection `da`, via `ArtifactData` sur https://claude.ai/artifact/UEFPPVbewDG4ATF9nLwJbx (skill `stalak-da`).
3. Faire une **maquette d'abord** pour tout changement visible sur téléphone (captures iPhone, ou vidéo pour une animation). Ne rien passer en PRÊT avant le « oui » du propriétaire.
4. Partir d'une branche fraîche depuis `origin/main` : `app/<sujet>`.
5. Écrire `docs/handoff/<branche-avec-tirets>.md`, avec « Statut : EN COURS » puis « Statut : PRÊT » en première ligne.
6. Ajouter une ligne en haut de « ### App & montage » dans `docs/STATUS.md`.
7. Pousser, puis vérifier avec `git ls-remote origin <branche>` et `bash docs/handoff/check.sh`.
8. Aperçu de la branche : `https://<branche-avec-tirets>.stalak-site.pages.dev`.
9. Finir par « C'est prêt, le Chef de projet va l'intégrer », avec la branche, le résumé et les skills utilisés.
10. Ajouter dans « Mes goûts » les remarques de goût du propriétaire, puis mettre à jour la fiche Obsidian `01 PROJETS/STALAK/Chef de projet.md` (outil de l'ordinateur relié).

**Qui prévenir** :
- **Marketing** : `build_site.py`, `site_src/`, `src/bands.css`, `src/markup.html`.
- **Comptes** : `functions/`, `account.js`, les pages du compte, l'écran des formules, `/api/config`, `metrics.js`.
- **Juridique** : tout texte légal ou toute promesse, par exemple « rien n'est envoyé ».

**Construire** :
- `python3 build.py` produit `shuffle-lab.html`. Il faut le faire avant `clip1_ui` et `help_ui`.
- `python3 build_site.py --domain stalak.app --email contact@stalak.app` produit `public/`.
- **`public/index.html` doit rester sous 400 000 octets.** Il est à environ 399 660 octets. Le nouveau style va donc dans les fichiers du téléphone chargés à part, ou bien il est injecté depuis `app.js`.

**Fichiers clés** :
- `src/app.js` : le cœur de l'app.
- `src/markup.html` : la structure.
- `src/theme.css`, `src/style.css` et `src/mobile.css` : les styles.
- Les fichiers du téléphone, chargés à part :
  - `src/mobile3.js` : l'éditeur, la caméra, les feuilles d'outils, l'export avec l'igloo ;
  - `src/mobile4.js` : le tutoriel, la fin d'export, l'offre à 1 €, le glaçon d'aide ;
  - `src/mobile5.js` : Stats et le coach.
- Le pont entre l'app et les fichiers du téléphone : `window.StalakM`. On y trouve `ed.go`, `ed.goHome`, `ed.filtThumbs`, `openProject`, etc.
- Les filtres : bloc `/*@FILTERS*/ … /*FILTERS@*/` dans `app.js`. **L'index d'un filtre est son numéro dans le shader : on n'en retire jamais, on les marque `old: true`.**
- Le projet gardé dans le téléphone : `lpSave`, `lpWorth`, `lpOffer`, `lpResume` et `lpBackNow`, dans `app.js`.

**Tests** (`tests/ui/*.py`, Python Playwright) :
- **Avec un dossier `public/`** :
  - `fin_export_ui`, `refonte_mobile_ui`, `refonte_mobile3_ui`, `prises_ui`, `projet_local_ui` ;
  - `retour_arriere_ui`, `vente_ui`, `essai_pro_ui`, `formules_ui`, `clip1_ui`, `animations_ui` ;
  - `suite_clarity_ui`, `ou_est_ton_son_ui`, `son_passage`, `tiktok_ui`.
- **Avec le serveur de test** `node tests/ui/cloud-server.mjs <public avec sonde> <port>`, puis l'adresse `http://127.0.0.1:<port>` :
  - `refonte_mobile2_ui`, `refonte_mobile4_ui`, `refonte_stats_ui`, `fin_export_belle_ui`, `export_igloo_ui` ;
  - `retours_26_11_ui`, `aide_glacon_ui`, `stats_tap_ui`, `activation_rapide_ui` (avec `SONG=<un .wav>` dans l'environnement).
  - Pour préparer la sonde : `from _probe import add_probe; add_probe(dossier)`.
- `help_ui` utilise `node tests/ui/server.mjs public <port>` et le chemin de `shuffle-lab.html`.
- Serveur : `node tests/backend/run.mjs`, 149/149.
- **Échec connu, déjà présent sur main** : `formules_ui` 136/137, le compte du filigrane d'une vidéo gratuite. Il ne vient pas de l'App.
- Astuces :
  - utiliser `wait_for_function('() => …')`, jamais une simple chaîne ;
  - utiliser un compte de test neuf à chaque passage quand un test dépend de l'état du compte.

**Animations** :
- Elles sont faites avec GSAP, comme les démos HyperFrames. On anime seulement `transform` et `opacity`, sans rebond. Rien ne bouge quand « réduire les animations » est activé.
- Rendu d'une maquette vidéo : `HYPERFRAMES_BROWSER_PATH=<chrome de /opt/pw-browsers> npx -y hyperframes render`.
- Le nom de classe `clip` est réservé par HyperFrames.

## Ce qui est fait et fusionné
- **25/11, `app/retours-25-11`** :
  - crash à la 2e prise corrigé ;
  - Clip choisi seulement à l'étape 1 ;
  - un fond par étape ;
  - « Où est ton son ? » ;
  - offre à 1 € qui va directement au paiement, au 1er export puis tous les 10 ;
  - filtres sans carré noir.
- **25/11, `app/fin-export-belle`** :
  - fin d'export avec ciel bleu, halo doré, mascotte, confettis et cartes blanches ;
  - igloo pendant l'export, sans l'ours ;
  - « Publier sur TikTok » dans la carte.
- **26/11, `app/tiktok-masque`** :
  - bouton TikTok masqué (`TIKTOK_PUBLIC = "0"`), sauf pour les comptes testeurs (`TIKTOK_TESTERS`, ou TikTok déjà relié) ;
  - régression du passage corrigée (`son_passage` 86/86).
- **26/11, `app/retours-26-11`** :
  - 12 filtres « Tendance » façon TikTok, dont Braise et Craie gratuits ;
  - parmi les anciens filtres, il reste seulement Démon, Halloween, VHS et Golden hour ;
  - meilleure prise auto désactivée et expliquée ;
  - « Retour au menu principal » ;
  - pas d'« Effets » en Snippet ;
  - la mascotte fait des allers-retours ;
  - tests de style.
- **26/11, `app/aide-glacon`** : les deux boutons du glaçon d'aide refaits en vrais boutons Stalak.
- **26/11, `app/clarity-26-11`** :
  - un tap sur la barre du bas pendant le chargement n'est plus perdu ;
  - après un retour en arrière, le montage revient tout seul.
- **26/11, `app/activation-rapide`** :
  - « Reprendre ton snippet ? » à la bonne étape, dès le son seul ;
  - écran Stalak avant la caméra ;
  - « Montages » vide qui guide ;
  - évènements `step_*` ;
  - tutoriel en 3 écrans.

## Prêt, pas encore fusionné
- **`app/sans-wow`** (PRÊT, part de main `b9c7801`) :
  - l'aperçu « wow » de 10 s est retiré proprement : code, carte, préchargement et textes ;
  - `step_preview` reste, au premier montage avec ses propres prises ;
  - tests : `activation_rapide_ui` 18/18, voisins réussis, serveur 149/149.
  - Cette passation est sur la même branche.
- **`app/coach-ia`** (PRÊT côté App depuis le 25/11, **pas fusionnée**) : « Ton coach » dans Stats, avec l'étiquette IA et la carte d'activation. Elle attend deux choses :
  - la validation du propriétaire sur la maquette `?demo=pro` ;
  - côté Comptes : l'état `inactive` et `POST /api/coach/activate`.
  - Elle est ancienne (elle part de main du 25/11) : il faudra la refaire partir de main avant de la fusionner.

## Ce qui attend une réponse du propriétaire
- **Coach IA** : valider la maquette `?demo=pro&coach=off` (voir `docs/handoff/app-coach-ia.md` sur la branche).
- **TikTok** : mettre l'e-mail de son compte Stalak de démo dans `TIKTOK_TESTERS` (`wrangler.toml` ou Cloudflare). Sans ça, il ne voit pas le bouton pour tourner la vidéo de démo.
- **Juridique** : valider le texte de l'écran caméra, « Elles restent sur ton téléphone : rien n'est envoyé sans que tu le demandes. » Il est volontairement plus prudent à cause de la sauvegarde en ligne de Creator Plus.

## À faire ensuite (liste du Chef, semaine du 30/11)
- Filigranes au choix selon la formule (idées du 29/11 dans `docs/IDEES.md`).
- Carte « Comment tu as connu Stalak ? ». Le serveur est prêt : `POST /api/account/heard`.

## Décisions à ne pas remettre en cause
- **Toute l'interface sur téléphone** est d'abord montrée en maquette, puis validée par le propriétaire.
- **Les animations** se font avec HyperFrames et GSAP. Pas de décor fait de simples formes en code : de vrais dessins dans le style de la mascotte, ou des images ChatGPT.
- **Les textes** sont toujours lisibles : du blanc sur le bleu, aucune zone noire.
- **Un fond par étape.**
- **Le mode Clip** se choisit seulement à l'étape 1. « Effets » n'existe qu'en mode Clip.
- **Les prises** : zéro bug. La caméra ne doit jamais rester sur un écran noir.
- **L'offre à 1 €** est séparée de l'essai et des formules : au 1er export, puis tous les 10, jamais pour un abonné. Elle mène directement au paiement.
- **Le choix gratuit** doit toujours se voir : « Enregistrer gratuitement (avec filigrane) » est un vrai bouton.
- **La fin d'export** est la même avec ou sans l'offre : ciel bleu jamais plus sombre que `#0e3f8f`, aucune zone noire jusqu'en bas.
- **L'igloo d'export** : ciel de nuit, sans l'ours, avec la mascotte qui fait des allers-retours.
- **Les filtres** : les 12 « Tendance » plus Démon, Halloween, VHS et Golden hour. Les autres restent cachés (`old: true`) pour les anciens projets.
- **La meilleure prise auto** est désactivée par défaut.
- **Un rechargement** de page demande toujours « Reprendre ton snippet ? » (décision du 30/10). Seul un retour en arrière fait revenir le montage tout seul.
- **Le bouton TikTok** reste masqué tant que TikTok n'a pas validé l'appli. Pour le rallumer : `TIKTOK_PUBLIC = "1"`.
- **Le wow de 10 s** est retiré (« ça perturbe ») : ne pas le remettre.
- **Le questionnaire** reste seulement sur « Stats ».
- **Le tutoriel** fait 3 écrans au plus.
