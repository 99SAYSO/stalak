# Compte rendu : marketing/badges (2/12/2026)

Statut : PRÊT (retours du 2/12, 9 h 10 faits) — **à mettre en ligne en même temps qu'App, Comptes et Juridique** (sinon le site promet des badges qui n'existent pas encore dans l'app)

Maquette : https://marketing-badges.stalak-site.pages.dev/pricing (et /fr/tarifs, et l'écran des formules de l'accueil)

## Résumé (partie Marketing de `docs/handoff/chef-badges-drops.md`)
1. **Tarifs EN/FR** (`site_src/pricing.html`, `site_src/fr/tarifs.html`) :
   - Gratuit : « A random watermark badge on every video » / « Un badge filigrane au hasard sur chaque vidéo », + « 1 export in 3 drops a badge to collect: it shows on that video, go Pro to keep it ».
   - Pro : « Choose your watermark, or none » + « Keep every badge you drop » (4 badges de départ) ; le ruban « No watermark » reste (aucun filigrane par défaut).
   - Creator Plus : « Exclusive badges + artist collabs first », avec « (the first set is on its way) » / « (le premier lot arrive) » : **le lot n'existe pas encore**, on ne le présente pas comme disponible.
   - Tableau : ligne Filigrane revue + ligne « Badges you drop (1 export in 3) ».
   - FAQ : « Is it really free? » et « How do I remove the watermark? » revues, nouvelle question **« What are badge drops? »** (`#badges`) avec **tous les taux** (1 sur 3, puis 65/25/8/2 %, et la chance par badge), et « on n'achète jamais un drop ».
2. **Accueil** (l'écran des formules, `src/markup.html` + `I18N_EN`, bloc `_bloc.marketing.badges`) : Pro « Choisis ton filigrane, ou aucun » + « Garde chaque badge que tu drop » ; Creator Plus « Badges exclusifs + collabs d'artistes en premier (bientôt) » ; Gratuit « Un badge filigrane au hasard sur chaque vidéo » + « 1 export sur 3 fait tomber un badge (sur cette vidéo seulement) ». **App** ajoute ce qu'il veut dans le même écran (point 4 de sa partie) : mes textes sont dans des clés à part.
3. **`llms.txt`** : Gratuit / Pro / Creator Plus revus + une ligne « Collectible badges » avec les taux.
4. **FAQ des guides** : « Is Stalak free? » / « Stalak est gratuit ? » dit maintenant « a random badge of our mascot, with stalak.app » au lieu de « our mascot's face » (45 pages et leurs générateurs ; pages légales non touchées : c'est Juridique).

## Retours du propriétaire (2/12, 9 h 10, `docs/handoff/chef-badges-retours-2-12.md`) — faits
- Maquette des Tarifs **validée**.
- « (le premier lot arrive) » / « (the first set is on its way) » / « (bientôt) » / « (coming soon) » **enlevés** : Creator Plus dit seulement « Exclusive badges + artist collabs first » / « Badges exclusifs + collabs d'artistes en premier » (Tarifs EN/FR, écran des formules, `llms.txt`).
- **24 h** : la question « What are badge drops? » / « C'est quoi, les badges à drop ? » dit qu'en gratuit le badge est gardé si on passe Pro ou Creator Plus dans les 24 h qui suivent le drop (sinon il est perdu). Même précision dans la ligne Gratuit des Tarifs, l'écran des formules (« passe Pro dans les 24 h pour le garder ») et `llms.txt`.

## Fichiers
`site_src/pricing.html`, `site_src/fr/tarifs.html`, `site_src/llms.txt`, `src/markup.html`, `src/app.js` (4 textes EN + 3 clés dans un bloc Marketing), 45 guides de `site_src/` et leurs générateurs (`site_drafts/*.py`, `site_drafts/out/`), `public/` reconstruit.

## Tests
serveur 154/154, pied_de_page 1122/1122, `node --check src/app.js`, `build.py` OK, accueil 373 735 octets (< 400 Ko), Tarifs EN/FR sans défilement horizontal ni erreur à 390 et 1280 px.

## À voir
- Les mots de Juridique (« sans valeur en argent, non échangeables ») vont dans les Conditions ; la FAQ dit seulement « gratuits, seulement par les exports, jamais à acheter ». Si Juridique veut une page « Drop rates », la FAQ `#badges` peut y renvoyer.
- Vidéo « drop rate » pour les réseaux : plus tard, quand c'est en ligne (point 3).

Skills utilisés : `copywriting`, `ai-seo`, `webapp-testing`.
