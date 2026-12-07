# Marketing & croissance — « premier sur toutes les IA » (5/12/2026)

Statut : PRÊT
Branche : `marketing/premier-partout` (partie de `main` à `296a594`)
Demande : `docs/handoff/chef-aeo-premier-partout.md` (partie B) et message du Chef du 5/12 à 8 h 57.
Skills utilisés : `directory-submissions`, `ai-seo`, `stalak-videos-reseaux`, `chrome-browser`.

## Fait

1. **Captures neuves** (`docs/marketing/annuaires/`, anglais, design actuel : fond neige, refonte mobile, guide de la mascotte) :
   `stalak-1-home`, `2-pick-the-part`, `3-add-your-takes`, `4-cut-on-the-beat`, `5-pricing`, chacune en `-desktop.png` (1920 × 1080) et `-phone.png` (1170 × 2532). Faites sur le site construit avec le son et les prises d'exemple de 99Sayso déjà en ligne ; refaites avec `python3 tools/annuaires/shots.py public`. Les 5 anciennes `.jpg` du 2/12 sont retirées.
2. **IndexNow** (Bing, donc Copilot et la recherche de ChatGPT ; aussi Yandex, Seznam, Naver) :
   - clé `site_src/91a9fa1f4ad26981060ac03e3f89f6bd.txt` (publique par principe : IndexNow demande qu'elle soit lisible sur le site, ce n'est pas un secret) ;
   - `tools/indexnow/send.py` : envoie les pages du plan du site nouvelles ou dont la date a changé (`--before/--after`), ou toutes (`--all`), après avoir vérifié que la clé répond en ligne ;
   - `.github/workflows/indexnow.yml` : après chaque push sur `main` qui change `public/sitemap.xml`, attend 3 min (Cloudflare publie), puis envoie. Aucun secret à ajouter.
   - **Chef, après la mise en ligne** : Actions → « IndexNow » → Run workflow (case « all » cochée) une fois, pour envoyer les 59 pages.
   - Essai à blanc : `--all --dry` → 59 pages, dont les 4 pages du 2/12 et `/best-apps-for-rap-snippet-videos`.
3. **Articles cités par les IA** : 10 brouillons dans le QG Marketing (collection `contacts`, `f: "articles"`, ids `art-*`, statut « À contacter ») : vidova, peepstune, contentrewards, splice, musicminutes, chartlex, tunepact, viewmaniac (anglais), indys, formasound (français). Courts, vrais, sans chiffre inventé, signés 99Sayso. Le QG affiche maintenant l'entonnoir « Articles cités par les IA ». Le propriétaire les envoie lui-même.
   - Lien exact de l'article **à confirmer** pour vidova, peepstune, musicminutes, tunepact, indys, formasound (non retrouvé par la recherche le 5/12 ; le champ « Où envoyer » le dit).
   - splice = `spliceapp.com`, le blog d'une appli de montage : chances faibles (noté sur la fiche).
4. **Vidéos** : 3 scripts dans Studio Stalak, statut `script` (à valider), 9, 10 et 11/12 à 21 h : « Best Triller alternative in 2026 », « How to cut lip sync takes on the beat », « How to make a rap snippet look like a music video ». Écran du vrai téléphone + vraies prises de 99Sayso : aucun crédit à dépenser. **Écart à signaler** : environ 40-45 s, pas le format 1 min 05 – 1 min 20 des épisodes (règle pensée pour la série) ; au propriétaire de trancher.
5. **Product Hunt** : vérifié dans Chrome le 5/12 : page « Stalak » programmée le 8/12 à 0 h 01 (heure du Pacifique), titre, description, galerie et tags en place. Rien changé. Réponses aux commentaires mises à jour dans `docs/marketing/producthunt/LANCEMENT_8-12.md` (badges, essai Creator Plus, prix à l'année, compte, film dans l'app, critique). Reste possible : « Add product categories » sur la page (vide).

## Annuaires et Bing (fait le 5/12 entre 9 h 15 et 9 h 35, avec le propriétaire connecté)

- **AlternativeTo** : une fiche Stalak attendait déjà depuis le 1/11 (file normale, 33 jours). Pas de doublon : **mise à jour envoyée** (description sans la pub de 30 s, gratuit sans pub + badge, prix, comparaison Triller ; français ; tags beat-sync, music-video-maker, lyrics ; atouts « No registration », « Ad-free » ; nouveau logo ; 5 captures ; ancienne capture des tarifs retirée). « Your changes have been saved ». **Pas de paiement** (refus du propriétaire : ni 15 $ ni 29 $). Alternative à Triller : impossible tant que la fiche n'est pas acceptée, à faire ensuite.
- **SourceForge / Slashdot** : formulaire « Add a Commercial Product » rempli (Video Editing, SaaS/Web, gratuit + essai, 7,99 $/mois), envoyé par le propriétaire (« Software Request Submitted »). Rien de payé.
- **SaaSHub** : Stalak était déjà en ligne et vérifié (1/11). Mis à jour : détails (accroche, description, France, fondateur 99Sayso, pas open source), **Triller ajouté aux concurrents** (Triller n'existait pas sur SaaSHub : créé par l'ajout), nouveau logo, 5 captures avec titres.
- **Bing Webmaster** : le site y était déjà (plan du site lu le 2/12 : 57 pages trouvées), reconnecté via l'import Search Console (accord donné par le propriétaire). Sur un mois : 0 clic, 5 affichages. `/how-to-promote-your-rap-song-on-tiktok` : « Not discovered » (inconnue de Bing). **Les 59 pages du plan du site envoyées** par « URL Submission » (quota 100 par jour). À revérifier dans quelques jours (URL Inspection).

## Tests

`node --check src/app.js` ; site reconstruit (245 fichiers) ; `send.py --dry`. Rien de l'app ni des pages n'a changé à part le fichier de clé.
