# Mission Marketing : 3 actions SEO rapides (20/12/2026)

**De :** Chef de projet. **Pour :** agent Marketing. **Accord du propriétaire :** « oui fais ça », le 20/12 à 9 h 45.
**Origine :** audit SEO de ChatGPT du 20/12, relu par le Chef. Le résumé est dans la fiche Obsidian du Chef, à la date du 20/12.
**Branche à créer :** `marketing/seo-rapide-20-12`, à partir de `main`. Ne rien publier : le Chef met en ligne après le « publie » du propriétaire.
**Skills à utiliser :** `seo-audit`, `cro`, `webapp-testing`.

## Chiffres de départ (Search Console, 21/11 → 18/12)

- Total : 218 clics, 3 780 impressions.
- `/triller-alternative` : 82 clics, 831 impressions, soit 38 % des clics.
- 89 % des clics viennent du téléphone.
- Compteur Stalak sur 28 jours : 236 visites venues de Google, 34 vidéos exportées, 4 paiements.

## Action 1 — `/triller-alternative` : le bouton dans le premier écran sur iPhone

**Constat.** À 390 px de large, le premier bouton « Make my video, free » est à **926 px** du haut, et la démo vidéo à 991 px. Sur iPhone, personne ne voit le bouton sans faire défiler.

**À faire** (dans `site_drafts/make_triller.py`, pages EN et FR `/fr/alternative-triller`), dans cet ordre en haut de page :
1. le titre ;
2. la réponse courte en 1 ou 2 phrases (on garde le texte actuel) ;
3. le bouton « Make my video, free » ;
4. une ligne « No download · No account · Works on iPhone », seulement si c'est vrai dans l'app aujourd'hui (le vérifier) ;
5. la démo vidéo ;
6. ensuite seulement « What happened to Triller? », les sources, la FAQ et les comparatifs, sans rien retirer.

**Liens à ajouter dans le texte :** vers `/stalak-vs-cutz`, `/capcut-auto-cut-alternative-for-rappers` et `/song-bpm-finder`.

**Faits à mettre à jour, seulement après vérification sur leurs sites officiels** (date et source en bas de la page) :
- MshUp annoncerait des paroles synchronisées mot par mot ;
- CUTZ aurait une application iPhone.

**Ne pas toucher :** la balise `title` (publiée récemment), les données structurées, la FAQ.

**Critère de réussite :** à 390 × 664 px, le bouton est entièrement visible sans faire défiler, en anglais comme en français. Fournir une capture avant / après.

## Action 2 — Une étiquette `ref` par page

**Constat.** Plusieurs pages envoient le même `?ref=seo` :
- `site_drafts/make_aide.py` ;
- `site_drafts/make_pages.py`, c'est-à-dire les guides comme `music-video-maker-for-rappers`, `lip-sync-video-editor`, etc. ;
- `rap-snippet-video`, `how-to-film-yourself-rapping`, `how-to-lip-sync`.

Résultat : on ne sait pas quelle page apporte les exports et les paiements.

**À faire :**
- Chaque page envoie sa propre étiquette, de la forme `seo-<nom court de la page>` (exemples : `seo-mvmaker`, `seo-lipsync-editor`, `seo-snippet`, `seo-film-rapping`, `seo-lipsync`). Les pages FR prennent le suffixe `-fr`.
- Les étiquettes déjà uniques restent telles quelles : `seo-triller`, `seo-vs-cutz`, `seo-vs-capcut`, `seo-compare`, `seo-percer`, `tool-bpm`, `tool-safezone`.
- Vérifier que le serveur accepte ces nouvelles valeurs dans les compteurs `fs:*:ref:*` et `vs:ref:*`. Les valeurs sont peut-être filtrées par une liste : chercher `seo-triller` dans `functions/`. S'il faut toucher au serveur ou au tableau de bord, **ne pas le faire** : l'écrire dans le compte rendu, le Chef le passera à Comptes.
- Écrire la liste complète (page → étiquette) dans `docs/stats/compteurs.md`.

**Critère de réussite :** aucune page n'envoie plus `?ref=seo` tout court (vérifier par `grep` sur le site construit) ; les tests passent.

## Action 3 — Retirer proprement la page Miss the Rage

**Constat.** `/miss-the-rage-snippet-story` (1 301 impressions et 2 clics en 28 jours) est redirigée en 301 vers `/rap-snippet-video`, une page qui ne répond pas à la question « qui a fait Miss the Rage en premier ». Google peut traiter cette redirection comme une page cassée (« soft 404 »). C'est le propriétaire qui avait validé cette redirection le 19/12 : on la change avec son accord du 20/12.

