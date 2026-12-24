Statut : VALIDÉ par le propriétaire le 24/12/2026 (« ok »), à publier par le Chef de projet (audit mobile, n° 1, 2 et 19)
Branche : claude/project-thread-y8aipm (main 794884b fusionné, donc avec le montage qui voit)
Maquette : https://claude-project-thread-y8aipm.stalak-site.pages.dev (français : /fr/)

Résumé :
- **N° 1, plus de « prêt » à tort.** Une vidéo importée dont le son n'est pas celui choisi, sans son ou illisible est nommée dans la bulle (« Je n'entends pas ton son dans la prise 2. ») avec « Choisir une autre vidéo ». « Créer mon snippet » continue quand même si la personne insiste. Sur téléphone, le passage va tout seul là où les vidéos existent (sauf s'il est déjà bien couvert). Le montage bouche ses trous avec une autre prise. Avant un export avec une partie noire : « 6 s de ta vidéo resteront noires », avec « Garder les 9 s avec une image », « Exporter quand même », « Annuler » (téléphone et ordinateur).
- **N° 2.** L'aperçu se lance tout seul ; si le téléphone bloque le son, gros bouton jaune « Écouter ». Vidéo environ un tiers plus grande (iPhone 13 : 146×260 → 171×304), « Exporter » toujours visible. Écrans de moins de 600 px de haut : laissés à la branche `claude/project-thread-1px9cy` (n° 6 et 14).
- **N° 19.** Compteurs `preview_*`, `take_doubt*`, `seg_moved`, `export_black_*`, affichés sous « Du son au wow » ; robots retirés des visites et des étapes, comptés à part (`vs_bot`). Liste : `docs/stats/compteurs.md`. **Les visites baisseront un peu : ce sont les robots.**

Fichiers : `src/app.js` (après `alignTake`, `generate`, `exportOne`, `exportPack`), `src/mobile3.js`, `src/sprint.js`, `src/markup.html`, `src/account.js`, `functions/_lib/metrics.js`, `activation.js`, `admin-page.js`, `public/`.
Migration SQL : aucune
Tests : serveur 176/176 ; `apercu_pret_ui` (nouveau) 84/84 ; refonte_mobile3 95/95, refonte_mobile 106/106, refonte_mobile2 65/65, refonte_mobile4 77/77, parcours_guide 64/64, export_retrouve 50/50, prises 24/24, apercu_prises 17/17, mobile_3_corrections 17/17, apercu_depart 10/10, import_timeline 6/6 ; sprint_conversion : tous les lots passent (attentes changées : l'aperçu se lance aussi quand le montage s'ouvre tout de suite ; des vidéos d'un autre son sont signalées).
Déjà en échec sur main, pareil ici : son_passage 84/86 (poignée de fin), prises_objectif 20/22 (`take_res` compté en plus). `guide_tous_ui` non lancé (demande WebKit, absent ici).
Réglage de la détection : 28 sons fabriqués, 135 mauvaises vidéos trouvées sur 140, aucune bonne accusée tant que le bruit ne couvre pas nettement le son.
Reste : essai sur un vrai iPhone (son bloqué, vidéos de la galerie).

À surveiller à la fusion avec `claude/project-thread-2761i3` (n° 3, 12, 13, 17) : ici `segFit()` déplace le passage dès qu'une partie serait noire, **même s'il a été choisi à la main** (`S.segUser`), et le dit. Là-bas, un passage pris avec « Un autre passage » ne doit jamais être déplacé tout seul (les prises qui ne le couvrent pas passent dans `S.aside`). C'est déjà prévu ici : `segFit()` sort sans rien déplacer quand `(S.nxUsed || []).length > 0` (repère posé par l'autre branche, sans effet tant qu'elle n'est pas fusionnée) ; l'avertissement avant l'export d'une partie noire reste. Contrôle après fusion : `tests/ui/deuxieme_snippet_ui.py` et `tests/ui/apercu_pret_ui.py`, les deux verts.
