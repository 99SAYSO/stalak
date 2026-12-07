Statut : PRÊT
Branche : app/fondu-duree (partie de main `44d0eabc`, 5/12 vers 0 h 40, puis **main `876b22b0` fusionnée** : exports-ab et
guide-tous déjà dedans, conflits réglés). Pas de migration, rien à changer côté serveur.
Demande : message du Chef de projet du 4/12 à 23 h 50 (2 points).

## 1. Accueil connecté sur téléphone : un fondu au-dessus de la barre du bas
- Ce qui défile sous la barre fond dans le ciel (couleur du bas du dégradé, léger flou de 3 px) sur 34 px, au lieu d'être
  coupé net. Le fondu ne capte aucun toucher.
- Le bas de la page a assez de place pour que la dernière carte s'arrête au-dessus du fondu : en bas de page, « Continue » est
  entier et se touche (contrôlé au point près, iPhone 12 et iPhone SE, FR et EN).
- (5/12 1 h, remarque du propriétaire) le fondu passait sur le rond bleu « + » de la barre : il est maintenant dessiné
  sous les boutons de la barre (z-index -1 dans la barre), le « + » reste net. Capture avant / après envoyée ; contrôlé au pixel.
- Seulement : téléphone, connecté, accueil (pas dans l'éditeur, les pages de réglages, le plein écran ni la présentation).
- Capture avant / après sur iPhone 12 envoyée au propriétaire avant ce PRÊT.
- Fichier : `src/mobile.css` (2 règles après `html.mpage > body > .help-cube`).

## 2. Export lent sur téléphone : vraie régression, corrigée
- **(a) Cases de durée sur les exports réussis** : `export_ok` porte maintenant les mêmes cases que les échecs (`fmt, kind, path,
  dur, took, mem, res, takes`, sans `st`). Le serveur les range déjà (`bumpCrossed` → `ev_xo_<appareil>_took_*`, `_dur_*`,
  `_takes_*` ; `functions/_lib/metrics.js`, liste `CRASH_KEYS`). Rien à faire côté Comptes, sauf afficher `took` par `dur` et
  `takes` dans « Exports et qualité » s'ils le veulent.
- **(b) Mesures sur iPhone simulé** (Chromium, profil iPhone 12, son de 75 s, prises de 40 s) :
  - main et `app/exports-ab` : identiques (19,3 / 19,6 s et 48,1 / 47,6 s) → exports-ab n'y est pour rien ;
  - avant le guide v2 (bc95e1b0), le passage par défaut était le son entier (plus de 45 s) : sur téléphone, cela passait
    par le **rendu en entier** (un décodeur, un encodeur) ;
  - depuis le guide v2, le passage par défaut fait 15 s : cela passe par le **rendu par prise** (un flux par prise, plusieurs
    encodeurs en parallèle), 4 à 5 fois plus lent sur téléphone, et c'est là qu'ont eu lieu tous les échecs iPhone du 4/12
    (4 prises ou plus, chemin `wc`).
- **(c) Correctif** (`src/app.js`, `renderVideos`) : sur téléphone (`PHONE_DEV`), **une vidéo seule** prend toujours le rendu en
  entier (message de diagnostic « rendu par prise évité »). Le dessin WebGL reste. Un pack (plusieurs vidéos des mêmes prises)
  et l'ordinateur gardent le rendu par prise.

| Prises / passage | Avant (main) | Après (branche) |
|---|---|---|
| 3 prises, 15 s, 720p | 20,2 s | 5,1 s |
| 3 prises, 30 s, 720p | 42,0 s | 8,8 s |
| 5 prises, 30 s, 1080p | 46,0 s | 9,1 s |

## Tests
- Nouveau `tests/ui/fondu_duree_ui.py` : 30/30 (fondu, rond « + » net au pixel, iPhone 12 / SE en FR et EN, absent hors connexion et sur ordinateur ;
  export réel sur iPhone simulé : rendu en entier, `export_ok` avec ses cases ; ordinateur : rendu par prise gardé).
- Après fusion de main : `exports_rates_ui` 100/100 (vérifie aussi les cases d'`export_ok`), `exports_ab_ui` 29/29, `guide_tous_ui` 101/101, `refonte_mobile_ui` 102/102, `parcours_guide_ui` 71/71,
  `place_pages_ui` 27/27. (`refonte_mobile4_ui` demande un serveur avec `/__test/login` : il échoue pareil sur main avec un
  simple dossier.)
- Pages : `index.html` 348,8 Ko, `fr/index.html` 350,8 Ko (< 400 Ko).

## À savoir pour l'intégration
- `app/exports-ab` et `app/guide-tous` sont déjà dans cette branche (main `876b22b0` fusionnée, conflits seulement dans
  `STATUS.md` et les pages construites). Avec ce correctif, une vidéo seule sur iPhone n'entre plus dans le rendu par prise :
  la règle d'exports-ab (2 flux à la fois sur iPhone avec 4 prises ou plus) ne joue plus que pour les packs. Le test
  `exports_ab_ui` est mis à jour en ce sens (29/29) : sur iPhone, au plus 2 encodeurs ouverts (la vidéo + la copie légère
  d'une prise faite en arrière-plan).
- À suivre dans le tableau v2 après mise en ligne : `ev_xo_ios_took_*` (on attend surtout `t10` et `t30`).
