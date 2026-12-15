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

---

# Complément du 15/12, 16 h 55 (partie 6 de la demande du Chef) — PRÊT, maquette seulement

Même branche, même maquette. Rien n'est en ligne sans le « publie » du propriétaire.

1. **3 pages profondes écrites à la main** (pas de pages en série) :
   - `/how-to-lip-sync-to-rap-songs` (faite plus tôt ; reçoit maintenant les réponses rapides) ;
   - `/triller-alternative` (EN/FR, faite plus tôt ; idem) ;
   - **`/how-to-film-yourself-rapping`** (et `/fr/se-filmer-en-train-de-rapper`) : même sujet que « how to film multiple takes », donc enrichie plutôt que doublée. Nouveau titre « How to Film Yourself Rapping: Multiple Takes, Alone », 3 nouvelles sections (filmer plusieurs prises du même son ; combien de prises et quoi changer ; les erreurs qui gâchent un montage), 1 question de FAQ, date du 15/12.
2. **Pages comparatives** (`site_drafts/make_vs.py`, liste `VS` de `src/footer.py`, dans le plan du site, liées de nulle part ailleurs) :
   - **`/stalak-vs-cutz`** : sort du mode brouillon (plus de bandeau ni de `noindex`). CUTZ = cutz.cr4tes.lol ; la page dit que l'appli woto « Cutz - Reel Templates » est autre chose.
   - **`/capcut-auto-cut-alternative-for-rappers`** : nouvelle. Faits lus sur l'aide de CapCut (page du 3/2/2026, lue le 15/12) : Auto Cut sur mobile et ordinateur, « not supported on CapCut Web », modes beat / pauses de voix / texte, son de la bibliothèque ou de l'appareil. Ce que CapCut ne dit pas (garder chaque prise calée sur le son, compte, prix d'Auto Cut) est écrit « non indiqué » ; aucun prix de CapCut Pro inventé.
3. **Réponses rapides (prix, iPhone / Android / ordinateur, compte, filigrane)** sur chaque page clé : le bloc commun « What's free, what's Pro » des 20 pages d'aide et des pages « réponses » devient « Price, devices, account, watermark: quick answers » ; ajouté aussi à la page Triller, aux 2 comparatifs et aux 2 outils. Faits au 15/12 : gratuit avec filigrane, sans compte ; pas d'essai gratuit ; 1re semaine de Pro à 1 $ / 1 € proposée une fois dans l'appli ; Pro 7,99 $/mois ou 49,99 $/an ; Creator Plus 14,99 $/mois ou 99,99 $/an.
4. **2 mini-outils gratuits sans compte, À VALIDER** (`site_drafts/make_tools.py`, bandeau jaune, `noindex`, hors plan du site) :
   - **`/song-bpm-finder`** : on dépose un son, le tempo est calculé dans le navigateur (rien n'est envoyé), avec la moitié et le double, et un bouton « taper sur le temps ». Testé : 92, 128 et 140 BPM justes ; 75 BPM donné à 150 (le double, affiché aussi) ; clip de démo de Stalak : 154 contre 152 avec librosa ; l'extrait « neva die » de 12 s : 154, librosa dit 103-108 → **à vérifier par le propriétaire, qui connaît le tempo de son son.**
   - **`/tiktok-safe-zone-checker`** : on dépose une vidéo ou une image, on voit en rouge ce que TikTok / Reels / Shorts recouvrent et le cadre sûr en jaune. Zones **approximatives** (celles du skill `planche-contact`), la page le dit.
   - Si oui : `TOOLS_DRAFT = False`, ajouter les 2 pages au plan du site. Si non : supprimer `make_tools.py` et les 2 pages avant la fusion.
5. **Annuaires** : liste triée et ce que le propriétaire doit envoyer dans `docs/marketing/SEO_PLAN_2026-12-15.md` §6. La « liste de 134 » trouvée est celle de DodoLaunch (141 annuaires, 134 gratuits) ; elle n'a **aucune catégorie vidéo / musique / créateurs** : 20 annuaires gardés (généraux, SaaS, lancement, gratuits). CapCut est sur AlternativeTo (vérifié) ; **CUTZ n'est sur aucun des annuaires vérifiés.**

Nouveau concurrent repéré par RADAR, à surveiller : **Hot Take** (iPhone, bêta TestFlight, filme plusieurs prises sur une chanson et coupe sur le beat ; r/ContentCreators, 13/10). Pas mis dans les tableaux : pas de page officielle à citer.

Contrôles : générateurs OK (contrôle des réponses de 40 à 60 mots passé) ; `build_site.py` OK (253 fichiers) ; plan du site : 2 comparatifs présents, 2 outils absents ; 6 pages à 390 px : pas de défilement horizontal, un pied de page, aucune erreur JavaScript.

**À faire par le propriétaire** : envoyer les fiches d'annuaires ; connecter TikTok et Instagram @stalak_app à Search Console ; vérifier Bing Webmaster Tools ; décider des posts Reddit (démo honnête, son vrai compte) ; décider de la tâche SEO du vendredi ; valider ou refuser les 2 outils ; faire relire par Juridique le titre et le texte « offre à 1 € » de Tarifs ; puis « publie ».
