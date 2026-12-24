# Vidéos explicatives et mascotte 3D (point D du 23/12)

Branche : `claude/project-thread-fb2xi5`
Statut : EN COURS (mascotte et décors validés le 24/12, dernière retouche du visage faite, attend la validation des 3 scripts)

## Résumé
- 3 scripts en anglais US dans Studio Stalak, « À valider » : `explicative-01-forty-minutes`, `explicative-02-same-song`, `explicative-03-posted-once`. Sans date : promo en pause depuis le 17/12.
- La mascotte en 3D, en code, d'après la planche officielle, et 3 décors en images fixes.
- Page privée pour la faire tourner : https://claude.ai/artifact/Q9PE1Wq2R89YDRPo1Ln8px
- Rien dans l'app ni sur le site. 0 crédit dépensé. Rien à publier.

## Décisions du propriétaire (24/12, 12 h 32)
- Mascotte : style A « dessin animé », avec des traits noirs un peu plus gros. Fait : contour nettement plus épais, trait affiné sur les perles, les dreads et les semelles pour qu'elles restent lisibles (`trait` = 0,108 dans `encre.js`, `userData.fin` par pièce). Avant / après : `docs/marque/mascotte/3d/trait-avant-apres.jpg`.
- Décors : « ils sont bien comme ça ». La règle « décors faits avec ChatGPT » est retirée de « Mes goûts » à sa demande.
- Vidéos en anglais.

## Retouche demandée (24/12, 12 h 38)
« ok c'est mieux avec ces traits, mais essaie d'être plus fidèle au dessin niveau visage/locks ». Fait, d'après `reference-360-expressions.png` et `reference-pose.png` :
- Yeux : paupière droite et épaisse, grand noir, bande blanche penchée. Bouche et langue refaites pour les 10 visages.
- Locks : raie au milieu, 4 mèches courtes sur le front, 7 longues sur les côtés, perles blanches carrées aux mêmes hauteurs.
- Fourrure et capuche : proportions reprises du dessin.
- Dessin et 3D face à face : `docs/marque/mascotte/3d/dessin-et-3d.jpg`. Le profil strict reste la vue la moins fidèle.

## Retouche demandée (24/12, 13 h 04)
« c'est franchement bien mais la zone entre la bouche et le bas du menton est trop grande […] Grossis les traits noirs du visage, genre bouche, contours yeux, contour langue. Sinon c'est nickel ». Fait :
- Menton raccourci et plus large (`MENTON` dans `mascotte.js`), col remonté pour toucher le menton comme sur le dessin.
- Traits du visage grossis d'environ 40 à 50 % (`W` et `FIN` dans `drawFace`). Avant / après : `docs/marque/mascotte/3d/menton-avant-apres.jpg`.

## Fichiers
`tools/mascotte3d/`, `docs/marque/mascotte/3d/`, ce fichier, `docs/STATUS.md`.

## Vérifié
- Images regardées une par une : 4 vues, 10 visages, 6 poses, 2 styles, 3 décors.
- Page interactive essayée en 1280 × 800 et 390 × 844 : aucune erreur, rien ne déborde. Pas essayée sur un vrai iPhone.
- Calage des prises par le son : relu dans `src/app.js` (`alignTake`, `align`).
- Tests du dépôt non lancés : aucun fichier de l'app ou du site modifié.

## Reste à faire
1. Le propriétaire valide les 3 scripts (Studio Stalak).
2. Ensuite seulement, avec son feu vert : une voix Flora « Gamin 3 » par vidéo (environ 0,013 $ chacune), animation en code, musique « neva die », planche contact.
3. Studio Stalak est plein (1 Go) : les images et les vidéos n'y rentrent plus tant qu'il n'a pas accepté d'en supprimer.
