# Compte rendu Comptes → Chef : suivi par projet (Sprint conversion) (07/12/2026)

Statut : PRÊT
Branche : `compte/suivi-projets` (partie de main du 7/12, `fe6fdbe`).
Demande : App (branche `app/sprint-conversion`, `docs/handoff/app-sprint-conversion.md`).
**Migration 0033 à lancer avant la mise en ligne** (n'efface rien, ne touche à aucune table existante) : `migrations/0033_funnel_projects.sql`.
Démo : https://compte-suivi-projets.stalak-site.pages.dev/admin-demo/#journey (fausses données, carte en bas de l'onglet Parcours)
Captures : `docs/handoff/compte-suivi-projets-ordinateur.png`, `docs/handoff/compte-suivi-projets-telephone.png`
Skills utilisés : `growth-engineering` (contrat d'événement, une étape comptée une fois, pas de doublon), `appsec-review` (adresse publique : rien sur la personne, limites), `dataviz` (carte lisible sur téléphone).

## Ce qui est fait
- **Deux nouvelles tables** (migration 0033). Le nom `projects` était déjà pris (les projets du cloud), d'où `funnel_*` :
  - `funnel_projects` : une ligne par projet — numéro au hasard (`pid`), jour de la première étape reçue, type d'appareil (ios / android / desktop, lu par le serveur), version de la page (`av`), heure.
  - `funnel_steps` : une ligne par projet et par étape, **la première heure seulement** (une étape renvoyée ne compte pas deux fois).
  - Rien d'autre : pas de compte, pas d'e-mail, pas de nom de son, pas d'adresse IP. Effacé après 90 jours (comme les visites).
- **L'adresse pour l'app : `POST /api/project-step`** (format ci-dessous). Limite : 400 étapes par heure et par connexion. Mauvais numéro ou étape inconnue → refusé (400).
- **La lecture pour le Chef : `GET /api/admin/projects?days=30`** (1 à 60 jours, `&dev=ios|android|desktop` pour un seul appareil) : par jour du projet, combien de projets commencés et combien arrivés à chaque étape, plus le total et la répartition par appareil.
- **Une carte dans le tableau v2**, onglet Parcours, en bas : « Projets : du son à l'export (30 j) » — les 8 étapes, combien de projets, la part sur les projets commencés, les perdus depuis l'étape d'avant, la marche qui perd le plus ; « Jour par jour » en dessous.
- **Les compteurs déjà en place ne bougent pas** (`sync_done`, `preview_auto`, `export_light_offer`, `export_light_ok`, `recap_*`, `export_ask*`, `step_*`…) : un test le vérifie.
- **Coût D1** : 2 écritures par étape, aucune lecture ; la lecture du Chef passe par l'index du jour (test : pas de lecture de toute la table, ni pour la lecture ni pour l'effacement des vieux projets).

## Pour App : l'adresse et le format
```
POST /api/project-step
Content-Type: application/json
{ "pid": "<numéro du projet>", "step": "<étape>", "av": "<version de la page, facultatif>" }
```
- `pid` : 16 à 40 caractères parmi lettres, chiffres, `-` et `_` (même règle que `vid`), tiré au hasard sur le téléphone **une fois par vidéo commencée**, gardé avec le projet.
- `step` (une étape par appel) :

| Étape | `step` |
|---|---|
| son choisi | `song` |
| passage choisi | `part` |
| prise 1 | `take1` |
| prise 2 | `take2` |
| synchro finie | `sync_done` |
| aperçu vu | `preview` |
| export lancé | `export_start` |
| export réussi | `export_ok` |

- Réponse : `{ ok: true }` (avec `new: true` si c'est la première étape du projet), ou `{ ok: true, again: true }` si cette étape était déjà comptée pour ce projet. Envoyer plusieurs fois la même étape est donc sans risque.
- L'heure est celle du serveur à la réception. Le jour du projet = jour (UTC) de la première étape reçue.
- Pas besoin d'être connecté ; aucune donnée sur la personne à envoyer.

## Tests
- Serveur : `node tests/backend/run.mjs` → 172/172 (nouveau test « suivi par projet (7/12, Sprint conversion) »).
- Tableau v2 : `python3 tests/ui/dashboard_v2_ui.py` → 114/114 (carte présente en vrai et en démo, ordinateur et téléphone).

## À faire par le Chef
1. Lancer la migration 0033 (avant la mise en ligne ; avant elle, l'adresse répond une erreur).
2. Intégrer `compte/suivi-projets`, puis dire à App que l'adresse est en ligne.
