# Compte rendu : qualité maximale à l'export (`app/qualite-export`)

Statut : EN COURS (sur la maquette, en attente du « ok » du propriétaire)

Demande : `docs/handoff/chef-qualite-export.md` (décision du propriétaire du 11/12 : « quand on exporte, la qualité doit être maximale »). Branche partie de `chef/qualite-export` (`cdcd24f`).

Maquette : https://app-qualite-export.stalak-site.pages.dev

Rien ne part sur stalak.app avant le « ok » du propriétaire sur la maquette.

## Ce qui est fait

1. **Plafond relevé** : 1080×1920, H.264 High en premier, comme avant.
   - Débit selon la durée du passage (`qFull`) : 16 Mbit/s sous 30 s, 12 sous 60 s, 10 au-delà. Avant : 10 pour tous.
   - Son AAC : déjà 384 kbit/s quand l'encodeur l'accepte, sinon 320, puis 256.
   - Mesuré sur ordinateur, passage de 12 s : 17,2 Mbit/s par ffprobe, profil High, 1080×1920.
2. **Plus aucune baisse en silence.**
   - **Mémoire trop courte pour la qualité max** (iPhone surtout, budget 380 Mo) : un écran s'ouvre avant l'export (écran 10 du Sprint, `why: 'mem'`). Titre : « La qualité max est trop lourde pour ton iPhone ».
     - Premier bouton : « Couper à N s (qualité max) ». Le passage s'arrête sur le dernier temps avant N s ; le montage est gardé tel quel jusque-là.
     - Second bouton : « Exporter plus léger (X Mbit/s) », avec le débit écrit.
     - Si même 3 s ne tiennent pas en qualité max, seul « plus léger » est proposé.
     - Si même le plus léger ne tient pas, le refus existant reste (« passage de N s au plus »).
   - **Après un onglet fermé ou un plantage** : l'export suivant prend les réglages sûrs (une prise à la fois, dessin 2D), mais **en qualité max**. Avant : 60 % du débit, sans le dire.
   - **Deuxième essai automatique** (mémoire, plantage) : réglages sûrs, même débit.
   - **Pack** : si la mémoire impose un débit plus bas, c'est dit sous le bouton du pack. Exemple : « Pack fait à X Mbit/s au lieu de 16 pour que ton téléphone tienne. Pour la qualité max : un passage de N s au plus, un pack plus petit, ou un ordinateur. » Après un plantage, le pack n'est plus allégé.
3. **720p avant un long export sur iPhone** (retours v1 du 10/12) : la proposition systématique au-delà de 45 s est retirée. Le choix ne vient plus que quand la qualité max ne tient pas en mémoire (point 2). Le 720p reste proposé après un échec (écran 10, « Exporter en 720p », « plus léger » écrit).
4. **Prises filmées dans l'appli** : 12 Mbit/s en 1080p (10 avant), 8 en dessous (6 avant), son 192 kbit/s (128 avant).
   - La caméra est toujours demandée en 1080p, pas en 4K : la 4K coûte beaucoup en lecture et en mémoire au montage et à l'export, et la vidéo finale est en 1080p.
   - La taille réellement donnée par la caméra est écrite dans le journal et comptée.
5. **Mesures**, en listes fermées, envoyées avec chaque vidéo faite et chaque échec ou plantage (`ev_xo_<appareil>_…`, `ev_xk_…`, `ev_xf_…`) :
   - `q` : débit de la vidéo, `b16` / `b12` / `b10` / `b8` / `b5` / `b3` ;
   - `out` : `o1080` / `o720` ;
   - `low` : pourquoi c'est plus léger — `full`, `mem` (« plus léger » choisi), `lite` (720p choisi) ou `pack` (dit) ;
   - `res` : résolution des prises, déjà mesurée.
   - Nouveaux compteurs : `export_mem_offer` (écran du choix montré) et `take_res` (`ev_take_res_r2160` / `r1080` / `r720` / `rlow` : taille donnée par la caméra des prises filmées dans l'appli).
   - Journal : `qualité : 1080×1920, 16.0 Mbit/s, avc1.640028, son 384 kbit/s`.

## Ce qui ne change pas

Le chemin de secours d'Android (`rt`, 8 Mbit/s) ; l'export 720p quand on le choisit ; la fluidité.

## Fichiers

- `src/app.js` : `qFull`, `qFitSecs`, `qShorten`, `pickVideoConfig`, `exportOne`, `exportPackRun`, `recOptions`, `expX` (`q`, `out`, `low`), `lightGo` (`{ short }` / `'mem'`) ; textes `pack.lighter`.
- `src/sprint.js` : écran 10 en version mémoire (`liMT`, `liM1`–`liM3`, `liMShort`, `liMLight`).
- `functions/_lib/metrics.js` : `EXPORT_X` (`q`, `out`, `low`, aussi dans `CRASH_KEYS`), `export_mem_offer`, `take_res`.
- `tests/ui/qualite_export_ui.py` : nouveau test.
- `tests/ui/exports_rates_ui.py` : après un plantage, qualité max attendue ; nouvelles clés.

## Tests

- qualite_export 12/12 :
  - ordinateur, 12 s : 1080×1920, High, 17,2 Mbit/s mesurés, mesures `b16` / `o1080` / `full` ;
  - iPhone à mémoire courte : écran du choix ; « Couper » (12 → 7 s) donne 17,0 Mbit/s ; « Plus léger (10,2 Mbit/s) » donne 11,0 Mbit/s mesurés, `low mem` ;
  - iPhone, 50 s qui tiennent en mémoire : plus de proposition 720p, 12 Mbit/s ;
  - enregistreur : 12 / 8 Mbit/s, son 192 kbit/s.
- exports_rates 100/100, fin_export, serveur 174/174. Autres : voir STATUS.
- Safari iOS (simulateur) : impossible ici, WebKit n'est pas installé. L'« iPhone » des tests est Chrome avec l'écran et le nom d'un iPhone. À vérifier sur un vrai iPhone.

## Taille des fichiers

À 16 Mbit/s, un snippet de 15 s pèse environ 30 Mo au lieu de 19 Mo, et un pack de 30 environ 0,9 Go. TikTok et Instagram les recompressent de toute façon, mais partent d'une meilleure source.
