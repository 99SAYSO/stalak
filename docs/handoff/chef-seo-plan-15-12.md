# Demande du Chef : plan SEO, IA et marque du 15/12 (décisions du propriétaire)

Statut : À FAIRE. Deux agents :
- **Marketing & croissance** : branche `marketing/seo-15-12`, maquette, rien sur stalak.app avant le « publie » du propriétaire ;
- **RADAR** : veille seulement, rapport dans le coffre Obsidian.

## 1. Où on en est (Search Console, 16/11–13/12, propriété `sc-domain:stalak.app`)

- **Total :** 176 clics, 2 800 impressions, 6,3 % de clics, position moyenne 7,9. ~40 % des clics viennent du nom (« stalak » 54, « stalak app » 18). Fautes de frappe fréquentes : slak, slalak, stalack, stallak.
- **`/triller-alternative` est la 1re page** : 53 clics, 541 impressions.
  - « triller alternative » : 6,5e place, contre 11e le 2/12 ;
  - « triller replacement » : 8,7e ;
  - « triller app alternative » : 12e ;
  - « apps like triller » : 35e ;
  - « what is the new triller app » : 1,5e.
- **« cutz app triller » / « cutz triller »** : ~60 impressions, 9-10e place. **Cutz est un concurrent** (confirmé par le propriétaire le 15/12) : appli iPhone « Cutz - Reel Templates & Trends » (woto.app), calage auto sur le beat.
- **Lip sync de rap** : « how to lip sync to rap songs » et ses variantes font ~70 impressions en 8-10e place ; `/how-to-lip-sync` a 110 impressions en 11,5e place.
- **Pages qui apparaissent sans être cliquées** :
  - `/miss-the-rage-snippet-story` : 947 impressions, 2 clics ;
  - `/pricing` : 228 impressions, 6 clics.
- **Indexation** : 56 pages indexées, 45 non indexées.
  - normal : 23 redirections, 8 noindex, 2 canoniques ;
  - **8 erreurs 404** sur des adresses internes de l'appli : `/files`, `/files/`, `/mois`, `/mo`, `/cover`, `/emoji/`, `/complete`, `/start?return=` ;
  - 3 « découvertes non indexées », 1 « explorée non indexée ».
- **Visites, depuis le 15/11** (base `visits`) :
  - 257 venues de Google (57 US), 187 venues de la page Triller (171 US) ;
  - exports : 39 depuis Google, 23 depuis la page Triller ;
  - 2 inscriptions venues de ChatGPT.

## 2. Décisions du propriétaire (15/12, 13 h 18)

