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

## Pas fait (le propriétaire doit se connecter d'abord)

Vérifié dans Chrome le 5/12 : **pas connecté** à AlternativeTo ni à Bing Webmaster (SaaSHub et SourceForge non plus a priori).
- **AlternativeTo** (en premier), **SaaSHub**, **SourceForge/Slashdot** : une fois connecté, je remplis chaque fiche (textes de `ANNUAIRES_TRILLER_2026-12.md`, logo, nouvelles captures), je montre le récapitulatif et j'attends « envoie ». Sur AlternativeTo, j'ajoute Stalak comme alternative à Triller.
- **Bing Webmaster** : vérifier l'indexation des pages du 2/12. Se connecter avec le compte Google du site, puis « Importer depuis Google Search Console » (le plus simple).

## Tests

`node --check src/app.js` ; site reconstruit (245 fichiers) ; `send.py --dry`. Rien de l'app ni des pages n'a changé à part le fichier de clé.
