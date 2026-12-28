# Conseils de Leo Grindarss (26/12/2026), et essai refusé de l'écran avant l'export (28/12)

Statut : PRÊT (documents seulement, rien de visible, pas de migration, pas de maquette)

## Refusé : sa vidéo avec / sans filigrane avant l'export
Essai montré le 27/12. Réponse du propriétaire le 28/12 : « j'aime pas, j'ai pas envie de le mettre en place. Je trouve que ça prend beaucoup trop de place sur l'écran et on se perd. Ça rend plus difficile l'étape. »

**Ne pas publier, ne pas reproposer.** L'écran « Exporte ton snippet » reste celui de stalak.app. Le code de l'essai est retiré de la branche ; il reste seulement dans l'historique (commits 98e238a et 9c902c0, à ne pas reprendre).

## À intégrer (documents)
- `docs/marketing/PRINCIPES_VENTE.md` : lot 4, conseils 33 à 39, réserves, points à revoir (le n° 1 est marqué refusé).
- `docs/STATUS.md` : deux lignes.

Les autres points sont des propositions : ne rien coder avant le choix du propriétaire.

Piège : sous Playwright (`navigator.webdriver`), l'app cache le parcours guidé et l'accueil actuel du téléphone. Pour voir ce que voient les gens, mettre `navigator.webdriver` à faux, ou regarder stalak.app.
