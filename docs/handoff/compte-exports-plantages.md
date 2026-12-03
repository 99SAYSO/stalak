# Compte rendu Comptes → Chef : exports qui plantent (03/12/2026)

Statut : PRÊT
Branche : `compte/exports-plantages` (partie de main du 3/12 au soir). Sans migration.
Démo : https://compte-exports-plantages.stalak-site.pages.dev/admin-demo/#quality (carte « Exports qui plantent », fausses données)
Skills utilisés : `growth-engineering` (contrat des compteurs), `dataviz` (la carte : taux en tableau, peu de données signalé).

## Ce qui existait déjà (précision)
Les détails envoyés avec `export_fail` (`x` : st, path, dur, took, mem, fmt, kind) étaient déjà gardés depuis le 7/11 : par exemple sur 7 jours, `ev_xf_dur_dlong` 19, `ev_xf_path_rt` 11. Mais il manquait deux choses :
- chaque détail était compté **seul, sans l'appareil** ;
- rien n'était compté **pour les exports réussis**.

On ne pouvait donc pas calculer un taux de plantage par détail.

## Ce qui est fait
- **Plantages** (`export_fail`, sauf `cancel` : la personne a arrêté elle-même) : `ev_xk_<appareil>_all` et `ev_xk_<appareil>_<détail>_<valeur>`.
- **Exports réussis** (`export_ok`) : les mêmes compteurs, `ev_xo_<appareil>_all` et `ev_xo_<appareil>_<détail>_<valeur>`.
- Détails comparés : `fmt`, `kind`, `path`, `dur`, `took`, `mem`, `res`, `takes`. `st` (l'étape où ça casse) n'existe que pour les plantages et reste dans les anciens compteurs.
- **Nouveaux champs, listes fermées** : `res` = `r720` | `r1080` | `r4k` (la plus grande prise) ; `takes` = `k2` | `k3` | `k4p`. Toute autre valeur est ignorée.
- Compteurs anonymes par jour, comme les autres : rien sur la personne ni sur la vidéo.
- **Tableau de bord v2**, onglet **« Exports et qualité »**, carte **« Exports qui plantent »** :
  - le taux de plantage (plantés ÷ plantés + réussis) selon l'appareil, la durée, la taille des prises, le nombre de prises, la mémoire, la méthode, le temps depuis le clic et le format ;
  - « peu de données » signalé sous 20 exports, et le pire groupe nommé ;
  - le filtre « appareil » s'applique, pas les autres.
- Les anciens chiffres (ancien tableau, `okDev`) ne changent pas.

## Pour App
- **Envoyer aussi `x` avec `export_ok`** : aujourd'hui l'app ne l'envoie qu'avec `export_fail` (`src/app.js`, `acctEvent('export_ok', { cat })`). Sans ça, la carte n'a pas de base pour comparer, sauf pour l'appareil. Même objet `x` que pour `export_fail` ; `st` est inutile pour un export réussi.
- Ajouter `res` (`r720` | `r1080` | `r4k`) et `takes` (`k2` | `k3` | `k4p`) dans `x`, pour `export_fail` comme pour `export_ok`.
- Taille : `x` doit rester petit. Le message entier est limité à 640 caractères, et les 9 champs en prennent environ 150.

## Tests
- Serveur : 165/165. Nouveau test : les plantages et les réussites comptés par appareil et par détail, `cancel` non compté, `res` et `takes`, les valeurs inventées refusées, le tableau, le filtre appareil.
- UI : `dashboard_v2_ui` 104/104 (la carte dans la démo et le vrai tableau, ordinateur et téléphone, et le choix « Taille des prises »).
- Depuis la mise en ligne seulement : les jours d'avant n'ont pas ces compteurs.