**À faire :**
- Retirer les 4 lignes de `site_src/_redirects` : `/miss-the-rage-snippet-story` (avec et sans `.html`) et `/fr/histoire-snippet-miss-the-rage` (avec et sans `.html`).
- Ces adresses doivent répondre **404**. Cloudflare Pages ne sait pas renvoyer un 410 depuis `_redirects`, donc un 404 propre suffit.
- Vérifier qu'aucun fichier de ces pages n'est encore construit.
- Vérifier qu'elles ne sont ni dans le plan du site, ni dans `llms.txt`, ni dans aucun lien interne. Les sources sur Miss the Rage dans `make_percer.py` peuvent rester si elles servent une autre page.

**Critère de réussite :** les 4 adresses donnent 404 sur la maquette, et le `grep` ne trouve plus aucun lien vers elles.

## Petit contrôle en plus (lecture seule)

Vérifier que Cloudflare ne bloque pas les robots de recherche des IA : `OAI-SearchBot`, `PerplexityBot`, `Googlebot`. Pour ça, relire `robots.txt` et les réglages de protection contre les robots. Ne rien changer, juste le noter dans le compte rendu.

## À rendre

- Le nom de la branche, l'adresse de la maquette (`https://marketing-seo-rapide-20-12.stalak-site.pages.dev`) et un résumé en 5 lignes.
- Les captures avant / après de `/triller-alternative` à 390 px, en anglais et en français.
- Le résultat des tests (`node tests/backend/run.mjs` et les tests du pied de page).

## Pas dans cette mission

