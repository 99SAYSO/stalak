# Compte rendu : plan SEO / IA du 15/12 (`marketing/seo-15-12`)

Statut : **PRÊT** (15/12/2026). Demande : `docs/handoff/chef-seo-plan-15-12.md`, partie 4 (branche `chef/seo-plan-15-12`).

Maquette : https://marketing-seo-15-12.stalak-site.pages.dev — rien ne part sur stalak.app avant le « publie » du propriétaire.
Skills utilisés : `seo-audit`, `ai-seo`, `content-strategy`, `competitors`, `directory-submissions`, `schema`. Aucune dépense, rien de posté ni d'envoyé.

## A. Triller (point 1)

- `/triller-alternative` et `/fr/alternative-triller` (générateur `site_drafts/make_triller.py`), mises à jour le 15/12 :
  - nouveau titre : « Triller Alternative & Replacement (2026): Apps Like Triller » ;
  - réponse directe en haut + section « What is the new Triller app? » (il n'y en a pas ; Triller Group → Eight Holdings) ;
  - section « Triller replacement: apps like Triller in 2026 » avec un tableau honnête Stalak / **MshUp** / **CUTZ**, chaque fait lu sur leurs propres pages le 15/12 et cité en bas ;
  - fait nouveau sourcé : Triller n'est plus téléchargeable sur l'App Store depuis août 2026 (Wikipédia) ;
  - FAQ « What is the new Triller app? » en premier ; date visible « Updated December 15, 2026 ».
- Fiches annuaires : `docs/marketing/ANNUAIRES_TRILLER_2026-12.md`, nouvelle partie en tête (fin de l'essai gratuit à corriger dans les textes, concurrents nommables, état au 15/12, ce qui reste au propriétaire).

## B. Lip sync de rap (point 2)

- Nouvelle page anglaise **`/how-to-lip-sync-to-rap-songs`** (`site_drafts/make_aeo.py`, liste `AEO` de `src/footer.py`) : réponse en 2 phrases en haut, 5 questions-réponses (verset rapide, pourquoi ça a l'air faux, filmer plusieurs prises, couper sur le temps, son d'un autre artiste), démo réelle (`/demo/edit.mp4`, prises « neva die »), FAQ (« how to lip sync rap fast », mouth sync tips, nombre de prises), nos vrais chiffres (595 exports au compteur public le 15/12 ; 30 à 40 min par snippet sur CapCut avant Stalak, d'après 99Sayso). Image de partage faite. Liens vers et depuis `/how-to-lip-sync`, `/lip-sync-video-editor`, `/music-video-maker-for-rappers`.
- `/how-to-lip-sync` recentrée sur « n'importe quel son » (titre « How to Lip Sync Perfectly to Any Song (Rap or Singing) ») pour ne pas concurrencer la nouvelle page.
- **Correction de faits** : `/how-to-lip-sync` et `/sync-video-to-music` (EN et FR) parlaient encore des boutons **− / +** sur les prises, **retirés de l'appli le 7/12**. Remplacés par ce que l'appli dit vraiment (« refais cette prise », ⇄, changer de prise, exclure).

## C. Miss the Rage supprimée (point 3)

- Pages, images de partage et entrée `PERCER` retirées ; redirections 301 : `/miss-the-rage-snippet-story` → `/rap-snippet-video`, `/fr/histoire-snippet-miss-the-rage` → `/fr/snippet-rap` (+ variantes `.html`).
- Retirée du plan du site, du pied de page, des liens « à lire aussi » des 3 autres pages « percer » et de `llms.txt`. Vérifié : plus aucune mention dans `public/` hors `_redirects`.

## D. Technique (point 4)

- **Les 8 adresses en 404** (`/files`, `/files/`, `/mois`, `/mo`, `/cover`, `/emoji/`, `/complete`, `/start?return=`) : **301 vers l'accueil** (`/mois` → `/fr/`). Pourquoi en une ligne : ce ne sont pas des pages mais des morceaux de code de l'appli que Google a lus comme des adresses ; une 301 efface l'erreur, alors qu'un blocage dans `robots.txt` la laisserait affichée. `/emoji/*.webp` n'est pas touché.
- `/pricing` et `/fr/tarifs` : titre « Stalak Pricing: Free to Start, Pro from $4.17/mo », description avec le vrai prix, « Start free » et l'offre à 1 $ / 1 € ; la phrase sur l'offre est aussi **écrite sur la page** (« après ton premier export, l'appli t'offre ta première semaine à 1 €, une fois par personne, puis le prix normal de Pro ») pour que le titre ne promette rien que la page ne dit pas. **À relire par Juridique.**
- Visites venues des IA : demande à Comptes `docs/handoff/marketing-comptes-visites-ia.md`. Le serveur sait déjà compter `ai:chatgpt`…, mais l'appli ne l'envoie jamais (chatgpt.com → `site:chatgpt.com`, gemini.google.com → `google`, `utm_source=chatgpt.com` refusé à cause du point, origine perdue en passant par une page statique).

## E. Être cité par les IA (point 5)

- Phrases claires « Stalak is a web app that… », **date de mise à jour visible sous le titre des 20 pages d'aide** (nouveau), sources citées, tableaux comparatifs.
- `llms.txt` : nouvelle page, 595 exports, offre à 1 €.
- Liste des 10 comparatifs / annuaires et des 10 endroits Reddit, avec quoi faire et qui : `docs/marketing/SEO_PLAN_2026-12-15.md`. Je n'ai pas trouvé de fil Reddit précis par la recherche web : RADAR donne les liens exacts.
- Bing Webmaster Tools : pas d'accès, **à vérifier par le propriétaire** (procédure dans le même fichier).

## F. Cutz (point 6) — BROUILLON, à valider avant toute mise en ligne

- `/stalak-vs-cutz` sur la maquette seulement (`site_drafts/make_vs_cutz.py`) : bandeau jaune « DRAFT », `noindex`, hors plan du site, liée de nulle part.
- **Deux points à trancher par le propriétaire :**
  1. **Quel Cutz ?** La demande du Chef parle de « Cutz - Reel Templates & Trends » (woto.app, appli iPhone de modèles de Reels, 2,0/5 sur 42 notes aux US, gratuite). Le concurrent qui se présente comme « alternative à Triller » et qui calque nos fonctions est **CUTZ** (cutz.cr4tes.lol : dans le navigateur, plans selfie sur le rythme, gratuit avec filigrane, PRO 7,50 $/mois) ; c'est lui que j'avais déjà identifié le 2/12 derrière les recherches « cutz ». Le brouillon compare Stalak à **CUTZ** et dit que l'appli woto est autre chose.
  2. **La page comparative « de plus » du 2/12 est déjà prise** par `/best-apps-for-rap-snippet-videos` (Stalak, camrip, CUTZ, CapCut). « Stalak vs CUTZ » serait donc une 3e page comparative : il faut l'accord du propriétaire.
- Si oui : mettre `DRAFT = False`, l'ajouter au plan du site (`COMPARE` de `src/footer.py`), reconstruire. Si non : supprimer `site_drafts/make_vs_cutz.py` et `site_src/stalak-vs-cutz.html` **avant de fusionner**.

## À savoir

- **MshUp** (iPhone + Android, 4,8/5 sur 225 notes, gratuit 3 prises / 45 s, Pro 4,99 $/mois) fait exactement le montage multi-prises de Triller et vise les mêmes rappeurs sur TikTok (#riptriller, « BandLab warriors migrate »). C'est le concurrent le plus sérieux vu aujourd'hui ; il manque dans `/best-apps-for-rap-snippet-videos`.
- Relevé Search Console de référence + ligne vide à remplir le 15/01 : `docs/marketing/SEO_PLAN_2026-12-15.md` §5.

## Contrôles

- `build_site.py` OK (250 fichiers) ; plan du site : nouvelle page présente, Miss the Rage et le brouillon Cutz absents.
- Générateurs : contrôle des réponses de 40 à 60 mots passé (`make_aeo.py`, `make_aide.py`, `make_percer.py`).
- Serveur 174/174 ; `place_pages_ui` 27/27.
- 5 pages ouvertes à 390 px (nouvelle page rap, Triller, brouillon Cutz, Tarifs, `/how-to-lip-sync`) : pas de défilement horizontal de la page, un seul pied de page, aucune erreur JavaScript. Les tableaux défilent dans leur cadre, comme avant.

## Fichiers

`site_drafts/make_triller.py`, `make_aeo.py`, `make_aide.py`, `make_percer.py`, `make_vs_cutz.py` (nouveau), `README.md` ; `src/footer.py` ; `site_src/_redirects`, `llms.txt`, `pricing.html`, `fr/tarifs.html`, pages régénérées, `og/how-to-lip-sync-to-rap-songs.jpg` ; pages et images Miss the Rage supprimées ; `public/` reconstruit ; `docs/marketing/ANNUAIRES_TRILLER_2026-12.md`, `docs/marketing/SEO_PLAN_2026-12-15.md` (nouveau), `docs/handoff/marketing-comptes-visites-ia.md` (nouveau), `docs/STATUS.md`.