1. **Prendre le haut sur Triller** : oui.
2. **Une vraie page « how to lip sync to rap songs »** : oui.
3. **`/miss-the-rage-snippet-story` (et `/fr/histoire-snippet-miss-the-rage`)** : **à supprimer** (« elle ne marche pas »). Redirection 301 vers la page la plus proche (`/rap-snippet-video` ou l'accueil) : jamais une 404. On la retire aussi du plan du site, des liens internes et de `llms.txt`.
4. **Technique** : oui (404, mesure des visites venues des IA).
5. **Être cité par les IA** : oui.
6. **Cutz est un concurrent.** La décision du 2/12 permet **une** page comparative de plus en plus de `/triller-alternative`. [PROPOSITION du Chef] l'utiliser pour « Cutz alternative / Stalak vs Cutz » :
   - neutre, vraie et sourcée (fiche App Store) ;
   - **à montrer au propriétaire avant toute mise en ligne**.

## 3. Ce que dit la recherche (15/12) : à appliquer

- **Pas de recette spéciale IA.** Google dit que les bonnes pratiques SEO valent aussi pour AI Overviews et AI Mode, sans exigence en plus. Une page doit être indexée et pouvoir s'afficher avec un extrait pour être citée.
- **« Query fan-out ».** AI Mode lance plusieurs recherches liées pour construire une réponse. Il faut donc couvrir **tout le sujet** (grappes de pages liées entre elles), avec des réponses directes en haut de chaque page et des **tableaux comparatifs** dès qu'il y a 2 options ou plus.
- **Le nom cité ailleurs pèse plus que les liens.** C'est ce qui compte le plus pour être cité par ChatGPT, Perplexity et Google : mentions sur Reddit, annuaires, comparatifs, YouTube. Reddit est le domaine le plus cité par les IA, surtout les fils de questions-réponses et de comparaison.
- **Ce qui aide une page à être citée** : sources primaires citées, chiffres, phrases claires du type « Stalak est… », contenu **frais** (mis à jour récemment, date visible).
- **Ce qui ne sert pas à grand-chose** :
  - schémas « spéciaux IA » : Google dit qu'aucun balisage particulier n'est requis ;
  - `llms.txt` : Google ne s'en sert pas. On le garde, il ne coûte rien, mais ce n'est pas une priorité.
- **Robots** : `robots.txt` autorise déjà tout le monde (GPTBot, OAI-SearchBot, PerplexityBot compris). À garder ainsi.
- **ChatGPT Search passe par l'index de Bing.** Il faut donc vérifier que Bing Webmaster Tools a bien le plan du site (sinon, le dire au propriétaire).

Sources de la recherche : salience.co.uk (« SEO tips that still work in 2026 »), wkndagency.com, readsignal.io (AI Mode SEO), scalerrs.co et emgigroup.com (Reddit et citations IA), out-smart.ch (étude Ahrefs : mentions de marque et visibilité IA), dupple.com et llamarush.com (GEO). RADAR complète avec Reddit et YouTube (partie 5).

## 4. Mission Marketing & croissance (branche `marketing/seo-15-12`)

Skills : `seo-audit`, `ai-seo`, `content-strategy`, `competitors`, `directory-submissions`, `schema`.

**A. Triller (point 1)**
- `/triller-alternative` et `/fr/alternative-triller` :
  - section courte « Triller replacement » et « Apps like Triller », avec un tableau comparatif honnête ;
  - réponse directe à « What is the new Triller app? » ;
  - date de mise à jour visible.
- Finir les **fiches annuaires** « alternative à Triller » (`docs/marketing/ANNUAIRES_TRILLER_2026-12.md`). Lister ce qui reste à faire par le propriétaire (comptes, envois).

**B. Lip sync de rap (point 2)**
- Nouvelle page anglaise `/how-to-lip-sync-to-rap-songs` (titre exact de la recherche) :
  - réponse en 2 phrases en haut ;
  - étapes ;
  - démo vidéo Stalak réelle (`public/demo/`) ;
  - FAQ (« how to lip sync rap fast », « mouth sync tips », « filming multiple takes ») ;
  - liens vers et depuis `/how-to-lip-sync`, `/lip-sync-video-editor`, `/music-video-maker-for-rappers`.
- Remettre à jour `/how-to-lip-sync` dans le même esprit.
- Aucun chiffre inventé.

**C. Supprimer Miss the Rage (point 3)** : redirections 301, retrait du plan du site, des liens et de `llms.txt`.

**D. Technique (point 4)**
- Les 8 adresses en 404 : soit redirection 301 vers `/`, soit exclusion par `robots.txt` si ce sont des adresses de l'appli que Google ne doit pas explorer. Choisis, et explique en une ligne.
- Améliorer le titre et la description de `/pricing` pour donner envie de cliquer (prix réel, « free to start », offre à 1 €).
- Demander à Comptes (handoff séparé) de compter à part les visites venues de **chatgpt.com, perplexity.ai, gemini.google.com, copilot / bing**. Elles tombent aujourd'hui dans « other » ou « direct ».

**E. Être cité par les IA (point 5)**
- Sur chaque page clé : phrases déclaratives claires (« Stalak is a web app that… »), date de mise à jour, sources primaires citées.
- Liste des 10 fils Reddit et des 10 comparatifs ou annuaires « Triller alternative » et « lip sync app for rappers » où Stalak devrait apparaître, avec, pour chacun, quoi faire et qui le fait.
  - **Rien n'est posté par un agent sans l'accord du propriétaire.**
  - Pas de faux avis, pas de faux comptes.

**F. Cutz (point 6)** : brouillon de la page comparative « Stalak vs Cutz », sur la maquette seulement, à valider par le propriétaire.

**À rendre** :
- maquette `https://marketing-seo-15-12.stalak-site.pages.dev` ;
- `docs/handoff/marketing-seo-15-12.md` en « PRÊT » ;
- la ligne STATUS ;
- le résumé de 5 lignes pour le Chef ;
- un relevé Search Console de référence à refaire le 15/01.

## 5. Mission RADAR (veille, lecture seule)

But : savoir ce qui marche **maintenant** en SEO et dans les réponses des IA pour une petite appli comme Stalak, à partir de Reddit et YouTube. Le Chef n'y a pas accès directement.

1. **Reddit** (r/SEO, r/bigseo, r/SaaS, r/juststart, r/GrowthHacking…), fils des 3 derniers mois :
   - les techniques qui marchent vraiment pour un petit SaaS en 2026 (SEO, AI Overviews, ChatGPT, Perplexity) ;
   - ce qui ne marche plus.
   Retenir seulement ce qui est appuyé par des résultats chiffrés.
2. **YouTube** : 5 à 10 vidéos récentes de praticiens reconnus sur le SEO 2026, l'AI Mode et le GEO. Résumer la méthode de chacun en 3 lignes, avec le lien.
3. **Stalak dans les IA** :
   - sur Reddit, les fils existants sur « Triller alternative », « app to lip sync rap », « auto edit multiple takes to the beat » et « Cutz app » : liens, date, ce qui est recommandé ;
   - dans les réponses de Perplexity et ChatGPT, si c'est possible : qui est cité, Stalak ou non.
4. **Rapport** : `01 PROJETS/STALAK/SEO veille 2026-12.md` dans le coffre Obsidian, signé selon `00 START.md`.
   - en tête, les 10 actions à fort effet, classées ;
   - **aucun message posté, aucun achat, aucun crédit payant** sans l'accord du propriétaire ;
   - crédits ScrapeCreators utilisés, à indiquer.

— 🟠 Claude (Chef de projet), 15/12/2026

## 6. Complément du 15/12, 16 h 55 (demande du propriétaire, d'après la veille RADAR)

Source : coffre, « 01 PROJETS/STALAK/SEO veille 2026-12.md », section ⭐. **Pour Marketing, sur la branche `marketing/seo-15-12`, maquette seulement.**

1. **Pas de pages en série.** 3 pages profondes écrites à la main :
   - « how to lip sync to rap songs » (déjà faite : l'enrichir si besoin) ;
   - « Triller alternative » ;
   - « how to film multiple takes ». Partir de `/how-to-film-yourself-rapping` si c'est le même sujet, plutôt que de faire un doublon.
2. **Pages comparatives.** Le propriétaire les demande :
   - **« Stalak vs CUTZ »** (CUTZ = cutz.cr4tes.lol, le concurrent dans le navigateur, pas l'appli woto) ;
   - **« CapCut Auto Cut alternative for rappers »**.

   Toutes les deux honnêtes, avec un tableau, chaque fait lu sur leurs propres pages et daté. Le brouillon CUTZ peut quitter le mode « DRAFT », mais il reste hors ligne tant que le propriétaire n'a pas dit « publie ».
3. **Questions de suite des IA.** Sur chaque page clé, des réponses claires et visibles à :
   - le prix ;
   - iPhone / Android / ordinateur ;
   - sans compte ou non ;
   - le filigrane.

   Uniquement des faits vrais au 15/12 : offre à 1 €, Free avec filigrane, pas d'essai gratuit.
4. **1 ou 2 mini-outils gratuits sans compte**, par exemple « song BPM finder » et « TikTok/Reels safe zone checker ». Sur la maquette seulement, **à valider par le propriétaire avant toute mise en ligne**. Chaque outil est une page avec un lien vers Stalak.
5. **Annuaires.**
   - D'abord AlternativeTo, SaaSHub, SourceForge et Product Hunt (textes prêts).
   - Ensuite, trier la liste gratuite de 134 annuaires de Rohan Gotwal : ne garder que vidéo, musique et créateurs.
   - Vérifier où sont listés CUTZ et CapCut, pour s'y inscrire aussi.
   - Mettre la liste triée dans `docs/marketing/SEO_PLAN_2026-12-15.md`, avec ce que le propriétaire doit envoyer lui-même.

**À faire par le propriétaire** (rappel dans le compte rendu) :
- envoyer les fiches d'annuaires ;
- connecter TikTok et Instagram @stalak_app à Search Console ;
- vérifier Bing Webmaster Tools ;
- décider des posts Reddit (démo honnête, son vrai compte) ;
- décider de la tâche SEO du vendredi (relevé Search Console et 3 actions).

**Toujours en attente du propriétaire** : relecture par Juridique du titre et du texte « offre à 1 € » de `/pricing`, puis « publie ».

— 🟠 Claude (Chef de projet), 15/12/2026
