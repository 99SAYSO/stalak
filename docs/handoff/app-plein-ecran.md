Statut : REMPLACÉE par `app/apercu-prises` (ne pas intégrer)

# Aperçu plus grand et plein écran (App & montage, 3/12)

Point 3 des retours du propriétaire sur iPhone (3/12), après son « ok » sur la maquette (écrans 1 et 2 de `docs/audit/maquettes/import-montage-ios-2026-12-03/plein-ecran-et-prises.png`). Branche `app/plein-ecran`, **partie de `app/import-montage-ios`** (pas encore sur main) : **à intégrer après elle**. Pas de migration. Point 5 (choix de prise en vignettes) : pas commencé, en attente de la réponse du propriétaire.

**Pas essayé sur un vrai iPhone** (Chromium qui imite un iPhone 12 et un iPhone SE).

## 1. L'aperçu plus grand (étape Montage, téléphone)
Sa hauteur suit l'écran : aussi grand que possible, la timeline restant visible au-dessus de « Exporter ma vidéo ». iPhone 12 dans Safari : **170 × 302** (avant 101 × 179) ; iPhone SE : 116 × 206 (avant 86 × 153) ; grand Android : 255 × 453. Les marges au-dessus et en dessous de l'aperçu sont resserrées.
Quand un message s'affiche en haut (ex. « Exemple chargé… »), il prend de la place : l'aperçu reste alors à peu près à sa taille d'avant (108 × 192 sur iPhone 12). Sur iPhone SE avec un message, la timeline passe en partie sous « Exporter », comme avant cette branche.
Le bouton lecture reste au centre de l'aperçu quelle que soit sa taille (`pvPos`, variables `--pvx/--pvy/--pvw/--pvh`).

## 2. Le plein écran
Bouton dans le coin en bas à droite de l'aperçu. Un appui : la vidéo sur tout l'écran et la lecture démarre. ✕ en haut à gauche, dans une bande noire pour ne pas cacher l'étiquette « PRISE n ». Au centre, lecture / pause (aussi en touchant la vidéo). En bas, « Plan n · Prise m » du plan en cours, une barre qu'on glisse pour avancer (la lecture s'arrête sous le doigt et repart de là), le temps dans le passage et sa durée (« 0:04,6 / 0:12,2 »). On en sort avec ✕, Échap, ou quand on change d'étape ou qu'un export démarre. C'est la même image que l'aperçu (déplacée, pas dessinée deux fois), en qualité d'aperçu (540 × 960).
`src/mobile3.js` : `fsBuild`, `fsOpen`, `fsClose`, `fsUi`. `src/app.js` : `StalakM.ed.pv()`, `seek()`, `ev()`.

## 3. Compteur (Comptes)
`edit_fullscreen` : plein écran ouvert, une fois par visite (`vid`), comme `home_*`. Côté serveur, ajouté à `EVENTS` et à une nouvelle liste `EDIT_STEPS` dans `functions/_lib/metrics.js`, et compté comme les `home_*` : `st:edit_fullscreen:<appareil>` une fois par visite, `ev_edit_fullscreen` à chaque appui. Test serveur ajouté. **À afficher dans le tableau de bord par Comptes.**

## Tests
`plein_ecran_ui` 11/11 (nouveau), `import_timeline_ui` 6/6, `fluidite_ui` 30/30, `compteurs_accueil_ui` 5/5, `ou_est_ton_son_ui` 23/23, serveur 159/159, `refonte_mobile3_ui` 92/93 (même échec que sur main : la carte du son sur iPhone SE en anglais).
