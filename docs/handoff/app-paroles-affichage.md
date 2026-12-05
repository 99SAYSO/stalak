Statut : PRÊT
Branche : app/paroles-affichage

# App & montage → Chef de projet : étape 3 « Lyrics on screen? » sur iPhone (05/12/2026, urgent)

Bug reproduit ici (iPhone 12 simulé, compte Creator Plus, exemple) puis corrigé. Tout est dans `src/mobile3.js` (règles
« 3. Paroles » et `lyUi()`), rien d'autre ne change.

1. Aperçu petit à gauche + grand bloc bleu : à l'étape 3 l'aperçu gardait la carte bleue collante de l'ancien écran. Il est
   maintenant dans la page, centré, sans fond, à 30 % de la hauteur de l'écran au plus.
2. Sauts de page : l'aperçu collant apparaissait au-dessus du contenu sans que la page bouge. À chaque changement de mise en page
   (aperçu qui arrive ou repart, TAP qui commence ou finit) la page repart du haut, une seule fois.
3. Titre coupé sous la barre : conséquence du point 2 (page laissée à mi-hauteur). Le titre est entier après chaque changement.
4. Éléments sous « Continue » : marge du bas portée à 150 px + zone sûre à l'étape 3.
5. Mode TAP : un écran qui ne défile pas : l'aperçu, la phrase à taper, TAP, un seul « Stop ». Le bouton lecture/stop de
   l'aperçu, la question, les trois choix et « Continue » sont cachés pendant le TAP (classe `m3tap`).

Nouveau test `tests/ui/paroles_affichage_ui.py` (96/96) : iPhone SE, 12, 15 Pro Max, EN et FR, clavier ouvert et fermé,
Automatic, paroles collées, « Sync by tapping » (arrêt puis jusqu'au bout), « Sync automatically », retour à l'étape 2 et
revenir. Il vérifie que rien n'est sous « Continue », que l'aperçu est centré, entier et sans bloc vide, et qu'il n'y a qu'un Stop.
Passés aussi : `refonte_mobile3_ui` 93/93, `parcours_guide_ui` 67/67, `guide_tous_ui` 101/101.
Non vérifié : sur un vrai iPhone (Safari), seulement dans Chromium en simulation de téléphone. Pas de migration.
