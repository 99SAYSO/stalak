# Comment les mouvements ont été relevés sur l'original

- Images de l'original (720 x 1280, 30 par seconde) à extraire dans `/tmp/rh/%04d.png`. Elles ne sont pas dans le dépôt : c'est la vidéo de quelqu'un d'autre.
- Les scripts de `suivi/` travaillent dans `/tmp` et se lisent comme un carnet de mesures, pas comme un outil fini.
- Caméra de l'original : 38 degrés, posée en (0, 0, 27.88), 1 unité = 100 px de large sur 1080 quand z = 0.
- `icD.py` (avec `phD.py`) suit une face plane d'une image à l'autre (position et rotation) en comparant les gris. Écart habituel : moins de 1 niveau sur 255.
- `ligI.py` retrouve la pose d'un objet à partir de quelques bords mesurés, quand ses coins sont cachés. `bords.py` mesure les bords droits.
- `barI.py`, `telI7.py`, `finI.py`, `finI2.py` : calendrier du 21 janvier, ses pages, l'icône et les deux téléphones.
- `finD.py` : calendrier du 22 janvier. `rideauE.py`, `pancE.py`, `planE4.py` : rideau de fer. `telG.py` : téléphone qui se retourne.
- `vols.py`, `main_mur.py`, `eclats.py` (dossier au-dessus) : étiquettes qui volent, main et mur, morceaux de la croix.
- `lig.py` : `deux(images, boîte, échelle)` met l'original au-dessus du nôtre, image par image.
- Résultat : `assets/mouv.json` (une piste par objet : `a` = première image, `v` = x, y, z, rx, ry, rz), `vol.json`, `eclats.json`. Relancer un ancien `fin*.py` peut effacer des corrections faites après.

## Vérifier un mouvement (méthode du 31/12, à utiliser en premier)

Regarder deux images côte à côte ne suffit pas : le logo du plan B et son téléphone semblaient bons et avaient jusqu'à 16 % d'écart. Trois contrôles, du plus rapide au plus précis :

1. `aretes.py images sortie boîte largeur colonnes dossier` : les contours de l'original en rose par-dessus le nôtre en gris. À passer sur tous les plans.
2. `ecc*.py` : recaler notre image sur la leur (`cv2.findTransformECC`, affine) donne l'écart de taille, de rotation et de place, image par image. Un écart constant = même mouvement, objet à redimensionner ; un écart qui varie = mouvement faux.
3. `bord3.py` puis `cotes3.py` à `cotes5.py` : retrouver en 3D la pose d'un téléphone dont on ne voit que le bord (téléphones de côté du plan H).

À garder dans les pistes : les petits à-coups de taille du logo à chaque son qui sort et son balancement régulier (période 8,95 images). Un lissage de la profondeur les efface.

`duo.py images sortie boîte largeur dossier` met l'original au-dessus du nôtre, en couleur, avec une règle en pixels. `barreG.py` relève la barre lumineuse du plan G.

`croixJ2.py` : place de la croix devant le logo. `eventail.py` et `eventail2.py` : les cinq cartes du plan C et leur avance image par image. `sortieC4.py` : le téléphone du plan C qui sort par la gauche.

`sautes.py` et `sautes2.py` : cherchent les objets qui partent une image trop tôt ou trop tard, sur toute la vidéo. `finK.py` et `hautK.py` : taille, place et rotation du logo Stalak à la fin (la piste relevée sert à partir de l'image 593, des clés mesurées avant).
