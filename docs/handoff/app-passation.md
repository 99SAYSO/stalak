Statut : PRÊT
Branche : app/passation
Ancienne conversation : https://claude.ai/chat/3d005b51-69f7-4946-8fa8-70668ee4e9de
Titre : App v2

# Passation de la conversation « App & montage » (7/12/2026, 10 h 10)

## Le rôle et ses règles
- Conversation **« App & montage »** de Stalak : éditeur, écrans du téléphone, export, filtres, animations, leurs tests ; et les vidéos de démo/promo quand le propriétaire les demande ici.
- Ne publie jamais : branches `app/…`, seul le Chef fusionne. Fin de tâche : branche + résumé + skills utilisés, « C'est prêt, le Chef de projet va l'intégrer ».
- Français simple, « tu ». Jamais de mot de passe ni de clé (dépôt public). Base D1 en lecture seule.
- Accord du propriétaire avant de supprimer, publier, envoyer un message ou dépenser. Coût annoncé avant toute génération payante.
- Tout changement visible sur téléphone : maquette ou capture d'abord, « oui » du propriétaire ensuite. Il veut peu de mots, des choix en images, et « modifie que ça, rien d'autre ».
- Refus à garder : (a) pas de caricatures reconnaissables de vrais rappeurs dans une vidéo promo (proposer des rappeurs inventés) ; (b) pas d'effacement du filigrane Kling du compte gratuit (proposer l'abonnement Kling ou une version sans Kling).

