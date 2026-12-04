Statut : PRÊT

# Faire de la place dans les pages de l'app (App & montage, 4/12 4 h 30)

Demande du Chef (4/12, 4 h 18) : `index.html` à 397 Ko et `fr/index.html` à 399 Ko pour une limite de 400, faire de la place avant toute nouvelle fonction. Branche `app/place-pages`, partie de main `6bf256f0`. Pas de migration. Aucun changement visible.

## Gain
| Page | Avant | Après | Gagné |
|---|---|---|---|
| `index.html` | 396 685 o | 354 967 o | **41 718 o (≈ 41 Ko)** |
| `fr/index.html` | 398 753 o | 357 035 o | **41 718 o (≈ 41 Ko)** |

Il reste environ 45 Ko de marge sous les 400 Ko.

## Ce qui change
- Les 3 dessins de la mascotte étaient écrits en texte (base64) dans le style de la page : `--mascot` (≈ 29 Ko), `--mascot-head` (≈ 8 Ko), `--aa` (≈ 5 Ko). `build_site.py` les sort maintenant en fichiers : `public/img/mascot.webp`, `mascot-head.webp`, `aa.webp`, appelés avec leur version dans l'adresse (`/img/mascot.webp?v=<empreinte>`).
- La source ne change pas : `src/theme.css` garde les images en texte, la sortie se fait à la construction. Les pages fixes (`site.css`, message « tourne ton téléphone ») gardent leur mascotte comme avant.
- La mascotte est préchargée (`<link rel="preload" as="image">` dans l'en-tête) pour qu'elle s'affiche aussi vite qu'avant.
- `site_src/_headers` : `/img/*` gardé un an (`immutable`), comme `/fonts/*` et `/assets/*` (l'adresse change avec l'image).

## Tests
- Nouveau : `tests/ui/place_pages_ui.py <public>` : 27/27 (poids < 380 Ko, plus d'image en texte, les 3 fichiers sont de vraies WebP, préchargement, cache, et sur iPhone en anglais et en français les 3 images se chargent depuis `/img/` sans erreur).
- Relancés : `parcours_guide_ui` 63/63, `refonte_mobile3_ui` 93/93, `refonte_mobile_ui` 102/102, `paysage_telephone_ui` 14/14, `accueil_ab_ui` 23/23, serveur 165/165.
- `audit611_ui` : son contrôle « index.html < 400 Ko » passe. Ses deux « déroulé complet fr » dépassent le délai d'export ici, exactement pareil sur main (environnement lent, pas lié à ce changement).

## Pour la suite
Si on a encore besoin de place : le style de la page fait ≈ 240 Ko à lui seul ; on pourra sortir les styles réservés au téléphone (`src/mobile.css`) dans un fichier à part de la même façon.
