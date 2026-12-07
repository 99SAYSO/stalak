# Passation : conversation « Marketing & croissance » (7/12/2026)

Pour la nouvelle conversation Marketing. À lire après `STALAK_CONTEXTE.md`, `docs/STATUS.md` et la fiche Obsidian du projet (`01 PROJETS/STALAK/Chef de projet.md`, journal des sessions en haut).

## 1. Le rôle et les règles

- Marketing & croissance : site stalak.app (pages, SEO/AEO, `llms.txt`, redirections), annuaires et mentions ailleurs, vidéos des réseaux (fiches Studio Stalak), acquisition.
- Seul le Chef publie. Marketing travaille sur `marketing/<sujet>`, pousse, vérifie avec `git ls-remote`, écrit `docs/handoff/marketing-<branche>.md` (« Statut : PRÊT »), met sa ligne dans `docs/STATUS.md`, donne la maquette `https://<branche-avec-tirets>.stalak-site.pages.dev` (adresse coupée à 28 caractères par Cloudflare) et dit quels skills ont servi.
- Propriétaire : pas développeur, français simple, tutoiement. Il ne fait que : créer ses comptes, taper ses mots de passe et codes, accepter les conditions, dire « envoie ». Tout le reste, c'est Marketing.
- Avant toute validation de formulaire public ou envoi : récapitulatif, puis attendre son « envoie ». Jamais de mot de passe ni de clé dans le code ou la conversation. Jamais résoudre un puzzle anti-robot : c'est lui.
- **Jamais** : faux avis, votes demandés ou achetés, faux comptes, page Wikipedia sur Stalak. **Aucun concurrent cité sur le site**, sauf sur les 2 pages comparatives permises (`/triller-alternative`, `/best-apps-for-rap-snippet-videos` et leurs versions FR).
- Vidéos (règle 11) : aucun crédit avant que le script soit validé, puis les personnages et décors, puis le feu vert. Ne jamais passer soi-même une fiche en `script_ok`, `visuels_ok` ou `valide`.
- Fin de session : entrée en haut du « Journal des sessions » de la fiche Obsidian (via `device_bash`, `$HOME/mnt/sayso/01 PROJETS/STALAK/Chef de projet.md`).

## 2. Outils et adresses utiles

- Dépôt `99SAYSO/stalak`.
  - Construire : `python3 build_site.py --domain stalak.app --email contact@stalak.app`, puis `python3 build.py`.
  - Tests : `node tests/backend/run.mjs`, `python3 tests/ui/pied_de_page_ui.py $PWD/public $PWD/shuffle-lab.html`, `tests/ui/audit611_ui.py $PWD/public` (`index.html` doit rester sous 400 Ko), `node --check src/app.js`.
- Générateurs de pages dans `site_drafts/` : `make_aide`, `make_aeo`, `make_percer`, `make_triller`, `make_compare`, `make_og`, `guides_fr`. Listes du pied de page dans `src/footer.py` : `GUIDES`, `AIDE`, `PAIRS`, `AEO`, `PERCER`, `COMPARE`.
- Captures de l'app : `python3 tools/annuaires/shots.py public` (5 écrans en anglais, ordinateur 1920 × 1080 et téléphone 1170 × 2532) → `docs/marketing/annuaires/`.
- IndexNow : `tools/indexnow/send.py` et l'action GitHub `IndexNow` (branche `marketing/premier-partout`).
- **QG Marketing** (contacts, brouillons, tâches) : https://claude.ai/artifact/PjcWzbVr8VzUcxAV66dag3 (slug `b81c2d54-03fb-40e2-bd4e-cb0ed9eb5c0c`), collection `contacts`, entonnoirs `discord`, `influ`, `rappeur` et `articles`.
- **Studio Stalak** (fiches vidéo) : https://claude.ai/artifact/UEFPPVbewDG4ATF9nLwJbx, collection `videos`.
- Feuille « rappeurs US payés aux vues » : https://claude.ai/artifact/UCnvpz12iMKMLrq45QkHcn
- E-mails : Gmail branché sur **stalak.alaska@gmail.com** (contact@stalak.app y est redirigé).
- Chrome du propriétaire : connecté à Google (Search Console `sc-domain:stalak.app`), TikTok, Product Hunt, AlternativeTo, SaaSHub et Bing Webmaster.

