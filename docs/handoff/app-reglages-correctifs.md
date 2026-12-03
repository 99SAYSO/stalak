Statut : PRÊT

# Correctifs urgents : pages de réglages vides, accueil au-dessus de l'éditeur (App & montage, 3/12 22 h 20)

Deux bugs vus par le propriétaire sur un vrai iPhone après la mise en ligne de `app/reglages-accueil`. Branche `app/reglages-correctifs`, partie de main (`8f16fd04`). Courte, pas de migration.

## 1. Pages de réglages vides
**Ce qu'on voyait** : Profil, Connexion et sécurité, TikTok et Ma formule s'ouvraient vides. Seul le haut du titre apparaissait, collé en haut et coupé. Langue et Supprimer avaient le même défaut.

**Cause** : la page (`.m2-sp`, en « position fixe ») était placée dans le bloc « Ton compte ». Dans ce bloc, le navigateur ne la faisait pas couvrir l'écran : il la gardait dans une boîte de 24 px de haut, la largeur du bloc moins ses marges. Reproduit dans Chromium en ouvrant le compte comme une vraie personne, par l'onglet « Compte ». Mon test d'avant passait par `apGo` et vérifiait seulement que les éléments existaient : il n'a pas vu le problème.

**Correction** :
- La page est placée sur la page du compte elle-même (`#acctPage`), qui couvre déjà l'écran. Elle couvre donc tout l'écran.
- Un espace est ajouté en bas pour que la barre d'onglets ne cache rien.
- `src/tiktok.js` : la carte TikTok est aussi cherchée hors du bloc « Ton compte » (une ligne). Sinon une 2e carte aurait été créée quand la carte est affichée sur la page TikTok.

## 2. L'accueil restait au-dessus de l'éditeur
**Ce qu'on voyait** : après l'import d'un son, l'étape 1 s'affichait, mais les cartes du nouvel accueil restaient au-dessus.

**Correction** : `#hb2` ne s'affiche que sur l'accueil (`html.mh-back:not(.medit)`, dans `src/mobile.css`). Les cartes disparaissent dès que l'éditeur s'ouvre (son importé, montage repris, exemple, « Nouveau montage ») et reviennent avec l'accueil.

## Tests
- **`reglages_accueil_ui` : 20/20.** Il est renforcé :
  - il ouvre le compte par l'onglet, avec l'animation, en Creator Plus connecté sur iPhone ;
  - pour chaque page, il vérifie que la page couvre l'écran, que le titre est entier, et que le contenu est vraiment visible (le point au milieu du 1er bloc appartient à la page) ;
  - il vérifie que « Help » s'ouvre en plein écran ;
  - il vérifie que l'éditeur fait disparaître les cartes de l'accueil, et que le retour à l'accueil les fait revenir.
- **Sur main, ce test échoue bien sur les deux bugs** (14/20).
- Voisins :
  - `refonte_mobile2_ui` 65/65, `tiktok_ui` 224/224, `essai_pro_ui` 205/205 ;
  - `compte_aide_ui` 8/8, `refonte_mobile_ui` 102/102, `accueil_ab_ui` 23/23.
