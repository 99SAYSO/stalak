Statut : PRÊT (passation, 29/11/2026)
Branche : social/passation

# Passation — conversation « 4. Réseaux sociaux »

## 1. Le rôle

- Publier sur TikTok, Instagram (et plus tard YouTube) pour Stalak : programmation dans **Zernio** (connecteur MCP, comptes
  `@stalak_app`), suivi des chiffres, passage des fiches en `publie` dans **Studio Stalak**.
- La publication directe depuis l'app (« Publier sur TikTok », « Mes stats ») et la connexion des comptes TikTok / Instagram
  (Login Kit, Content Posting API, Meta plus tard).
- **On ne publie jamais rien soi-même sans accord du propriétaire.** Le propriétaire crée les comptes, tape les mots de passe,
  accepte les conditions, paie. Aucune clé secrète dans le code ni dans la conversation : elles sont dans Cloudflare, saisies par lui.
- Une seule conversation publie le site : le Chef de projet. Je travaille sur des branches `social/…` et je donne à la fin
  le nom de la branche + un résumé (règle 3 : `docs/STATUS.md`, `docs/handoff/<branche-avec-tirets>.md`, push, `git ls-remote`).

## 2. Façon de travailler

- Lire d'abord `STALAK_CONTEXTE.md` (projet claude.ai) et `docs/STATUS.md` (dépôt 99SAYSO/stalak). Le propriétaire veut aussi qu'on
  lise son coffre Obsidian `~/Documents/obsi/sayso` (00 START.md, puis « 01 PROJETS/STALAK/Chef de projet.md ») quand l'ordinateur
  est relié ; il ne l'était pas dans cette conversation.
- Skills utiles : `stalak-videos-reseaux` (fiches du Studio, règle 11 : aucun crédit avant validation), `stalak-da` (goûts du
  propriétaire, règle 12), `appsec-review` (revue de sécurité de tout code serveur), `planche-contact` (vidéos).
- **Fichiers clés**
  - Serveur TikTok : `functions/_lib/tiktok.js` (publier, morceaux, statut, stats), `functions/_lib/social.js` (relier / délier,
    jetons chiffrés), `functions/_lib/router.js` (routes `/api/tiktok/*`, `/api/connect/*`), migrations `0005` et `0018`.
  - App : `src/tiktok.js` + `src/tiktok.css` (module à part, chargé par `build_site.py`), pont en lecture seule `window.StalakApp`
    à la fin de `src/app.js` (juste avant `applyLang();`, sinon la sonde des tests casse).
  - Docs : `docs/social/TIKTOK_PUBLIER.md`, `docs/social/DEMO_TIKTOK.md`, `docs/social/SERIE_FR.md`, `BOOST_FR.md`,
    `TACHE_SAMEDI.md`, `docs/studio/STUDIO_STALAK.md` (format des fiches), `docs/appsec-review-tiktok-publier.md`.
  - Journal des chiffres : branche `social/promo-journal` (`docs/social/serie-journal.csv`, bilans `docs/social/bilan/serie-*.md`).
- **Tests** (à lancer avant chaque push)
  - `node tests/backend/run.mjs` (serveur, ~115 tests) ; `node --check src/app.js src/tiktok.js`.
  - `python3 tests/ui/tiktok_ui.py "$PWD/public"` (220 vérifications : 390 / 1280 px, FR / EN, gratuit / Pro).
  - Construire avec **`python3 build_site.py --domain stalak.app --email contact@stalak.app`** (sans `--email`, les pages légales
    affichent « [ADRESSE E-MAIL] ») puis `python3 build.py` (version claude.ai). Ne pas pousser `public/sitemap.xml` (date seule).
  - Maquette : `https://<branche-avec-tirets>.stalak-site.pages.dev` ; la maquette n'a pas les clés TikTok : ajouter `?ttkdemo`
    pour voir les boutons TikTok.
- **Studio Stalak** : `https://claude.ai/artifact/UEFPPVbewDG4ATF9nLwJbx`, outil `ArtifactData`, collection `videos`. Toujours
  écrire avec `if_version`, `majPar: "reseaux-sociaux"`, `majLe`. Ne jamais passer soi-même une fiche en `script_ok` ou `valide`,
  ni écrire dans `lots`.

## 3. Ce qui est fait (sur main)

- Connexion des comptes TikTok (Login Kit) et **« Publier sur TikTok »** (publication directe + brouillon, règles de TikTok
  respectées, envoi par morceaux de 10 Mo à travers le serveur), **« Mes stats »** (aperçu gratuit, analyse Pro), réservé à Pro
  (fusionné le 21/11). Essai réel réussi en Sandbox (compte privé).
