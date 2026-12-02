# Compte rendu : marketing/seo-aeo-percer (25/11, remis à jour le 2/12/2026)

Statut : PRÊT

Maquette : https://marketing-seo-aeo-percer.stalak-site.pages.dev

## Résumé (25/11)
Point SEO/AEO du Chef (`docs/audit/seo-aeo-2026-11-25.md`) : `llms.txt` refait ; accueil (21 titres des écrans de l'app en `x-h2`, même style, et `dateModified`) ; 4 pages « percer » FR/EN (`site_drafts/make_percer.py`, réponses de 40 à 60 mots, sources, nos chiffres) ; les 6 guides traduits en français (`site_drafts/guides_fr.py`) ; 3 pages Search Console retravaillées ; plan `docs/marketing/MENTIONS_AILLEURS.md` ; correctif des blocs repliés du pied de page.

## Remise à jour du 2/12
- main fusionné (il contient `marketing/aeo-2-12`, en ligne depuis le 2/12) : **`PERCER` et `AEO` côte à côte** dans `src/footer.py`, `build_site.py` et `llms.txt`.
- `site_drafts/make_og.py` : les images des guides FR gardées, et celles du mode Clip prises de main (réservé aux abonnés depuis le 24/11).
- `llms.txt` : ligne « Stats (being rolled out) » retirée (la liaison TikTok n'est pas ouverte à tous).
- Générateurs relancés (`make_percer`, `make_aeo`, `make_triller`, `make_aide`) : aucune différence avec les pages fusionnées.
- **Correctif 1** (`build_site.py`, bug de la branche depuis le 25/11) : les titres `x-h2` de l'accueil **anglais** restaient en français dans le HTML, car la traduction ne lisait que les balises sans tiret (`<(\w+)`). Elle lit maintenant `<([\w-]+)`.
- **Correctif 2** (`build_site.py`) : l'accueil faisait 401 837 octets (limite 400 Ko, test `audit611_ui`). Les commentaires du CSS de l'app (28 Ko de notes) ne sont plus copiés dans les 2 pages de l'app (les chaînes du CSS sont gardées telles quelles ; `src/*.css` garde ses commentaires). Résultat : 373 353 octets (EN), 375 378 (FR). Rendu comparé au pixel avec main : identique à 390 et 1280 px, accueil et tarifs.

## Tests (2/12)
- serveur 149/149 ; `pied_de_page_ui` 1122/1122 ; `audit611_ui` 93/93 ; `essai_pro_ui` 205/205 ; `build.py` OK.
- Non lancés ici (ils demandent le serveur de test avec comptes) : `refonte_mobile4_ui`, `activation_rapide_ui`.

## À voir par le Chef
- Le correctif 2 touche `build_site.py` pour les 2 pages de l'app (domaine App) : invisible, mais à signaler à App.
- `marketing/comparatif-applis-rap` ajoute une liste `COMPARE` au même endroit : à garder aussi.

Skills utilisés : `ai-seo`, `seo-audit`, `webapp-testing`.