Les nouvelles pages proposées par ChatGPT (MshUp, « automatic music video editor », « 10 TikToks d'un son ») et l'étude de cas : le propriétaire n'a rien décidé. Les maquettes de pages refaites par ChatGPT arriveront à part.

---

## Ajout du 20/12 à 10 h 10 — Refonte de 4 pages de contenu d'après les maquettes de ChatGPT

**Accord du propriétaire (10 h 07) :** « mets en ligne que les pages SEO, pas ce qui touche à Stalak direct ». Donc :
- **dans la mission :** `/triller-alternative`, `/music-video-maker-for-rappers`, `/how-to-lip-sync-to-rap-songs` et `/fr/comment-faire-un-playback` ;
- **hors mission, à ne pas toucher :** l'accueil `/` et `/pricing`.

Le propriétaire a demandé la mise en ligne. Le Chef publiera après avoir relu la maquette de test.

**Les modèles** sont dans `docs/handoff/maquettes-chatgpt-20-12/` : 4 fichiers HTML, plus le texte extrait de chaque page dans un fichier `-texte.txt`.

### La règle importante : on ajoute, on ne remplace pas

Les maquettes de ChatGPT font environ 400 mots. Les pages en ligne en font de 850 à 2 100, et ce sont elles qui sont classées dans Google. `/triller-alternative`, par exemple, est en position 1 à 4 sur « what happened to Triller ». Remplacer les pages entières ferait perdre ces positions.

**On reprend de ChatGPT :**
1. **Le haut de page :** H1, phrase d'accroche, bouton, petite ligne sous le bouton, puis la démo, **dans le premier écran sur iPhone** (390 × 664 px). Pour `/triller-alternative`, cela remplace l'action 1 ci-dessus.
2. **Ses nouvelles sections pratiques, ajoutées aux sections actuelles** :
   - music-video-maker : « Steal this shot list », « Pick the frame before you shoot » ;
   - lip sync rap : le test « back », « How do I keep up with a fast verse? », « Why does my lip sync look off? » ;
   - playback FR : le test du B, « Comment se filmer seul ? » ;
   - Triller : « What does Stalak replace? », avec la phrase honnête sur le fil d'actualité et les comptes Triller qu'on ne récupère pas, et « How do I get that Triller look? ».
3. **Les nouvelles questions de sa FAQ,** ajoutées à la FAQ actuelle et aux données structurées. Ne pas faire de doublons.
4. **Ses liens « Keep going »** vers des pages qui existent. Les étiquettes `ref` suivent l'action 2 ci-dessus.

**On garde tel quel :** les balises `title` de `/triller-alternative` et `/how-to-lip-sync-to-rap-songs` (publiées récemment), les sources, les données structurées, la FAQ actuelle et le comparatif de la page Triller. Pour les deux autres pages, on peut prendre son `title` s'il fait 60 caractères au plus et garde le mot-clé principal.

### À vérifier avant d'écrire, et à retirer si ce n'est pas vrai aujourd'hui dans l'app

- « No sign-up » / « Sans compte » ;
- « Open Stalak in Safari… film in the browser or add videos from your camera roll » ;
- le bouton **Remix** (il faut qu'il existe sous ce nom) ;
- « Import an MP3, WAV, M4A or the audio from a video » ;
- « 16:9 music video mode is part of Pro » ;
- les prix (« $7.99 a month or $49.99 a year ») : comparer avec la page Tarifs ;
- « Triller Group told shareholders it shut down the original app » : la source doit déjà être sur la page, sinon on retire la phrase ;
- les légendes de démo « 99Sayso · 3 takes · 1 cut per bar » : vraies pour la vidéo `site_src/demo/edit.mp4` ?

On ne reprend pas : le bandeau « Preview only » des maquettes, ni les boutons qui ne mènent nulle part.

### À rendre en plus

Des captures à 390 px du premier écran et de la page entière, pour les 4 pages, avec le nombre de mots avant et après (il doit être au moins égal).

---

## Partie 3 (20/12, 10 h 35) — Reprendre le LOOK des maquettes ChatGPT sur les 4 pages

**Décision du propriétaire (10 h 33) :** « je voulais le même affichage » que les maquettes de ChatGPT. Il a choisi :
- **seulement les 4 pages refaites :** `/triller-alternative` (et `/fr/alternative-triller`), `/music-video-maker-for-rappers`, `/how-to-lip-sync-to-rap-songs`, `/fr/comment-faire-un-playback`. Les autres guides gardent leur style actuel ;
- **le jaune de ChatGPT est adopté** pour ces pages (boutons et mots mis en avant), même s'il ne fait pas partie des couleurs de base de Stalak.

**Le modèle visuel :** les maquettes `docs/handoff/maquettes-chatgpt-20-12/01-triller.html`, `04-rap-maker.html`, `05-lip-sync.html` et `06-playback-fr.html`, et l'aperçu `Stalak-apercu.png`. Reprendre leur CSS : couleurs, polices, tailles, ombres, contours.

**À reproduire :**
1. **Haut de page bleu plein** sur toute la largeur. Le logo « Stalak » blanc est en haut à gauche, et une pastille blanche « Pricing → » (FR : « Tarifs → ») en haut à droite. Elle remplace le lien « ← Back to Stalak » actuel. Le logo mène à l'accueil.
2. Une **petite ligne en majuscules** au-dessus du titre, encadrée par des étoiles jaunes (« ✦ MULTI-TAKE VIDEO EDITOR ✦ »).
3. Le **titre H1 centré** en Lilita One blanc avec contour, la fin du titre en **jaune** (« for **rap videos** »). Le texte du H1 ne change pas.
4. Le **bouton jaune** à contour noir et ombre dure, avec une flèche « → », et la petite ligne en dessous.
5. **La démo en 3 vidéos en éventail**, avec une étoile jaune, le bouton blanc « ▶ Play the edit » par-dessus et la légende « 99Sayso · 3 takes · 1 cut per bar ». Utiliser les vraies images ou vidéos de la démo actuelle, en léger : pas de vidéo intégrée en base64 comme dans les maquettes. Le bouton « Play » lance la vraie démo.
6. **Ensuite, des cartes blanches** à contour noir sur le fond bleu, une carte par section, avec la petite ligne de catégorie en bleu (« FROM THE STALAK TEAM », « ON SET », « PRACTICE DRILL »…). **Tout le contenu actuel est gardé**, y compris les sources, la FAQ et le comparatif : on change la présentation, pas le texte.

**À ne pas changer :** les balises `title`, la meta description, les données structurées, les liens, les étiquettes `ref` et le pied de page commun. Rien sur l'accueil, Tarifs, les autres guides ou l'appli.

**Contrôles :**
- 390 × 844 et 1280 px, sans défilement horizontal. Le bouton jaune doit être dans le premier écran (moins de 664 px).
- Le poids de chaque page doit rester raisonnable (moins de 400 Ko hors vidéo).
- Les tests doivent passer.
- Fournir des captures côte à côte : maquette ChatGPT / ta version.

**Publication :** le propriétaire a déjà donné son accord pour ces 4 pages. Le Chef les met en ligne après avoir vérifié la maquette de test.
