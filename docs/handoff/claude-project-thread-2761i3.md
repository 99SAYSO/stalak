# Offre et après-export : n° 3, 12, 13 et 17 de l'audit mobile (23/12/2026)

Statut : **accord du propriétaire le 24/12 à 12 h 34**, à publier par le Chef de projet. Rien n'est encore en ligne.
Branche : `claude/project-thread-2761i3` (main du 23/12 fusionné : montage qui voit, page d'export qui revient).
Maquette : https://claude-project-thread-2761i3.stalak-site.pages.dev/fr/ (EN : sans `/fr/`)
Migration : aucune.

## Demande (23/12, choix du propriétaire dans la liste de l'audit)
3. le lien Instagram arrive sur l'appli, pas sur les prix ; 12. revoir la fenêtre à 1 € après l'enregistrement ; 13. relancer tout seul l'export sans filigrane après le paiement ; 17. proposer un deuxième snippet avec le même son.

## Fait
- **N° 3.** Un lien qui contient `#pro`, ouvert depuis l'extérieur sans être connecté, montre l'accueil (`fromOutside`, `boot`). Restent sur les formules : `?plan=…`, une personne connectée, un rechargement, un lien interne. Le lien d'Instagram n'est pas celui du profil (propre) : il commence le 20/12, le jour de l'envoi du lien au partenaire Instagram. C'est une déduction, pas une preuve. Avec ce lien-là, ses visites ne sont pas comptées sous son nom.
- **N° 12.** La fenêtre à 1 € après l'enregistrement ne s'ouvre plus (49 vues, 1 appui du 9 au 23/12). **Change une partie de la décision du 14/12** (« l'offre à 1 € partout »), avec son accord, seulement pour cette fenêtre : l'offre reste avant l'export et sur l'écran de fin. Sans droit à l'offre : la fenêtre Pro / Creator Plus habituelle, inchangée.
- **N° 17.** À la place : « On en fait un deuxième ? » (`#nxPop`). « D'autres coupes » : mêmes prises, nouveau montage tout de suite. « Un autre passage » : passage suivant proposé, prêt à filmer ; les prises qui ne couvrent pas ce passage sont mises de côté (`S.aside`) et reviennent avec le leur. Une fois par vidéo, plus pendant 24 h après « Plus tard », plus jamais toute seule après 3 « Plus tard ». Le bouton « Même son, nouvelle version » (écran de fin) ouvre la même fenêtre, et existe maintenant aussi avec l'offre à 1 €, une fois la vidéo enregistrée.
- **N° 13.** Payé depuis la fin d'un export avec filigrane : dès que le compte est à jour et la fenêtre Paddle fermée, la vidéo se refait seule (« Paiement reçu. On refait ta vidéo sans le filigrane. »), puis le merci propose « Enregistrer ma vidéo ». Marche aussi si la page est rechargée. Si l'export rate : le merci avec son bouton, comme avant.
- **Bug trouvé** : après une vidéo refaite sans le logo, l'image montrée avant la lecture gardait le logo. Corrigé (`posterClean`).

## Fichiers
`src/app.js` (bloc `NX_*` après `saveRun`, `paidVideo` / `paidAuto*`, `fromOutside`, `posterClean`, `takeFree`), `src/markup.html` (`#nxPop`), `src/theme.css` (`.nx-*`), `src/mobile4.js` (bouton « Même son »), `functions/_lib/metrics.js` et `docs/stats/compteurs.md` (compteurs `pro_link_home`, `nx_shown`, `nx_cut`, `nx_part`, `nx_later`, `paid_proj_auto`), `public/` reconstruit.

## Tests
Sur la version fusionnée avec main : `deuxieme_snippet_ui` (nouveau) 72/72, `offre1_partout_ui` 45/45, `mobile_3_corrections_ui` 17/17, `fin_export_belle_ui` 55/55, `fenetre_pro_ui` 76/76, serveur 174/174. Avant la fusion : `export_retrouve_ui` 50/50, `sprint_conversion_ui` 431/431, `essai_pro_ui` 205/205, `vente_ui` 63/63, `parcours_guide_ui` 64/64, `refonte_mobile4_ui` 77/77.
`audit_ui` (44/58) et `retours_26_11_ui` (0/3), et la partie « flow » de `audit611_ui` (attente de la fin d'export dépassée), échouent aussi sur la version en ligne : tests plus à jour, pas liés à cette branche.
Pas testé : un vrai iPhone, un vrai paiement (Paddle est imité).

## À la fusion
- `build_site.py` efface `X-Robots-Tag: noindex` de `/emoji/*` dans `public/_headers` : le garder.
- D'autres branches du même jour touchent `src/app.js` et `src/mobile4.js` (aperçu, accueil et confort, exports longs) : reconstruire `public/` après chaque fusion, puis relancer `tests/ui/deuxieme_snippet_ui.py`.
- **Avec `claude/project-thread-y8aipm`** : `segFit()` y déplace le passage quand une partie serait noire. Après « Un autre passage », il ne doit rien déplacer. Repère : `(S.nxUsed || []).length > 0` (rempli par ce choix, vidé quand on change de son). La branche fusionnée en second ajoute cette sortie, puis relance `deuxieme_snippet_ui.py` et `apercu_pret_ui.py`.