- Bouton aux couleurs de TikTok (logo officiel blanc du pack TikTok for Developers, fond #121212, ombre cyan / rouge), test du
  « Délier » en JSON, plus aucun envoi bloqué (limites de temps app + serveur, morceau à réponse perdue accepté, fenêtre fermable
  pendant que TikTok prépare la vidéo, traces `[stalak] tiktok` dans les journaux Cloudflare) — `social/tiktok-bouton`, fusionnée le 22/11.
- Série animée FR sur `@stalak_app` (3 vidéos par jour en semaine 12 h 30 / 18 h / 21 h ; week-end 11 h 30 / 16 h / 20 h 30),
  bios FR avec `?ref=tiktok` / `?ref=ig`, rapport du samedi (tâche planifiée « Stalak — chiffres de la série (samedi) », 20 h 31,
  dernier bilan : 28/11, 2 candidates au boost).
- Réglages Zernio TikTok : ne jamais cocher « contenu promotionnel », « contenu IA » ni « AI voiceover » (décision du propriétaire).

## 4. En cours

- **`social/premiere-video`** (23/11) : « 1re vidéo sans filigrane offerte avec un compte » sur l'accueil, Tarifs (colonne Gratuit,
  tableau, « C'est vraiment gratuit ? », « Comment enlever le filigrane ? »), FR / EN. STATUS du 23/11 à 7 h 20 la dit fusionnée,
  **mais ces textes ne sont plus sur main aujourd'hui** (accueil et Tarifs refaits depuis), et la branche est en conflit avec main.
  À voir avec le Chef : l'offre existe-t-elle toujours ? Si oui, refaire ces textes sur l'accueil et les Tarifs actuels.
- **`social/promo-journal`** : branche vivante du journal des chiffres, alimentée chaque samedi par la tâche planifiée. Ne pas la fusionner
  telle quelle sans relire (elle ne contient que des docs).
- **Fiches du Studio en retard** (lues le 29/11) : `bonne-idee-04`, `-05`, `-06` (26/11) et `histoire-son-01` (27/11, Trippie Redd /
  Miss the Rage) sont toujours en `script_ok`, jamais fabriquées : leurs cases sont passées. Il faut de nouvelles cases quand le
  personnage, les décors puis la vidéo seront validés. `levels-v2-p1` (compte Levels) est en `video` depuis le 18/11 : attend la
  validation du propriétaire.

## 5. Ce qui attend une réponse

- **Tâche du samedi** : je voulais qu'elle ne passe une fiche en `publie` que si **TikTok ET Instagram** sont publiés (`zernioId`
  et `zernioIdInstagram`) et qu'elle signale les fiches `aProgrammer`. La modification a été **bloquée par le système de sécurité**
  (24/11). Il faut un « ok pour la tâche du samedi » du propriétaire ou du Chef pour la refaire ; sinon vérifier à la main.
- Faut-il remettre sur Instagram les épisodes T-Crazy 10 à 12 (22/11, TikTok seulement, programmés avant l'ajout d'Instagram) ?
- `social/premiere-video` : l'offre « 1re vidéo offerte » est-elle toujours d'actualité (voir 4) ?
- Compte **Levels** (2e TikTok) et **YouTube** : à relier dans Zernio par le propriétaire avant toute programmation.
- Validation TikTok de l'appli (Production) : vidéo de démo à tourner (`docs/social/DEMO_TIKTOK.md`), puis clés de Production
  dans Cloudflare (propriétaire).

## 6. Décisions à ne pas remettre en cause

- « Publier sur TikTok » **réservé à Stalak Pro** (21/11 : TikTok interdit qu'une appli ajoute un filigrane ; remplace « ouvert à tous »).
- « Mes stats » : aperçu gratuit ; analyse Pro « ce qui est vrai » ; le passage du son seulement pour les vidéos publiées depuis Stalak ;
  **jamais promettre que Stalak fait percer**.
- Avant l'audit TikTok, le **compte TikTok doit être privé** (pas seulement la vidéo).
- Logo TikTok : seulement le fichier officiel du pack développeurs, non modifié, blanc sur noir (noir sur clair), toujours avec du texte.
- **Depuis le 24/11 à 20 h 25, Studio Stalak programme lui-même** (TikTok + Instagram) toute vidéo validée posée sur une case.
  Je ne programme plus une fiche du compte principal sans vérifier `zernioId` et `zernioIdInstagram`. Il me reste : les fiches
  avec `aProgrammer`, le compte Levels, YouTube, et le passage en `publie`.
- On ne programme que des fiches `valide` ; rien n'est publié sans accord du propriétaire ; aucun crédit avant validation (règle 11).
- Contenu en **français d'abord**, un seul compte `@stalak_app` (15/11). Musique : jamais le son d'un vrai artiste sur le compte de marque
  (musiques libres type Pixabay).
- LEVELS peut citer de vrais artistes, sans dessiner leur visage, imiter leur voix ni leur prêter de fausses déclarations (16/11).
- « 1re vidéo sans filigrane » : ne jamais écrire « sans filigrane » pour le gratuit sans « la 1re » (23/11).
