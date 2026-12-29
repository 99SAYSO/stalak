# Passation : le reel « BandLab's free studio is shutting down » (branche `claude/project-thread-wnegzh`)

Rien ne touche l'app : seulement `promo/questions-rap/`, `tools/mascotte3d/` et ce fichier. Rien à publier : le propriétaire poste le reel lui-même. La branche part de `claude/project-thread-0e4074` (les autres reels BandLab).

- Script validé le 29/12/2026 à 10 h 55 (`scripts_ferme.py`), images clés validées à 11 h 22. Fiche Studio : `rap-16-bandlab-shutting-down`.
- Film : `film-ferme.js`, `temps-ferme.json`, `tools/mascotte3d/objets-fermeture.js`. Son : `son-ferme.py`, musique « Emotions ». 1 226 images, 40,9 s.
- Voix : une seule prise, `voix-brute-D.mp3` et ses mots `voix-brute-D-mots.json`, dans `/mnt/project-files/bandlab/video-bandlab-ferme/`. Ne pas la refaire.
- `pose_voix.py` (nouveau) : pose une voix d'une seule prise sur un reel pas encore monté (volume des phrases, fin sur un temps, minutages). Remplace `recale.py` quand il n'y a pas d'ancien montage.

## Refaire (depuis `promo/questions-rap`)
1. `python3 -I voix.py voix-brute-D.mp3 reglee.mp3 --mots voix-brute-D-mots.json --debit 3.7 --blanc 60`
2. `python3 -I pose_voix.py ferme rap-16-bandlab-shutting-down reglee.mp3 voix-entiere-D.mp3 12:start. 1.0 14:2`
3. `python3 son-ferme.py voix-entiere-D.mp3 <emotions-che-type-beat.mp3> /tmp/son-ferme`, AVANT les images : il écrit le rythme et l'instant du clap.
4. `bash verifs/rendre.sh ferme /tmp/film-ferme 1226` (environ 13 min), relecture, puis `export.sh`.

## Règles à garder
Dire « BandLab's free studio », jamais « BandLab is closing ». Le logo de BandLab est toujours gelé ou fissuré (demande du propriétaire, 29/12). « One star » = Halsey, sans la nommer. La mention « 30 at once: Creator Plus plan » reste à l'écran. À poster avant le 21/01/2027.

## Version 2 (29/12, vers 12 h 10) : la place de chaque élément
Demande du propriétaire : ses mesures de placement (mémoire `/spacing-reels.md`). Titres de Y 225 à 412, yeux à 655, sous-titres à 1050, objets de 1158 à 1480, compteur « OUT » à 1535. Voix et son inchangés.
Réutilisable par les autres films, sans rien changer à leurs réglages : `sousTitres(…, { Y, X, large })`, `se.montage({ place: true })`, `se.appel(…, { place: true })` ; dans `film-ferme.js`, `phrase()` et `yeux()`. Contrôle : `verifs/gabarit.sh`.
Fichiers : `/mnt/project-files/bandlab/video-bandlab-ferme-v2/`. La version 1 n'est plus à poster.

## Version 3 (29/12, vers 12 h 20) : quelques effets dans l'exemple Stalak
Précision du propriétaire (12 h 12) : des coupes normales, puis des effets, sans en mettre partout. `departs: [222, 169, 196, 404]` : voiture, dehors avec clignotement (180-195) qui finit sur le temps, voiture, dehors avec replay (425-435). Fichiers : `video-bandlab-ferme-v3/`. Les versions 1 et 2 ne sont plus à poster.
