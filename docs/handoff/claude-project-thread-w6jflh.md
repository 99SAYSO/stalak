Statut : EN LIGNE le 24/12 (ok du propriétaire le 24/12 à 12 h 40, sur la version de test)
Branche : claude/project-thread-w6jflh
Maquette : https://claude-project-thread-w6jflh.stalak-site.pages.dev/fr/

Résumé : n° 8 (export plus sûr sur Android) et n° 9 (exports de plus de 30 s sur iPhone, sans baisser la qualité) de l'audit mobile du 23/12.

Causes trouvées :
- iPhone, depuis le 14/12 : 120 exports réussis, 12 ratés sans annulation, dont 8 pages fermées par le téléphone et 8 dans les 10 premières secondes.
- **Vidéos au format iPhone (HEVC), vérifié dans le vrai Safari 26 d'un Mac avec des fichiers fabriqués** : partir d'une image clé au milieu du fichier (donc à presque chaque coupe) faisait échouer le décodeur 3 fois sur 3 (« Decoder failure »), à cause des images rangées après elle mais montrées avant. L'export passait alors au lecteur du navigateur, lent et lourd. En les sautant : 20 départs réussis sur 20, images justes.
- Toutes les prises étaient ouvertes d'un coup au départ, et le fichier entier grossissait dans la page.

Mesures, 4 prises, iPhone / Android simulés (Chromium, décodage par le processeur, donc plus lourd qu'un vrai téléphone) :
- 4K : pic de la page 1 700 → 1 260 Mo, puis 1 640 → 970 Mo en régime.
- 1080p : pic du départ pareil (environ 1 150 Mo), puis 1 130 → 980 Mo en régime.
- 85 s avec 4 prises : mémoire plate du début à la fin (880 à 1 040 Mo). Vitesse pareille ou un peu meilleure (45 → 48 images/s).

Ce qui change, pour une vidéo faite sur téléphone (`renderMp4`, aussi la voie de secours sur ordinateur) :
- **Beaucoup moins de mémoire, même taille d'image et même débit.** Seule la prise à l'image est ouverte, plus la suivante juste avant sa coupe (`RenderTakes`). Le fichier sort de la page au fur et à mesure (`Mp4Store`, morceaux de 4 Mo en Blob, index réservé au début). Au départ, l'export attend que l'aperçu, les copies légères et le montage qui voit aient rendu leur mémoire (`exportQuiet`, 2,5 s au plus).
- **Reprise après une coupure.** La vidéo est gardée par morceaux de 2 s. Écran verrouillé, autre appli, encodeur repris par le téléphone, en erreur ou muet 12 s : l'export repart du dernier morceau, avec « Te revoilà : ton export reprend là où il s'était arrêté. ». iPhone : tout est lâché dès que la page est quittée. Android : il continue tant que le téléphone le laisse faire.
- **Écran d'export sur téléphone** : « Ne verrouille pas ton téléphone et reste sur Stalak. Si tu dois partir, l'export reprend à ton retour. » Si le navigateur refuse de garder l'écran allumé : « Ton écran peut s'éteindre tout seul : touche-le de temps en temps… ».
- Vidéos d'iPhone (HEVC) : les images écrites après une image clé mais montrées avant sont sautées quand on part de cette image clé (elles faisaient échouer le décodeur). Un décodeur qui échoue est relancé avant de passer au lecteur du navigateur.
- Mémoire prévue (`memNeed`) : une vidéo sur téléphone compte 2 fois sa taille + 60 Mo, au lieu de 4 fois. L'écran « plus court ou plus léger » n'arrive donc plus qu'au-delà de 2 min environ sur iPhone.
- Android : la clé `stalak:wcBad` devient `stalak:wcBad2` (les téléphones mis sur la méthode d'avant réessaient la nouvelle) et une page fermée pendant qu'elle était cachée ne fait plus changer de méthode.
- Mesures : `expRes` lit la taille dans le fichier (une prise dont le lecteur était lâché comptait 720p : les chiffres r720 / r1080 / r4k d'avant sont faux). Nouveau compteur anonyme `export_resumed` (hidden, encoder, decoder, other) = `ev_export_resumed_*`.

Tests : `export_long_ui` (nouveau) 47/47, `exports_rates_ui` 100/100, `export_android_ui` 12/12, `export_direct_ui` 14/14, `qualite_export_ui` 12/12 (mémoire du test ajustée), `export_retrouve_ui` 50/50, `son_enregistre_ui` 26/26, `pack_encodeur_ui` 13/13, `fluidite_ui` 30/30, `fin_export_belle_ui` 55/55, `sprint_conversion_ui` 431/431, `prises_ui` 24/24, `apercu_prises_ui` 17/17, `clip1_ui` 95/95, `refonte_mobile3_ui` 95/95, serveur 174/174. `audit_ui` 43/58, contre 44/58 sur main : test dépassé par les décisions des 11 et 14/12 (filtres, débit, offre à 1 €), l'écart vient de sa vérification de mémoire et de délais dépassés.

Trouvé au dernier passage et corrigé : deux copies légères de l'aperçu finies pile au départ de l'export (elles se font deux par deux) gardaient leurs décodeurs ouverts jusqu'à la fin. `liveTidy()` les lâche maintenant ; contrôle ajouté dans `export_long_ui` (il échoue sans la correction). Après cette correction ont été relancés : `export_long_ui`, `export_android_ui`, `exports_rates_ui`, `export_direct_ui`, `apercu_prises_ui`, `prises_ui`, `fluidite_ui`. Les autres datent de juste avant.

Pas vérifié : un vrai iPhone, un vrai Android, une vraie vidéo HDR d'iPhone.

Pas couvert : si le téléphone ferme complètement la page pendant qu'on est ailleurs, l'export ne reprend pas au milieu (le montage, lui, est retrouvé comme avant).

Fichiers touchés : `src/app.js`, `src/theme.css`, `functions/_lib/metrics.js` (1 événement), `tests/ui/export_long_ui.py` (nouveau), `tests/ui/export_android_ui.py`, `public/`.
Migration SQL : aucune
Attention à la fusion : le fil « aperçu et mesures » touche aussi `functions/_lib/metrics.js`. Reconstruire `public/`.
