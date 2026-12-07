# Compte rendu Comptes → Chef : incident D1 du 4/12 (trop de lignes lues)

Statut : PRÊT — **à intégrer en priorité**
Branche : `compte/d1-lectures` (partie de main du 4/12, `2c88a26`).
**Migration 0031 à lancer avant la mise en ligne** (n'efface rien) : `migrations/0031_dash_cache.sql`.

## La cause (mesurée sur la vraie base)
- `visits` n'a que 3 203 lignes. Mais **chaque ouverture du tableau v2 relisait toutes les visites depuis le 31/10 environ 15 fois** : par exemple, la requête des versions lit 6 232 lignes à chaque fois. Avec chaque changement de période ou de filtre (qui recharge), cela fait environ 25 000 lignes par chargement. Les 1,85 M de lignes de cette seule requête correspondent à environ 300 chargements dans la journée.
- **Pas de boucle dans la page v2** : elle ne redemande jamais rien toute seule (pas de minuterie). Les chargements venaient des ouvertures et des changements de filtres.
- **L'ancien tableau (`/admin/v1/`)** demandait « qui est là » **toutes les 10 secondes, même dans un onglet caché** : environ 160 lignes à chaque fois, soit environ 1,4 M de lignes par jour si un onglet reste ouvert.

## Ce qui est fait
1. **Résumé par jour, gardé** (`dash2.js`, nouvelle table `dash_days`) :
   - chaque jour terminé depuis plus de 2 h est résumé **une seule fois**, à partir de ses propres lignes, puis gardé ;
   - aujourd'hui est refait au plus une fois par minute ;
   - une ouverture lit les résumés (≈ 35 lignes aujourd'hui, 120 au plus), les lignes du jour, et l'argent (comptes, abonnements, paiements : petites tables) ;
   - les filtres et les découpages se font sur les résumés, et **les chiffres sont les mêmes** : le test le vérifie en refaisant tout à partir des lignes ;
   - le résumé ne contient que des totaux par (source, pays, appareil, langue, version) : rien sur une visite ni sur une personne.
2. **Index** (migration 0031) :
   - `visits(day, last_at)` : « qui est là » ne lit plus que les visites des 2 dernières minutes ;
   - `step_visits(day, step)`.

   Pas d'index sur les colonnes groupées : D1 compterait quand même chaque ligne de l'index lue. C'est le résumé par jour qui règle le problème.
3. **Ancien tableau** :
   - « qui est là » toutes les 10 s quand la page est vue, toutes les 60 s dans un onglet caché (il continue de dire « je suis là » pour le chat) ;
   - les chiffres se rafraîchissent toutes les 15 min au lieu de 5, et seulement si la page est vue ;
   - le graphique « en direct » de Google ne tourne plus dans un onglet caché (c'était déjà le cas).
4. **Test de coût** :
   - 6 000 fausses visites sur 40 jours ;
   - 1re ouverture : 31 570 lignes lues, une seule fois après la mise en ligne, le temps de résumer chaque jour ;
   - ouvertures suivantes, avec d'autres périodes et filtres : **35 lignes au plus**, contre environ 90 000 avant ;
   - aucune requête sur tous les jours de `visits`, `step_visits` ou `video_counts` ;
   - mêmes chiffres qu'en recalculant tout ;
   - pas de minuterie dans la page v2.

## Après la mise en ligne
- La 1re ouverture du tableau résume tous les jours depuis le 31/10 : environ 5 fois la table `visits`, donc environ 16 000 lignes, une seule fois.
- Ensuite, chaque ouverture lit quelques centaines de lignes au plus.
- À surveiller dans D1 → Metrics le lendemain : les lignes lues par jour devraient tomber bien sous 100 000.

## Tests
- Serveur : 169/169 (dont le nouveau test de coût ; le test v2 du 3/12 efface le résumé du jour avant sa dernière vérification).
- UI : `dashboard_v2_ui` 104/104, `analytics_ui` 76/76 (ancien tableau).
