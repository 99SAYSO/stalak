Statut : EN COURS (version de test en ligne, attend l'essai puis l'accord du propriétaire)
Branche : claude/project-thread-w6jflh
Maquette : https://claude-project-thread-w6jflh.stalak-site.pages.dev/fr/

Résumé : n° 8 (export plus sûr sur Android) et n° 9 (exports de plus de 30 s sur iPhone, sans baisser la qualité) de l'audit mobile du 23/12.

Ce qui était mesuré : sur iPhone, depuis le 14/12, 120 exports réussis, 12 ratés sans annulation, dont 8 pages fermées par le téléphone et 8 dans les 10 premières secondes. Refait sur un iPhone simulé avec 4 prises : la mémoire de la page montait de 690 Mo (1080p) et 870 Mo (4K) dans les 2 premières secondes, toutes les prises étant ouvertes d'un coup.

Ce qui change, pour une vidéo faite sur téléphone (`renderMp4`, aussi la voie de secours sur ordinateur) :
- **Beaucoup moins de mémoire, même taille d'image et même débit.** Seule la prise à l'image est ouverte, plus la suivante juste avant sa coupe (`RenderTakes`). Le fichier sort de la page au fur et à mesure (`Mp4Store`, morceaux de 4 Mo en Blob, index réservé au début). Au départ, l'export attend que l'aperçu, les copies légères et le montage qui voit aient rendu leur mémoire (`exportQuiet`, 2,5 s au plus). Saut au début : +115 Mo en 1080p, +190 Mo en 4K.
- **Reprise après une coupure.** La vidéo est gardée par morceaux de 2 s. Écran verrouillé, autre appli, encodeur repris par le téléphone, en erreur ou muet 12 s : l'export repart du dernier morceau, avec « Te revoilà : ton export reprend là où il s'était arrêté. ». iPhone : tout est lâché dès que la page est quittée. Android : il continue tant que le téléphone le laisse faire.
- **Écran d'export sur téléphone** : « Ne verrouille pas ton téléphone et reste sur Stalak. Si tu dois partir, l'export reprend à ton retour. » Si le navigateur refuse de garder l'écran allumé : « Ton écran peut s'éteindre tout seul : touche-le de temps en temps… ».
- Vidéos d'iPhone (HEVC) : les images écrites après une image clé mais montrées avant sont sautées quand on part de cette image clé (elles faisaient échouer le décodeur). Un décodeur qui échoue est relancé avant de passer au lecteur du navigateur.
- Mémoire prévue (`memNeed`) : une vidéo sur téléphone compte 2 fois sa taille + 60 Mo, au lieu de 4 fois. L'écran « plus court ou plus léger » n'arrive donc plus qu'au-delà de 2 min environ sur iPhone.
- Android : la clé `stalak:wcBad` devient `stalak:wcBad2` (les téléphones mis sur la méthode d'avant réessaient la nouvelle) et une page fermée pendant qu'elle était cachée ne fait plus changer de méthode.
- Mesures : `expRes` lit la taille dans le fichier (une prise dont le lecteur était lâché comptait 720p : les chiffres r720 / r1080 / r4k d'avant sont faux). Nouveau compteur anonyme `export_resumed` (hidden, encoder, decoder, other) = `ev_export_resumed_*`.

Pas couvert : si le téléphone ferme complètement la page pendant qu'on est ailleurs, l'export ne reprend pas au milieu (le montage, lui, est retrouvé comme avant).

Fichiers touchés : `src/app.js`, `src/theme.css`, `functions/_lib/metrics.js` (1 événement), `tests/ui/export_long_ui.py` (nouveau), `tests/ui/export_android_ui.py`, `public/`.
Migration SQL : aucune
Attention à la fusion : le fil « aperçu et mesures » touche aussi `functions/_lib/metrics.js`. Reconstruire `public/`.