## 3. Fini

### Fusionné dans main et en ligne
- `marketing/aeo-2-12` :
  - redirection 301 de `/feed` vers `/fr/` ;
  - pages `/how-to-promote-your-rap-song-on-tiktok`, `/lip-sync-video-editor-for-rappers` et `/fr/appli-playback-plusieurs-prises` ;
  - `/triller-alternative` renforcée (réponse en 2 phrases, FAQ, données structurées) ;
  - textes des annuaires dans `docs/marketing/ANNUAIRES_TRILLER_2026-12.md`.
- `marketing/decisions-2-12` : liste « gros comptes » (`docs/marketing/GROS_COMPTES.md`) et préparation Product Hunt.
- `marketing/comparatif-applis-rap` : `/best-apps-for-rap-snippet-videos` et `/fr/meilleures-applis-clip-rap-plusieurs-prises`.
- `marketing/seo-aeo-percer` : `llms.txt`, 4 pages « percer », guides en français, titres `x-h2`, CSS sans commentaires.
- `marketing/rappeurs-vues` : programme « rappeurs US payés aux vues » (`docs/marketing/rappeurs-vues/`).
- `marketing/badges` : Tarifs EN/FR, FAQ `#badges`, `llms.txt`, écran des formules (badges en ligne depuis le 3/12, version 7).
- Plus anciennes : `clip-reserve-abonnes`, `redirection-opsh`, `view-transition-retour`, `essai-pro`, `idees-croissance`, `serie-fr`, `vente-22-11`, `bandes-de-glace`, `clip-avant`.

### Fait hors du dépôt (5/12, avec le propriétaire connecté)
- **AlternativeTo** : la fiche Stalak attend depuis le 1/11 dans la file normale. Mise à jour envoyée le 5/12 : description sans la pub, badge, prix, français, tags, nouveau logo, 5 captures. **Pas de paiement** : le propriétaire refuse les options à 15 $ et à 29 $.
- **SaaSHub** : fiche déjà en ligne et vérifiée. Mise à jour le 5/12 (détails, logo, 5 captures), et **Triller ajouté aux concurrents**.
- **SourceForge / Slashdot** : demande de fiche envoyée par le propriétaire le 5/12. Rien de payé.
- **Bing Webmaster** :
  - site reconnecté par l'import Search Console ;
  - les 59 pages du plan du site envoyées par « URL Submission » le 5/12 ;
  - ce jour-là, `/how-to-promote-your-rap-song-on-tiktok` était encore « Not discovered ».
- **Articles cités par les IA** : 7 messages envoyés le 5/12 depuis stalak.alaska@gmail.com.
  - Par e-mail : vidova, chartlex, viewmaniac, indys, formasound, peepstune. Par formulaire : tunepact.
  - Pas envoyés : splice (seulement un support technique, et c'est une appli concurrente), contentrewards (pas d'adresse publique), musicminutes (site non identifié).
  - Suivi dans le QG, entonnoir « Articles cités par les IA ».
- **Product Hunt** :
  - page « Stalak » programmée le **8/12 à 0 h 01, heure du Pacifique** ; titre, description, galerie et tags vérifiés le 5/12 ;
  - réponses aux commentaires prêtes dans `docs/marketing/producthunt/LANCEMENT_8-12.md` (branche `marketing/premier-partout`) ;
  - la case « product categories » de la page est vide.

## 4. En cours : PRÊT mais pas fusionné

- **`marketing/premier-partout`** (PRÊT, 5/12) :
  - 5 captures neuves en anglais dans `docs/marketing/annuaires/`, avec `tools/annuaires/shots.py` ;
  - **IndexNow** : clé publique `site_src/91a9fa1f4ad26981060ac03e3f89f6bd.txt`, `tools/indexnow/send.py`, `.github/workflows/indexnow.yml` ;
  - réponses Product Hunt à jour ;
  - compte rendu : `docs/handoff/marketing-premier-partout.md` ;
  - **après la fusion, le Chef lance une fois l'action « IndexNow » avec « all »** ;
  - maquette : https://marketing-premier-partout.stalak-site.pages.dev
