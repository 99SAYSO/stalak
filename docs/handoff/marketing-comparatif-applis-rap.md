# Compte rendu : marketing/comparatif-applis-rap (2/12/2026)

Statut : PRÊT

Maquette : https://marketing-comparatif-applis.stalak-site.pages.dev/best-apps-for-rap-snippet-videos (et /fr/meilleures-applis-clip-rap-plusieurs-prises). Cloudflare coupe le nom de la branche à 28 caractères : l’adresse est « marketing-comparatif-applis », sans « -rap ».

## Résumé
La **2e page comparative**, permise par le propriétaire le 2/12 (neutre et vraie ; la règle « aucun concurrent cité » reste valable partout ailleurs). Elle répond aux questions du relevé AEO du 2/12 où d'autres outils sont cités et pas nous (« best app for a rap snippet, several takes, cut on the beat » ; « appli pour un playback avec plusieurs prises coupées sur le rythme », où camrip est n° 1 sur ChatGPT).
- `/best-apps-for-rap-snippet-videos` (EN) et `/fr/meilleures-applis-clip-rap-plusieurs-prises` (FR).
- Compare **Stalak, camrip, CUTZ et CapCut** : réponse en 2 phrases en haut, « c'est nous qui faisons Stalak » écrit clairement, tableau (montage multi-prises, comment ajouter les prises, paroles, formats, où ça marche, gratuit, payant), un paragraphe par outil, « laquelle choisir », FAQ, sources datées.
- Chaque fait sur les autres outils vient de leur site, lu le 2/12 (camrip.app, cutz.cr4tes.lol) ; pour CapCut, deux sources datées qui citent sa page de prix (oct. et nov. 2026). Ce que leur site ne dit pas est écrit « pas mentionné sur son site ».
- Données structurées : Article (+ abstract), ItemList, BreadcrumbList, FAQPage. Image de partage. Comme `/triller-alternative`, la page n'est liée de nulle part ailleurs (plan du site et lien FR / EN seulement), et elle n'est pas dans `llms.txt` (décision du 30/10).
- Générateur : `site_drafts/make_compare.py` ; liste `COMPARE` dans `src/footer.py` ; ajout au plan du site dans `build_site.py`.

**CUTZ** : c'est l'appli qui revient dans les recherches « cutz app triller » de Search Console. Créateur de clips gratuit dans le navigateur, présenté comme une alternative à Triller, PRO à 7,50 $/mois. Concurrent direct.

## Tests
- serveur 149/149, pied_de_page 842/842, liens internes OK, JSON-LD valide, 390 et 1280 px sans défilement horizontal ni erreur.

## À voir par le Chef
- Conflit possible avec `marketing/aeo-2-12` et `marketing/seo-aeo-percer` sur `src/footer.py` et `build_site.py` : des ajouts côte à côte (`AEO`, `PERCER`, `COMPARE`), à garder tous.
- Prix des autres outils à revérifier à chaque relevé mensuel (le 1er du mois).

Skills utilisés : `competitors`, `ai-seo`, `copywriting`, `webapp-testing`.
