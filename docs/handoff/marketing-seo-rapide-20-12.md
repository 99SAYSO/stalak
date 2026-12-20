# Compte rendu : 3 actions SEO rapides (`marketing/seo-rapide-20-12`)

Statut : **PRÊT** (20/12/2026). Demande : `docs/handoff/chef-mission-seo-20-12.md` (branche `chef/mission-seo-20-12`).
Maquette : https://marketing-seo-rapide-20-12.stalak-site.pages.dev — rien n'est en ligne avant le « publie » du propriétaire.
Skills : `seo-audit`, `cro`, `webapp-testing`.

## Action 1 — `/triller-alternative` : le bouton dans le premier écran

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
