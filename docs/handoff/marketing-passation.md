# Passation : conversation « 5. Marketing & croissance » (29/11/2026)

Pour la nouvelle conversation Marketing. À lire après `STALAK_CONTEXTE.md`, `docs/STATUS.md` et la fiche Obsidian du projet.

## 1. Le rôle

Marketing & croissance de Stalak :
- le site stalak.app : pages statiques, SEO/AEO, `llms.txt`, redirections ;
- les vidéos des réseaux : TikTok @stalak_app, fiches dans Studio Stalak ;
- l'acquisition : partenariats, pubs.

**Règles du projet** :
- Seul le Chef de projet publie. Marketing travaille sur une branche `marketing/<sujet>`, pousse, puis donne au propriétaire le nom de la branche et un résumé pour le Chef.
- Le propriétaire (Clément / 99Sayso) n'est pas développeur : répondre en français simple, en le tutoyant.
- Dire quels skills ont servi.
- Ne jamais mettre de mot de passe ni de clé dans le code ou la conversation.

**Début de session** : lire le coffre Obsidian `~/Documents/obsi/sayso` (`00 START.md`, puis `01 PROJETS/STALAK/Chef de projet.md`). Si le dossier n'est pas relié, le demander soi-même.

**Fin de session** : ajouter une entrée en haut du « Journal des sessions » de cette fiche.

## 2. Façon de travailler

### Site
- Les sources sont dans `site_src/` et `src/*.css`. `public/` est le site publié, à reconstruire avec `python3 build_site.py --domain stalak.app --email contact@stalak.app`.
- Le Chef demande toujours de reconstruire `public/` dans la branche, sinon sa maquette ne s'ouvre pas.
- **Générateurs de pages** (ne pas modifier les HTML à la main, relancer le générateur) :
  - `site_drafts/make_aide.py` : 10 tutos FR/EN, boutons dans `CTA` ;
  - `site_drafts/make_pages.py` : 6 guides ; le français est dans `site_drafts/guides_fr.py` (branche `marketing/seo-aeo-percer`) ;
  - `site_drafts/make_percer.py` : 4 pages « percer », même branche ; il vérifie que chaque réponse fait 40 à 60 mots ;
  - `site_drafts/make_og.py` : images de partage.
- **Pied de page** : `src/footer.py` (listes `GUIDES`, `GUIDES_FR`, `AIDE`, `PERCER`) et `src/footer.css`. Le plan du site et les liens FR/EN sont dans `build_site.py` (`SITEMAP_PAIRS`).
- **Tests** : `python3 tests/ui/pied_de_page_ui.py $PWD/public $PWD/shuffle-lab.html` (1122/1122 le 25/11), lancer `python3 build.py` d'abord. Vérifier aussi que tous les liens internes et le JSON-LD sont valides (petit script Python sur `public/`). Faire des captures avec Playwright pour la maquette.
- **Limite** : `public/index.html` doit rester sous 400 000 octets (test `audit611_ui`). Ne rien ajouter aux 2 pages de l'app.
- **Redirections** : `site_src/_redirects`.

### Vidéos
- **Studio Stalak** : https://claude.ai/artifact/UEFPPVbewDG4ATF9nLwJbx, collections `videos` (fiches) et `da` (« Mes goûts »). Écrire avec l'outil ArtifactData en passant toujours `if_version`.
- **Règle 11** : aucun crédit dépensé avant que le propriétaire ait validé le script. Marketing ne passe jamais lui-même une fiche en `script_ok` ni en `valide`.
- **Skills** : `stalak-videos-reseaux`, `stalak-da` (relire les goûts avant chaque création), `planche-contact`.
- **Fabrication « Bonne idée vs mauvaise idée »** :
  - outils dans `tools/serie/bonne_idee.py`, `tools/serie/episodes/tcrazy_eps.py` et `tools/serie/engine/storyboard.js` (branche `marketing/bonne-idee-v2`) ;
  - voix : Flora Gemini TTS, environ 0,013 $ par voix ;
  - version HD envoyée chez Zernio, adresse dans `videoHDUrl` de la fiche.
- **Données** : Zernio `analytics_get_analytics` (TikTok @stalak_app). Journal dans `docs/marketing/JOURNAL_DATA.md` (branche `marketing/bonne-idee-v2`).

## 3. Ce qui est fait et en ligne

- `marketing/clip-reserve-abonnes` : le mode Clip est réservé aux abonnés, plus de promesse d'essai gratuit ; panneau « Music video mode » retiré des Tarifs.
- `marketing/redirection-opsh` : 301 vers l'accueil pour les adresses inventées par ChatGPT (`/opsh.php`, `/ccc.php`, `/fling.php`, `/asc.php`, `/integrations`, `/images`).
- `marketing/view-transition-retour` : plus d'erreur « ViewTransition » au retour rapide, plus d'animation sur Précédent/Suivant.

## 4. En cours, prêt mais pas fusionné

