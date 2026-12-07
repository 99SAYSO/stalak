# Suivi du nouvel accueil (point 10 de l'audit Marketing du 23/11)

But : savoir si le nouvel accueil et les nouvelles formules marchent mieux que les anciens. Relevé chaque lundi par le Chef de projet (lecture seule de la base : `daily_counts` et `visits`).

« Sons importés » et « exemples lancés » ne sont pas encore comptés dans la base : à ajouter par App si on veut les suivre.

| Période | Visites | Exports lancés | Exports réussis | Formules ouvertes | Paiement ouvert | Premiers paiements | Exports / 100 visites | Formules / 100 visites |
|---|---|---|---|---|---|---|---|---|
| **Avant** : 9 au 22/11 (14 jours) | 994 | 193 | 166 | 97 | 15 | 5 | 16,7 | 9,8 |
| **Après** : 23 au 29/11 (7 jours) | 786 | 97 | 76 | 84 | 19 | 5 | 9,7 | 10,7 |
| 30/11 au 6/12 (7 jours) | 622 | 119 | 85 | 88 | 20 | 6 | 13,7 | 14,1 |

Mises en ligne : écran d'app et formules le 23/11 à 0 h 30 ; accueil et Tarifs (Marketing) le 23/11 à 1 h 35.

Lecture du 30/11 (Chef) : par visite, les exports ont presque été divisés par 2 (16,7 → 9,7 pour 100 visites) ; les exports lancés baissent (19,4 → 12,3 pour 100 visites) et la réussite aussi (86 % → 78 %). Les formules ouvertes et les paiements ouverts montent (9,8 → 10,7 et 1,5 → 2,4 pour 100 visites). Enquête demandée à App : `docs/handoff/chef-exports-par-visite.md`.

Lecture du 7/12 (Chef, relevé automatique du lundi) : moins de visites (786 → 622, −21 %), mais chaque visite travaille plus : exports réussis 9,7 → 13,7 pour 100 visites, exports lancés 12,3 → 19,1, formules ouvertes 10,7 → 14,1, paiement ouvert 2,4 → 3,2. Ce qui baisse : la réussite des exports (78 % → 71 %, 30 échecs contre 19), surtout à cause des ordinateurs (0 → 8 échecs : 4 « encoder », 3 plantages, 5 packs, c'est le pack Creator Plus sur Mac corrigé le 6-7/12) ; l'iPhone reste stable (17 → 18 échecs, surtout à l'étape « frames »). Les 6 premiers paiements sont 1 paiement direct (Pro au mois) + 5 essais gratuits démarrés, comme les 5 de la semaine d'avant (1 paiement à 1 € + 4 essais) ; aucun essai n'est devenu payant cette semaine d'après la table `payments`.

Méthode (vérifiée sur la semaine du 23 au 29/11) : jours de la base (UTC, comme les lignes d'avant) ; visites = lignes de la table `visits` (786 retrouvé ; la somme des compteurs `fs:visit:*` donne 783 et 618, écart de 3 à 4 visites) ; exports, formules et paiement ouvert = `daily_counts` (`ev_export_start`, `ev_export_ok`, `ev_plans_open`, `ev_checkout_open`) ; premiers paiements = paiements `payments` en production d'origine « web » (montant 0 compris : un essai qui démarre). Les compteurs d'étapes `ev_step_*` n'existent en entier que depuis le 30/11 : pas de comparaison possible cette semaine (30/11-6/12 : chanson 196, prise 1 193, prise 3 125, passage 212, paroles 100, aperçu 165, export lancé 94, export réussi 69).
