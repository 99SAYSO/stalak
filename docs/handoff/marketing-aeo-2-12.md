# Compte rendu : marketing/aeo-2-12 (2/12/2026)

Statut : PRÊT

Maquette : https://marketing-aeo-2-12.stalak-site.pages.dev

## Résumé
Les 3 actions Marketing du relevé AEO du 2/12 (`docs/audit/aeo-2026-12-02.md`).

1. **Redirections** (`site_src/_redirects`) : `/feed`, `/feed/`, `//feed`, `//feed/` → `/fr/` en 301 (ChatGPT donne `stalak.app//feed/`, en 404).
2. **Fiches annuaires** (document seulement) : `docs/marketing/ANNUAIRES_TRILLER_2026-12.md`. Textes différents pour AlternativeTo, SaaSHub, Product Hunt et SourceForge/Slashdot, avec la marche à suivre pour apparaître sous « Triller ». Le propriétaire crée les comptes et envoie.
3. **Trois pages « réponses »**, faites par un générateur (`site_drafts/make_aeo.py`, même style que les pages d'aide) :
   - `/how-to-promote-your-rap-song-on-tiktok` (anglais seulement) avec une partie « tools » (compte artiste TikTok, distributeur, Spotify for Artists, Stalak pour la vidéo du snippet) ;
   - `/lip-sync-video-editor-for-rappers` et sa version française `/fr/appli-playback-plusieurs-prises` : « tes vraies prises, pas une IA qui anime une photo ».
   Réponse de 40 à 60 mots sous chaque titre (le générateur le vérifie), FAQ + Article + fil d'Ariane en JSON-LD, nos chiffres (compteur public : 381 vidéos le 2/12 ; 30 avis réels, moyenne 4,7/5 ; nos stats TikTok du 24/11), aucun concurrent cité (TikTok for Artists et Spotify for Artists sont des outils des plateformes). Images de partage dans `site_src/og/`.

## Fichiers touchés
- `site_src/_redirects`, `site_src/llms.txt` (section « Answers »)
- `site_drafts/make_aeo.py` (nouveau), `site_src/how-to-promote-your-rap-song-on-tiktok.html`, `site_src/lip-sync-video-editor-for-rappers.html`, `site_src/fr/appli-playback-plusieurs-prises.html`, 3 images `site_src/og/…jpg`
- `src/footer.py` : liste `AEO` (lien Français / English entre les 2 pages lip sync ; pas de nouvelle colonne dans le pied de page)
- `build_site.py` : les pages `AEO` dans le plan du site (la page anglaise seule va avec les guides)
- `public/` reconstruit ; `docs/STATUS.md`, `docs/marketing/ANNUAIRES_TRILLER_2026-12.md`

Pas de migration SQL. Rien de modifié dans l'app (`src/app.js`, `markup.html`) : `public/index.html` est inchangé (399 660 octets).

## Tests
- serveur : 149/149
- `pied_de_page_ui` : 842/842
- liens internes des 3 pages : 0 cassé ; JSON-LD valide
- 390 px et 1280 px : pas de défilement horizontal ; seule erreur console : `/api/config` en 404 sur le serveur local (pareil sur les autres pages)

## À voir par le Chef
- Conflit possible avec `marketing/seo-aeo-percer` (pas encore fusionnée) sur `src/footer.py`, `build_site.py` et `llms.txt` : deux ajouts côte à côte (`PERCER` et `AEO`), à garder tous les deux.
- `//feed/` : vérifier sur la maquette que Cloudflare applique bien la règle à double barre (contrôlé à la mise en ligne de la maquette, voir plus bas).

## Pour le propriétaire
- Dire « ok » sur la maquette (les 3 pages).
- Annuaires : créer les comptes et envoyer les fiches (voir le document). Refaire d'abord les 5 captures (celles du 1/11 datent d'avant la refonte). SourceForge : ne rien payer.
- Product Hunt : valider ou non la date du 8/12 (plan « mentions ailleurs »).

Skills utilisés : `ai-seo`, `directory-submissions`, `copywriting` (textes), `webapp-testing` (captures et contrôles Playwright).
