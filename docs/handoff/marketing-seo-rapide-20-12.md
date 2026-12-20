# Compte rendu : 3 actions SEO rapides (`marketing/seo-rapide-20-12`)

Statut : **PRÊT** (20/12/2026). Demande : `docs/handoff/chef-mission-seo-20-12.md` (branche `chef/mission-seo-20-12`).
Maquette : https://marketing-seo-rapide-20-12.stalak-site.pages.dev — rien n'est en ligne avant le « publie » du propriétaire.
Skills : `seo-audit`, `cro`, `webapp-testing`.

## Action 1 — `/triller-alternative` : le bouton dans le premier écran

> **Remplacée par la partie 2 ci-dessous** (le haut de page de ChatGPT). Les mesures restent vraies pour la version intermédiaire.

- Nouvel ordre en haut (EN et FR, `site_drafts/make_triller.py`) : titre → réponse courte (texte inchangé) → bouton
  → « No download · No account · Works on iPhone » → démo → date et texte d'intro → le reste, sans rien retirer.
- Sur téléphone (≤ 480 px), la réponse courte passe de 17 à 16 px pour que le bouton tienne.
- Mesure à 390 × 664 : bouton EN de **926 → 564-613 px**, FR de **980 → 587-636 px** : entièrement visible sans défiler.
  Captures : `docs/handoff/img/2026-12-20-triller-en-avant-apres.png` et `…-fr-avant-apres.png` (avant à gauche, après à droite).