- **`marketing/idees-video`** (PRÊT, 3/12) : `docs/marketing/idees-video/video-ideas.json`, 30 idées pour « Video idea of the day ». Le propriétaire les relit avant qu'App les branche.
- **`marketing/test-acquisition`** (PRÊT, 26/11) : script de pub TikTok US, créateurs-conseillers YouTube et TikTok (`docs/handoff/marketing-test-acquisition.md`). Les vues des créateurs TikTok restent à relever (puzzle anti-robot à passer par le propriétaire).
- **`marketing/bonne-idee-v2`** (24/11, pas PRÊT) : outils du format « Bonne idée vs mauvaise idée » et `JOURNAL_DATA.md`. Code d'outils et documents seulement. Les fiches en français sont tombées avec la décision du 29/11 (vidéos en anglais).

## 5. Ce qui attend le propriétaire

1. **Valider les 3 scripts de tutos** dans Studio Stalak : `tuto-q-01-triller`, `tuto-q-02-cut-takes`, `tuto-q-03-snippet` (statut `script`, prévus les 9, 10 et 11/12 à 21 h). À trancher : ils durent environ 45 s, alors que la règle des épisodes dit 1 min 05 à 1 min 20.
2. **Product Hunt le 8/12** : être là le matin (heure de Paris) pour répondre aux commentaires avec les réponses prêtes. Ne jamais demander de votes.
3. **Relire les 30 idées de vidéos** (`marketing/idees-video`).
4. Choisir dans la liste « gros comptes » (`docs/marketing/GROS_COMPTES.md`, plafond proposé : 150 $) et valider les montants du programme « rappeurs payés aux vues ».
5. Réponses des auteurs d'articles : elles arrivent sur stalak.alaska@gmail.com. Relances prévues le 12/12 dans le QG.

## 6. À faire ensuite par Marketing

- Vers le 9/12 : vérifier dans Bing Webmaster (URL Inspection) que les pages du 2/12 et `/best-apps-for-rap-snippet-videos` sont indexées.
- Dès que la fiche AlternativeTo est acceptée : y ajouter Stalak comme alternative à Triller (page Triller → « Suggest Alternatives »), puis demander l'accès développeur.
- 12/12 : relancer une fois les auteurs sans réponse (QG Marketing).
- Après Product Hunt : compte rendu du lancement, avec les vrais chiffres, sans enjoliver.
- Refaire le test « premier sur les IA » (Claude, ChatGPT, Perplexity, Gemini) et le noter dans `docs/audit/`.

## 7. Branches marketing pas fusionnées (état au 7/12)

- PRÊTES, à fusionner par le Chef : `marketing/premier-partout`, `marketing/idees-video`, `marketing/test-acquisition`.
- Outils sans effet sur le site : `marketing/bonne-idee-v2`.
- Anciennes : dernier commit entre le 1/11 et le 13/11, en retard de 60 à 330 commits sur main.
  - Leur contenu utile a été repris par d'autres fusions, ou abandonné. **Non revérifiées une par une.**
  - À supprimer si le Chef est d'accord : `annuaires`, `audit-13-11`, `audit-6-11`, `audit-site`, `audit-us`, `camrip`, `chat-pro`, `en-racine`, `essai-skills-video`, `page-clip`, `pages-aide`, `promo-explainer`, `promo-ice-the-beat`, `promo-lesson`, `promo-machine`, `promo-one-shape`, `promo-trailer`, `promo-unfreeze`, `promo-wyr`, `promo-youtube`, `sans-pub`, `seo`, `strategie-revenus`, `tarifs-formules`, `us-first`.

## 8. Décisions à ne pas remettre en cause

- 29/11 : vidéos en anglais, marché US.
- 25/11 : on ne fait pas porter la promo par l'image des rappeurs ; on passe par des créateurs-conseillers façon 12Thousand (en plus du programme « payés aux vues », décidé ensuite).
- Promesse : « Make your snippet look like a music video ». Jamais « faire percer ».
- Gratuit : vidéos illimitées, sans pub, badge aléatoire de la mascotte ; le badge est gardé si on s'abonne dans les 24 h. Pro : 7,99 $/mois ou 49,99 $/an. Creator Plus : 14,99 $/mois ou 99,99 $/an. Essai de 7 jours.
- Nouveau logo (4/12) : tête de la mascotte, style à plat.
- Pas de photo ni de son d'artistes réels dans nos vidéos.
- Annuaires : aucun paiement (refus du 5/12 pour AlternativeTo).
