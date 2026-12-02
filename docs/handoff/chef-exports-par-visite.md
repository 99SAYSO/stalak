# Demande du Chef → App : pourquoi les exports par visite ont presque été divisés par 2

Statut : À FAIRE (App) — 02/12/2026

## Le constat (`docs/marketing/SUIVI_ACCUEIL.md`)
- Avant (9 au 22/11) : 16,7 exports réussis pour 100 visites. Après (23 au 29/11) : 9,7.
- Exports lancés : 19,4 → 12,3 pour 100 visites. Réussite des exports lancés : 86 % → 78 %.
- Les formules ouvertes et les paiements ouverts, eux, montent : le problème est dans l'éditeur, pas dans la vente.

## Ce que le Chef a déjà vu dans la base (lecture seule, `daily_counts`)
1. **Une partie de la baisse vient de la période « avant »** : le pic du 16 au 19/11 (102 exports lancés en 4 jours, venus des assistants IA) gonfle la référence. Du 20 au 22/11, on était déjà vers 14 exports lancés pour 100 visites. À garder en tête, mais ça n'explique pas tout.
2. **Le 24/11 : 182 visites, 9 exports lancés.** Jour de la mise en ligne des lots 3 et 4 de la refonte mobile (éditeur en 4 étapes, caméra plein écran, tuto, paywall « Salle ») et du mode Clip réservé aux abonnés. À vérifier : est-ce que ces changements ont rendu l'éditeur plus long ou plus difficile avant le premier export ?
3. **Les échecs ont changé de nature** (23/11 au 1/12, 9 jours, contre 9 au 22/11, 14 jours) :
   - échecs par le chemin « temps réel » : `ev_xf_path_rt` 11 (contre 1) et `ev_xf_st_realtime` 11 (contre 1) → **un nouveau chemin d'export qui rate beaucoup** ;
   - plantages iPhone : `ev_xf_ios_crash` 16 (contre 8) ;
   - mémoire inconnue `ev_xf_mem_unk` 29 (contre 14), vidéos à une seule prise `ev_xf_kind_one` 31 (contre 16).
4. **Le 1/12 : 27 exports lancés, 16 réussis, 10 ratés (37 %).** Jamais vu à ce niveau. Ça suit la mise en ligne d'`app/activation-rapide` (29/11 à 20 h 30) et d'`app/sans-wow`.
5. **Étapes de l'éditeur depuis le 29/11** (`ev_step_*`) : son 61 → passage 73 → 1re prise 67 → 3e prise 40 → aperçu 60 → export lancé 37 → export réussi 23. Les deux grosses pertes : **entre la 1re et la 3e prise**, et **entre l'aperçu et le lancement de l'export**. L'aperçu est souvent long (`step_preview_slong` 20, `s300` 10).

## Ce qu'on demande à App
1. Trouver ce qui passe par le chemin « temps réel » depuis le 23/11 et pourquoi il rate. Le corriger ou revenir au chemin d'avant.
2. Regarder les plantages iPhone du 1/12 (version, durée, format, nombre de prises).
3. Dire pourquoi les gens s'arrêtent entre la 1re et la 3e prise, et entre l'aperçu et l'export : bouton peu visible ? écran trop long ? Proposer une correction **en maquette d'abord**.
4. Vérifier qu'un visiteur qui arrive sur l'accueil va bien jusqu'à l'éditeur sans détour (parcours iPhone 390 px, EN et FR).

Compte rendu attendu : `docs/handoff/app-exports-par-visite.md`, branche `app/exports-par-visite`, avec la maquette. Le Chef refera le relevé le lundi suivant pour vérifier l'effet.