- Ligne « No download · No account · Works on iPhone » vérifiée : `tests/ui/export_direct_ui.py` (iPhone 12, sans compte,
  l'export part en un toucher) 14/14 ; aucun blocage par compte trouvé dans le code de l'export.
- Liens ajoutés sous le tableau des applis : `/stalak-vs-cutz`, `/capcut-auto-cut-alternative-for-rappers`, `/song-bpm-finder`.
- Faits revérifiés le 20/12 sur leurs pages officielles :
  - **CUTZ** : son site dit maintenant « Now on the App Store — Make a song into a video on your iPhone — free to download ».
    Le tableau dit « dans le navigateur ; son site dit qu'il est aussi une appli iPhone gratuite ». Je n'ai pas trouvé la fiche
    App Store elle-même : c'est le site de CUTZ qui l'affirme, la page le cite comme tel.
  - **MshUp** : sa fiche App Store ne parle **pas** de paroles synchronisées mot par mot (seulement « your own words right on
    the video »). Rien changé dans le tableau ; date de vérification ajoutée.
- `title`, FAQ et forme des données structurées inchangées ; seule la date de mise à jour passe au 20/12 (texte et `dateModified`).

## Action 2 — Une étiquette `ref` par page

- `site_drafts/refs.py` : la table page → étiquette, utilisée par `make_aide.py` (10 pages d'aide) et `make_pages.py`
  (6 guides). Français : suffixe `-fr`. Liste complète : `docs/stats/compteurs.md`, fin du fichier.
- Le serveur accepte n'importe quelle étiquette `[a-z0-9._-]{1,40}` (`functions/_lib/metrics.js`) : rien à toucher côté serveur.
- `grep` sur le site construit : **plus aucun `?ref=seo` tout court** (0 page).
- **À passer à Comptes** : `src/app.js` (`plat()`) transforme tout `?ref=` qui contient « triller » en plateforme `triller`.
  Donc `seo-triller`, la page qui fait 38 % des clics, est comptée dans `triller` et non dans `ref:seo-triller`. Même chose
  pour toute étiquette avec tiktok, instagram, google… Les nouvelles étiquettes évitent ces mots (vérifié par le générateur).
  Corriger `plat()` pour qu'il ne regarde pas les `?ref=` qui commencent par `seo-` / `tool-`, ou renommer `seo-triller` :
  à décider par le Chef avec Comptes (je n'ai rien changé, comme demandé).
- Au passage, les 6 guides affichent maintenant les « réponses rapides » communes (prix, appareils, compte, filigrane),
  comme les autres pages depuis le 15/12 : `make_pages.py` n'avait pas été relancé. Prix revérifiés dans `src/app.js` le 20/12.

## Action 3 — Miss the Rage en 404

- Les 4 lignes retirées de `site_src/_redirects` (remplacées par un commentaire daté).
- Aucun fichier construit, rien dans le plan du site, `llms.txt` ni aucun lien interne (`grep` sur `public/`, `site_src/`,
  `src/`, `site_drafts/` : seule une ligne d'historique dans `site_drafts/README.md`).

## Contrôle robots (lecture seule, rien changé)

- `robots.txt` : `User-agent: * / Allow: /` + plan du site.
- Cloudflare (zone stalak.app, offre gratuite) : Bot Fight Mode **désactivé**, blocage des robots d'IA **désactivé**,
  `robots.txt` non géré par Cloudflare, pas de règle de pare-feu personnalisée (seulement les règles gérées par défaut).
- Essai réel sur stalak.app avec les noms OAI-SearchBot, PerplexityBot et Googlebot : 200 sur `/triller-alternative` et `/robots.txt`.

## Tests

- `node tests/backend/run.mjs` : 174/174.
- `tests/ui/pied_de_page_ui.py` : **1076/1076**. Il donnait 960/1076 aussi sur `main` : il attendait encore « Percer (4) »
  alors qu'il n'y a plus que 3 pages depuis le retrait de Miss the Rage (15/12). Attendu corrigé à 3, rien d'autre.
- `tests/ui/place_pages_ui.py` : 27/27 ; `tests/ui/export_direct_ui.py` : 14/14.

---

# Partie 2 (ajout de 10 h 10) — Refonte de 4 pages d'après les maquettes de ChatGPT — PRÊT

Même branche, même maquette. Modèles : `docs/handoff/maquettes-chatgpt-20-12/`. Règle suivie : **on ajoute, on ne remplace pas.**
Outil commun : `site_drafts/hero.py` (haut de page, étapes numérotées, « Keep going », dernier appel).

## Ce qui a été repris

| Page | Haut de page (1er écran iPhone) | Sections ajoutées | FAQ ajoutée | `title` |
|---|---|---|---|---|
| `/triller-alternative` (+ `/fr/alternative-triller`) | petit titre, H1 « A Triller alternative for rap videos », accroche, bouton, « No sign-up · Free exports have a watermark », démo ; la réponse courte passe juste sous la démo | « What does Stalak replace? » (avec la phrase sur le fil et les comptes Triller qu'on ne récupère pas), « How do I get that Triller look? », « Keep going », dernier appel | « Can I use a song I already recorded? », « Can I use old takes? » | inchangé |
| `/music-video-maker-for-rappers` | « Shot on your phone », H1 « Music video maker for rappers », accroche, bouton, « No account · Free with a watermark », démo | « Steal this shot list », « Pick the frame before you shoot » (+ lien vers la zone visible TikTok), « Cut it to your track », « Keep going », dernier appel | 3 questions (seul, lieux, filigrane) | **« Music Video Maker for Rappers \| Free to Start \| Stalak »** (52 car., mot-clé gardé) |
| `/how-to-lip-sync-to-rap-songs` | « Performance guide · 99Sayso », accroche, bouton « Try it with my song », « Free with a watermark · No sign-up », démo (le 1er bouton était à 4 331 px) | « How do you check your lip sync? Try the “back” test » ; les 3 étapes du verset rapide et les 3 cas « look off » **ajoutés sous les sections existantes qui posent la même question** (pas de titre en double) ; lien « Sync existing footage to music » | aucune (la maquette n'en a pas) | inchangé |
| `/fr/comment-faire-un-playback` | « Le guide de 99Sayso », H1 « Comment faire un playback au téléphone ? », accroche, bouton « Monter mon playback », « Gratuit avec filigrane · Sans compte », démo | « Le test du B », « Comment se filmer seul ? », « Comment monter plusieurs prises ? », 4 liens « Pour aller plus loin » | « Est-ce que je dois vraiment chanter ? » | **« Comment faire un playback au téléphone ? \| Stalak »** (49 car.) |

Les données structurées gardent leur forme ; les nouvelles questions de FAQ y entrent (c'est la même liste). Sur la page Triller,
le titre de l'article dans les données structurées reste l'ancien H1. Sources, comparatif et FAQ actuelle : inchangés.

## Vérifié dans l'appli le 20/12 (et corrigé quand c'était faux)

- « No sign-up / Sans compte » : vrai (`tests/ui/export_direct_ui.py`, iPhone, export sans compte, 14/14).
- Filmer dans le navigateur ou ajouter des vidéos du téléphone : vrai (« Film now / Filmer maintenant », sélecteur de fichiers vidéo).
- **« Remix » n'existe pas** : le bouton s'appelle **« ↻ Shuffle »** (EN) / **« ↻ Régénérer »** (FR). Remplacé partout.
- MP3, WAV, M4A ou le son d'une vidéo : vrai (le champ du son accepte audio et vidéo).
- 16:9 = Pro : vrai (« Music video mode (16:9) is for subscribers »).
- Prix 7,99 $/mois ou 49,99 $/an : identiques à la page Tarifs.
- « Triller Group told shareholders… » : la source (déclaration aux actionnaires) est déjà sur la page ; je n'ai pas ajouté de phrase.
- Légende de la démo : `edit.mp4` = l'exemple « neva die » de 99Sayso, 3 prises (`site_src/demo/example/example.json`), une coupe par mesure : la légende actuelle le dit déjà, gardée.
- « Une coupe par mesure » : le mode s'appelle « Every bar / Par mesure » ; « choisir le passage » : on tire les poignées du passage. Écrit ainsi.
- **Pas repris** : « décale la prise entière » (maquette FR) : on ne peut plus décaler une prise dans Stalak depuis le 7/12 ; remplacé par « refilme avec le son sur haut-parleur ou passe sur une autre prise ». Le bandeau « Preview only » et les boutons qui ne mènent nulle part non plus.
- Questions de FAQ déjà présentes, donc pas ajoutées : iPhone et gratuit (Triller), lèvres en retard et gratuit sur iPhone (playback FR).

## Mots avant / après, bouton dans le 1er écran (390 × 664)

| Page | Mots avant | Mots après | Haut du 1er bouton avant → après |
|---|---|---|---|
| `/triller-alternative` | 1 975 | 2 196 | 564 px (926 sur `main`) → **369 px** |
| `/fr/alternative-triller` | 2 164 | 2 389 | 587 px (980 sur `main`) → **369 px** |
| `/music-video-maker-for-rappers` | 717 | 1 046 | 481 → **344 px** |
| `/how-to-lip-sync-to-rap-songs` | 1 078 | 1 353 | **4 331** → **344 px** |
| `/fr/comment-faire-un-playback` | 1 032 | 1 334 | 528 → **393 px** |

Captures (premier écran et page entière, avant et après) : `docs/handoff/img/2026-12-20-refonte/`.

## Tests

`node tests/backend/run.mjs` 174/174 ; `tests/ui/pied_de_page_ui.py` 1076/1076 ; `tests/ui/place_pages_ui.py` 27/27 ;
générateurs : contrôle des réponses de 40 à 60 mots passé ; pas de défilement horizontal ni d'erreur JavaScript sur les 5 pages.

Note pour le propriétaire : le détecteur de BPM avait donné 154 pour « neva die » ; le fichier de l'exemple dit **157**. Il était donc juste à 2 % près.

# Partie 3 (20/12, 11 h 15) : le look des maquettes ChatGPT sur les 4 pages — **PRÊT**

Décision du propriétaire (10 h 33) : même affichage que les maquettes, jaune adopté, sur ces pages seulement :
`/triller-alternative`, `/fr/alternative-triller`, `/music-video-maker-for-rappers`, `/how-to-lip-sync-to-rap-songs`, `/fr/comment-faire-un-playback`.

**Comment** : un seul fichier, `site_drafts/skin_gpt.py`, reprend le CSS des maquettes (bleu `#1f6fd6`, jaune `#ffe553`, encre `#101016`, Lilita One / Rubik, contours et ombres dures). Les 4 générateurs (`make_triller.py`, `make_pages.py`, `make_aeo.py`, `make_aide.py`) l'appliquent au moment d'écrire ces 5 fichiers, et seulement eux.

Fait : bandeau bleu avec logo blanc (→ accueil) et pastille « Pricing → » / « Tarifs → » à la place de « ← Back to Stalak » ; ligne en capitales entre deux étoiles jaunes ; H1 centré blanc à contour noir, fin en jaune (texte du H1 inchangé) ; bouton jaune contour noir + ombre dure + « → » ; démo en éventail (3 prises, `/demo/takes.jpg`, 70 Ko), étoile jaune, bouton blanc « ▶ Play the edit / Voir le montage / Watch the lip sync / Voir le playback » qui ouvre la vraie `/demo/edit.mp4` (chargée seulement au clic) ; puis une carte blanche à contour noir par section, petite ligne bleue de catégorie (« FROM THE STALAK TEAM », « ON SET », « PRACTICE DRILL », « LE TEST DU B »…). Tout le contenu reste (sources, FAQ, tableau comparatif dans sa carte avec défilement horizontal interne).

**Inchangé (vérifié par script contre le commit précédent)** : `title`, toutes les balises `meta`, les données structurées JSON-LD, tous les liens de `main` et leurs étiquettes `?ref=`, le pied de page commun. Aucune autre page du site n'a bougé.

**Écart volontaire** : sur les deux guides playback, ChatGPT met le bouton sous la démo ; je l'ai laissé au-dessus pour respecter « bouton jaune dans le 1er écran ». La légende de l'ancienne démo (« A real Stalak edit… », « Avant / Après ») est remplacée par la légende des maquettes (« 99Sayso · 3 takes · 1 cut per bar »).

## Contrôles

| Page | Haut du bouton (390 × 844) | 1280 px | Poids hors vidéo | Défilement horizontal |
|---|---|---|---|---|
| `/triller-alternative` | 324 px | 339 px | 313 Ko | non |
| `/fr/alternative-triller` | 368 px | 339 px | 316 Ko | non |
| `/music-video-maker-for-rappers` | 301 px | 255 px | 300 Ko | non |
| `/how-to-lip-sync-to-rap-songs` | 324 px | 281 px | 302 Ko | non |
| `/fr/comment-faire-un-playback` | 390 px | 365 px | 305 Ko | non |

« Play » : la fenêtre s'ouvre et la vidéo démarre sur les 5 pages ; aucune erreur JavaScript.
Tests : serveur 174/174 ; `pied_de_page_ui` 1076/1076 ; `place_pages_ui` 27/27 ; `export_direct_ui` 14/14.
À savoir : `make_aide.py` s'arrête à l'étape « images de partage » (KeyError 'free') **après** avoir écrit les pages ; l'erreur existe déjà sans mes changements (testé), aucune image n'est modifiée. À signaler à qui tient `make_og`.

Captures côte à côte « maquette ChatGPT / ma version » : `docs/handoff/img/2026-12-20-look/`.
