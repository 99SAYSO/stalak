# Compte rendu : la question à l'export fait-elle perdre des ouvertures de formules ? (`app/formules-ouvertes`)

Statut : PRÊT pour les compteurs seuls (invisibles, aucune migration). Décision du propriétaire du 15/12 à 8 h 03 : « on attend le 21/12 » ; aucune correction visible avant le relevé du 21/12.

Demande : relevé du Chef du 14/12 (`docs/marketing/SUIVI_ACCUEIL.md`). Branche partie de main `6ef36a1`.

## Réponse courte

Non : la question à l'export (écran 8) ne remplace pas l'ouverture des formules. Les ouvertures « filigrane » ont monté. La baisse vient d'autres portes vers Pro, qui ne sont plus sur le chemin du téléphone depuis le sprint. En revanche, l'écran 8 lui-même ne vend presque rien.

Les volumes sont petits (50 à 90 ouvertures par semaine) : ce sont des tendances, pas des preuves.

## Les chiffres (base en lecture seule, jours UTC)

Formules ouvertes, par raison :

| Raison | 30/11 au 6/12 | 7 au 13/12 | Écart |
|---|---|---|---|
| Filigrane (`wm`) | 8 | 14 | +6 |
| Menu | 25 | 16 | −9 |
| Mode Clip | 13 | 2 | −11 |
| Paroles | 13 | 6 | −7 |
| Autre | 12 | 2 | −10 |
| Compte | 8 | 3 | −5 |
| Lien | 5 | 2 | −3 |
| Pack, cloud, texte, tarifs | 4 | 5 | +1 |
| **Total** | **88** | **50** | **−38** |

Écran 8, du 8 au 13/12 : montré 122 fois ; « gratuit » 110 ; « Get Pro » 1 ; 11 sans choix (flèche retour ou « View all plans », pas distingués jusqu'ici).

Avec l'offre à 1 € sur l'écran 8, les 14 et 15/12 (relevé du 15/12 à 8 h) : montrée 14 fois, 0 appui. Fin d'export : montrée 8 fois, 1 appui. Fenêtre Pro : montrée 5 fois, 1 appui. Deux paiements le 15/12.

Les exports ne souffrent pas de la question : exports lancés par aperçu 57 % → 56 % (94 sur 165, puis 100 sur 178).

## D'où vient la baisse

- **Paroles (−7), vérifié en comparant les deux versions sur un téléphone simulé** : avant le sprint, tout le monde passait par l'étape « Lyrics on screen? », dont la première carte était « Automatic · PRO ». Depuis le 8/12, les paroles sont dans un panneau du montage (décision du 7/12), et « Write them for me · PRO » y est le second bouton. `ev_step_lyrics` : 100 → 6.
- **Mode Clip (−11)** : `ev_clip_open` passe de 16 à 2. Cause non trouvée : le choix Snippet / Clip est caché à l'étape 1 du téléphone dans les deux versions.
- **Autre (−10)** : hypothèse, l'onglet Stats retiré de la barre du bas le 7/12 (sa connexion TikTok ouvrait les formules en « autre »). Non vérifié.
- **Menu, compte, lien (−17)** : pas d'explication ; la pilule « Stalak Pro » de l'accueil est toujours là.
- **Paiements ouverts (20 → 6)** : la part des formules ouvertes qui va au paiement passe de 23 % à 12 %, dès les 7-9/12, avant la fin de l'essai le 10/12. Le 2/12 pèse 9 des 20 à lui seul.

## Ce qui est fait sur la branche (rien de visible)

- `export_ask_plans` : appui sur « View all plans » de l'écran 8. Jusqu'ici, il comptait comme une ouverture « filigrane ».
- `export_ask_back` : écran 8 quitté par sa flèche.
- Raison `offer1` : le bouton de l'offre à 1 € comptait dans « autre ».

Fichiers : `src/sprint.js`, `functions/_lib/metrics.js`. Tests : serveur 174/174, offre1_partout 52/52.

## Corrections possibles (au choix du propriétaire, maquette d'abord)

1. Écran 8 : remplacer la liste de coches de la carte Pro par sa propre vidéo avec et sans le logo, comme sur l'écran de fin, là où les gens appuient.
2. Écran 8 retiré pour le gratuit : l'export part tout de suite, la vente se fait après la vidéo (fin d'export et fenêtre Pro). Revient sur un écran validé le 8/12.
3. Attendre le relevé du 21/12 : l'offre à 1 € n'est sur l'écran 8 que depuis le 14/12.

## Décision (15/12, 8 h 03)

Le propriétaire choisit l'option 3 : on attend le relevé du 21/12 avant de changer l'écran 8. Pour que ce relevé dise ce qui se passe sur l'écran 8, les trois compteurs de cette branche doivent être en ligne avant. Ils sont invisibles et ne changent rien pour les utilisateurs.

À regarder le 21/12 :
- écran 8 : `ev_export_ask`, `_free`, `_pro`, `_plans`, `_back`, `ev_of1_shown_ask` / `ev_of1_go_ask` ;
- comparaison des trois endroits de l'offre à 1 € : `ev_of1_*` ask / done / pop ;
- formules ouvertes par raison (`ev_plans_why_*`, avec `offer1` à part) et paiements ouverts.