## Façon de travailler (à chaque demande)
1. Lire `docs/handoff/chef-<sujet>.md` et le haut de `docs/STATUS.md` ; lire « Mes goûts » (skill `stalak-da`, collection `da` de Studio Stalak https://claude.ai/artifact/UEFPPVbewDG4ATF9nLwJbx).
2. Branche fraîche depuis `origin/main`. Compte rendu `docs/handoff/app-<sujet>.md`, première ligne `Statut : PRÊT`. Une ligne en haut de « ### App & montage » dans `docs/STATUS.md`.
3. Pousser : `git -c push.negotiate=true push -q -u origin <branche>`, puis `git ls-remote --heads origin <branche>` et `bash docs/handoff/check.sh`. Aperçu : `https://<branche-avec-tirets>.stalak-site.pages.dev`.
4. Ajouter les remarques de goût dans `da` (jamais supprimer ni réécrire une ligne), puis le journal Obsidian `01 PROJETS/STALAK/Chef de projet.md` (en haut, sous le marqueur « Ajouter les nouvelles sessions EN HAUT »).
- Prévenir **Marketing** pour `build_site.py`, `site_src/`, `src/markup.html` ; **Comptes** pour `functions/`, formules, `metrics.js` ; **Juridique** pour tout texte légal ou promesse.

## Outils et repères
- Construire : `python3 build_site.py` → `public/` (puis `git checkout -q -- public` avant de commiter) ; `python3 build.py` → `shuffle-lab.html`. `public/index.html` reste sous 400 000 octets (environ 355 Ko depuis `app/place-pages`).
- Fichiers : `src/app.js` (cœur ; accueil connecté = « lobby » : `lobUi`, `lobKeep`, `lobMine`, `lobFree`), `src/mobile.css`, `src/mobile3.js` (éditeur, caméra, paroles `lyUi`), `src/mobile4.js` (tutoriel, fin d'export, paywall, ligne légale `legalY`/`legalM`), `src/mobile5.js` (Stats), `src/sprint.js` (Sprint conversion, fait par Marketing). Pont : `window.StalakM`.
- Filtres : on n'en retire jamais (index = numéro dans le shader), on marque `old: true`.
- Tests : `python3 tests/ui/<nom>.py public` (sonde `_probe.add_probe`, `window.__ev`) ; certains avec `node tests/ui/cloud-server.mjs <public> <port>` ; serveur `node tests/backend/run.mjs`. Faux `/api/me` : formules `free` / `pro` / `creator`, fonctions `nowm, clip, fx, text, filters, lyrics`. Toujours `wait_for_function('() => …')`.
- Vidéos : HyperFrames (`template.tpl` + `gen.py` → `index.html`, `build_audio.py`, `sfx.py`) ; rendu avec `HYPERFRAMES_BROWSER_PATH=<chrome de /opt/pw-browsers> npx -y hyperframes render`. Voix Flora (modèle `t2a-gemini-3-1-flash-tts`, 0,013 $ la génération ; Zephyr = mascotte, Puck = narrateur). Images : ChatGPT dans le Chrome du propriétaire. Kling (compte gratuit : 720p + filigrane ; 166 crédits restants). Planche contact (`tools/contact_sheet.py`) avant tout envoi.
- Dossier des vidéos sur le Mac : `Documents/STALAK VIDEO TIKTOK/demo/final`.
- Animations de l'app : GSAP, `transform` et `opacity` seulement, pas de rebond, rien si « réduire les animations ».

## Fait depuis la dernière passation (29/11)
- En ligne (fusionné par le Chef) : filigranes par formule, guide de la mascotte pour tous, paywall « façon Duolingo », place dans les pages, glace de la carte, exports iPhone à 4 prises ou plus, fondu de l'accueil, **`app/accueil-leger`** (accueil connecté allégé, maquette « D2 » : un snippet + 2 prises qui jouent, gros bouton jaune « Créer mon snippet », plus de croix sur le guide ; 5/12), **`app/paroles-affichage`** (étape 3 des paroles sur iPhone ; 5/12).
- PRÊT, à vérifier par le Chef si c'est bien fusionné : **`app/ligne-essai-courte`** (ligne courte de Juridique sous « Start my free week » ; 5/12 13 h).
- Vidéos (rien dans l'app) : « I gotcha » (`app/demo-i-gotcha`) ; **« In this town »** v2 à v9 (`app/in-this-town`, sources `promo/in-this-town/v2/`, fiche Studio `in-this-town` en `video`, tour 9). v9 = 38,5 s, plongée depuis l'espace animée par Kling entre 5 images ChatGPT.

## En cours et décisions attendues du propriétaire
- **« In this town » v9** : il a demandé d'effacer le filigrane Kling (refusé). Il doit choisir : abonnement Kling pour régénérer sans filigrane, ou repartir de la v8 (zoom fait en code, sans filigrane). Rien d'autre à changer dans la vidéo.
- **Vrai iPhone** : vérifier l'accueil allégé avec des prises en 4K, et l'étape 3 des paroles.
- **« Mes goûts »** : anciennes lignes qu'il peut retirer lui-même, remplacées par de plus récentes : `regle-hook-liam-crie-juron`, `regle-promesse-se-demarquer`, `3d-satisfaisante-au-dessus-mascotte`, `un-seul-objet-3d-qui-se-transforme`.
- Toujours en attente depuis le 29/11 : `app/coach-ia` (maquette à valider, à refaire partir de main) ; `app/sans-wow` à vérifier avec le Chef.

## Suivis
- **Sprint conversion** (`docs/handoff/chef-sprint-conversion.md`, demande du Chef du 7/12 à App) : **déjà commencé par la conversation « Marketing & croissance »** à la demande du propriétaire, sur `app/sprint-conversion` (lot 1 sur 4 livré le 7/12 à 9 h 43, compte rendu `docs/handoff/app-sprint-conversion.md` sur cette branche). Ne pas le refaire en double : demander au propriétaire qui fait les lots 2 à 4 avant d'y toucher.
- Tâches planifiées récurrentes : aucune n'appartient à App.

## À faire par le propriétaire
- Choisir pour le filigrane Kling (ci-dessus). Tester sur son iPhone l'accueil et les paroles. Dire qui continue le Sprint conversion.

## Décisions à ne pas remettre en cause
- Maquette validée avant tout changement sur téléphone. Textes toujours lisibles, aucune zone noire, un fond par étape.
- Accueil connecté : seulement le snippet, les 2 prises et le bouton ; exemples = vidéos du propriétaire, puis celles du dernier projet de l'utilisateur ; vidéos jamais coupées sur les côtés ; le guide de l'accueil ne se ferme pas avec une croix.
- Haut du paywall (décor, mascotte, titre) inchangé. Le choix gratuit reste un vrai bouton. Offre à 1 € : au 1er export puis tous les 10.
- Mode Clip choisi à l'étape 1 seulement. Meilleure prise auto désactivée. Le « wow » de 10 s reste retiré. Un rechargement demande « Reprendre ton snippet ? ».
- Bouton TikTok masqué tant que TikTok n'a pas validé l'appli. Tutoriel : 3 écrans au plus.
- Vidéos : images par ChatGPT, Kling pour animer entre deux images, une seule forme 2D qui se transforme au-dessus de la mascotte (pas de zoom dedans), fin = première image pour la boucle.

## Rappels à recréer
Aucun : aucun rappel actif n'est lié à cette conversation (vérifié le 7/12 à 10 h 10).