- **`marketing/seo-aeo-percer`** (PRÊT depuis le 25/11, point SEO/AEO du Chef) :
  - `llms.txt` refait ;
  - accueil : les 21 titres des écrans de l'app ne sont plus des H2 (balise `x-h2`, même style, vérifié au pixel près) et `dateModified` est ajouté ;
  - 4 pages « percer » FR/EN ;
  - les 6 guides traduits en français ;
  - 3 pages Search Console retravaillées (titre, description, réponse en haut) ;
  - plan `docs/marketing/MENTIONS_AILLEURS.md` ;
  - correctif des blocs repliés du pied de page.

  **À revoir avant de fusionner** :
  - main a beaucoup bougé : fusionner main, reconstruire, relancer le test du pied de page ;
  - les nouvelles décisions (vidéos en anglais, marché US uniquement) ne remettent pas en cause les pages FR, mais en parler au Chef ;
  - `llms.txt` dit « Stats (being rolled out) » : à retirer si la liaison TikTok n'est pas ouverte à tous.
- **`marketing/test-acquisition`** (PRÊT) : `docs/handoff/marketing-test-acquisition.md` contient :
  - § 1 : le script de la pub TikTok US de 20 s (accroche « 3 takes. 0 editing. ») ;
  - § 2 : 10 créateurs-conseillers YouTube (comme 12Thousand), avec abonnés, vues moyenne et médiane des 10 dernières vidéos, communautés ;
  - § 3 : le message en anglais avec l'offre de 12Thousand ;
  - § 4 : 10 créateurs TikTok, **dont les vues sont à relever** : TikTok affiche un puzzle anti-robot, c'est au propriétaire de le passer.

  Fiches Studio : `pub-us-01`, `createurs-us-01` et `createurs-tiktok-us-01` (`influenceurs-us-01` est marquée remplacée).
- **`marketing/bonne-idee-v2`** (pas fusionné) : outils vidéo du format « Bonne idée vs mauvaise idée », `JOURNAL_DATA.md`, `FORMAT_BONNE_IDEE_VS_MAUVAISE_IDEE.md`. Code d'outils et docs seulement, rien sur le site.

## 5. En attente d'une réponse du propriétaire

- **Fiche `histoire-son-01`** (format « L'histoire derrière le son », Miss the Rage), script en français :
  - il voulait de vraies photos des artistes et le vrai son. Refusé : droits d'image, droits musicaux, et son compte entreprise ne donne accès qu'à la musique libre de droits ;
  - proposition : beat « rage » libre de droits, nom de l'artiste en gros, écran TikTok dessiné ;
  - pas encore validée. Depuis le 29/11, les vidéos passent en anglais : à réécrire en anglais s'il garde le format.
- **Liste des créateurs**. Il trouvait que les comptes font peu de vues. Mesure faite : personne ne domine le marché, les gros comptes (Curtiss King TV, No Labels Necessary, Damian Keyes) font 12 000 à 22 000 vues par vidéo. **Viral Vision** (92 800 abonnés, 51 000 vues en moyenne, Skool « Viral Blueprint ») sort du lot. Proposition : une liste « gros comptes » avec un petit fixe en plus de la commission. **Pas de réponse.**
- **Plan « mentions ailleurs »** : son accord sur les vidéos YouTube, et ses comptes Reddit et Product Hunt (lancement proposé le 8/12).
- **Page comparative « meilleure appli pour monter un clip de rap »** : elle nommerait des concurrents. Pas faite tant qu'il ne l'a pas autorisée.
- **Les cartes `bonne-idee-04` à `06`** : il les avait déplacées au 26/11. Elles sont en français, donc elles tombent avec la décision du 29/11.

## 6. Décisions à ne pas remettre en cause

- **29/11 : toutes les vidéos en anglais, marché US uniquement.** Plus de vidéos en français.
- **25/11 à 22 h 38 : on ne vise plus les rappeurs pour la promo** (ils gardent leur image d'artiste). On vise des créateurs-conseillers comme 12Thousand, avec l'offre de 12Thousand : 50 % pendant 12 mois, un code avec 14 jours d'essai, Creator Plus gratuit (`docs/handoff/chef-partenariat-12k.md`).
- **Promesse : « Make your snippet look like a music video »** (`docs/marketing/PROMESSE.md`). Ne jamais promettre de faire percer.
- **24/11 : le mode Clip est réservé aux abonnés**, sans essai gratuit. L'essai Pro de 7 jours existe.
- **Aucun concurrent nommé sur le site** (30/10).
- **Vidéos « Bonne idée vs mauvaise idée »** (goûts du 24/11) :
  - jamais de verdict ;
  - la barre du haut prend toute la largeur ;
  - le hook, c'est Liam qui crie un juron sur une galère connue de tous les rappeurs ;
  - durée de 40 à 50 s ;
  - le contenu du jour s'écrit le jour même, après lecture des chiffres de la veille ;
  - les 3 vidéos d'une journée testent 3 choses différentes.
- **Pas de photo ni de son d'artistes réels** dans nos vidéos (droits, compte entreprise TikTok).
- **Ne jamais résoudre un puzzle anti-robot** : le propriétaire le passe lui-même.
- Le navigateur de l'appli est connecté à son compte TikTok : on y lit des pages publiques, rien d'autre (pas de j'aime, pas d'abonnement).
