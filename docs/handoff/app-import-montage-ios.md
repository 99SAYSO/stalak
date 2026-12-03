Statut : PRÊT

# Import du son sur iPhone et timeline (App & montage, 3/12)

Retours du propriétaire sur iPhone (3/12). Branche `app/import-montage-ios`, partie de main (`086f3e1d`). **Points 1, 2 et 4 : prêts, peuvent partir seuls, sans migration.** Points 3 et 5 : maquettes envoyées, rien de codé (ils viendront sur une autre branche après validation).

**Pas essayé sur un vrai iPhone** : je n'ai pas d'iPhone ici (tests dans Chromium qui imite un iPhone 12). Le comportement des menus d'iOS ne peut pas être imité : à vérifier sur l'aperçu `https://app-import-montage-ios.stalak-site.pages.dev`.

## 1. « Dans Fichiers » ouvre directement l'app Fichiers
Le bouton ouvre maintenant un sélecteur à part qui n'accepte que des **extensions audio** : `.mp3,.m4a,.wav,.aac,.aif,.aiff,.flac,.ogg,.opus,.caf`, **sans `audio/*`, sans `video/*`, sans `capture`**. Pourquoi pas `audio/*` comme proposé : iOS traite `audio/*` comme `video/*` et affiche son menu Photothèque / Prendre une vidéo / Choisir un fichier (WebKit, bug 242110) ; iOS n'affiche ce menu que si le sélecteur peut accepter des photos ou des vidéos. `src/mobile3.js` : `SON_AUDIO`, bouton `data-k="fi"`. Le gros sélecteur de l'ordinateur et de l'aide (`#songFile`) ne change pas.

## 2. « Le son d'une vidéo » : impossible d'aller directement dans la galerie
**Ce qui reste impossible sur iPhone (Safari et app web, même moteur)** : dès qu'un sélecteur accepte des vidéos, iOS impose son menu à 3 choix (Photothèque / Prendre une vidéo / Choisir un fichier). Aucun réglage du site ne l'ouvre directement sur la photothèque, et aucun ne retire « Prendre une vidéo » ; le seul réglage qui change le menu (`capture`) fait l'inverse : il ouvre directement la caméra. Ce qui est fait : le sélecteur accepte seulement `video/*`, sans `capture` (déjà le cas, vérifié par le test). Seule vraie sortie : une app iPhone native (App Store), qui peut ouvrir la photothèque directement.

## 4. Glisser sur la timeline ne choisit plus de plan
Avant : à la fin d'un glissement, l'app choisissait le plan sous le doigt, ce qui ouvrait ses réglages. Maintenant : un glissement ne fait que déplacer la tête de lecture ; seul un **appui court** (moins de 10 px de mouvement et 450 ms) choisit le plan. Un glissement, réglages ouverts, ne change pas le plan choisi. `src/app.js` : `TL_TAP_PX`, `TL_TAP_MS`, `tlRelease`. Vaut aussi sur ordinateur.

## 3 et 5 : maquettes à valider (rien de codé)
`docs/audit/maquettes/import-montage-ios-2026-12-03/plein-ecran-et-prises.png` (images de vraies prises) :
- **3.** Aperçu deux fois plus grand (196 × 348 au lieu de 101 × 179 sur iPhone 12) avec un bouton plein écran dans son coin ; le plein écran : vidéo sur tout l'écran, lecture / pause au centre, barre de lecture qu'on peut glisser, « Plan 4 · Prise 2 », ✕ pour sortir.
- **5.** Un appui court sur un plan : une feuille « Plan 4 · 3,1 – 4,6 s », les prises en grandes vignettes avec l'image de chaque prise à ce moment de la chanson, la prise utilisée entourée en bleu avec ✓ ; un appui sur une vignette change la prise et l'aperçu tout de suite ; « Plus de réglages » replie le reste (garder, ajouter un plan, exclure, effet).
- Compteurs prévus avec le code : `edit_fullscreen` (plein écran ouvert) et `cut_take_pick` (prise changée depuis les vignettes), une fois par visite, comme `home_*` (Comptes : 2 noms côté serveur).

## Tests
`import_timeline_ui` 6/6 (nouveau). `ou_est_ton_son_ui` 23/23, `compteurs_accueil_ui` 5/5 (le test acceptait seulement certains champs ; ajout de `av`, venu du tableau de bord v2), `fluidite_ui` 30/30, `refonte_mobile3_ui` 92/93 (même échec que sur main). `public/index.html` : sous 400 000 octets.
