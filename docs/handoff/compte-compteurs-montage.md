# Compte rendu Comptes → Chef : compteurs de l'écran de montage (03/12/2026)

Statut : PRÊT
Branche : `compte/compteurs-montage` (partie de main du 3/12, après la mise en ligne d'`app/import-montage-ios`)
Démo : https://compte-compteurs-montage.stalak-site.pages.dev/admin-demo/#journey (carte « Écran de montage », fausses données)
Skills utilisés : `growth-engineering` (noms des compteurs), `dataviz` (la carte : 2 courbes sur un seul axe, légende, tableau).

## Ce qui est fait
- **Serveur** : `edit_fullscreen` et `cut_take_pick` ajoutés à la liste des événements acceptés (`functions/_lib/metrics.js`, `EVENTS`). Chaque envoi ajoute 1 au compteur du jour (`ev_edit_fullscreen`, `ev_cut_take_pick`). **Pas de migration.**
- **Tableau de bord v2**, onglet **Parcours**, carte **« Écran de montage »** :
  - total sur la période, et nombre moyen par éditeur ouvert ;
  - une courbe par jour pour chaque compteur ;
  - le tableau jour par jour.

  Ce sont des compteurs, pas liés à une visite : avec un filtre (pays, appareil…), la carte dit « non filtrable ».

## Pour App : les noms exacts
- `StalakAccount.event('edit_fullscreen')` : plein écran ouvert.
- `StalakAccount.event('cut_take_pick')` : prise changée depuis les vignettes.

Chaque appel compte une fois (pas une fois par personne). Tout autre nom est refusé par le serveur (400).

## Tests
- Serveur : 159/159, dont un nouveau test qui vérifie :
  - les deux noms acceptés ;
  - un nom inconnu refusé ;
  - les compteurs du jour dans le tableau ;
  - « non filtrable » avec un filtre.
- UI : `dashboard_v2_ui` 92/92 (la carte affichée dans la démo et dans le vrai tableau, ordinateur et téléphone, sans erreur).

## Note
`compte/partenaires-discord` (PRÊT) touche aussi `admin-v2-page.js` et la démo. Si les deux partent, refaire `node tools/admin_demo_data.mjs` après la fusion. La démo se recalcule, il n'y a rien à trancher à la main.
