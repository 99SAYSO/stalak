Statut : EN COURS (diagnostic et propositions ; maquette à valider avant de coder)

# Où on perd des gens dans l'app (25/11 au 2/12) — App & montage, 2/12

Demande du Chef (2/12 19 h 05, point 4). Sources : base D1 (`step_visits` par visite, `daily_counts`, `visits`), Clarity (agrégats du 25/11 au 2/12 dans `clarity_snapshots`).

## Le parcours, par visite unique (770 visites)
| Étape | iPhone | Android | Ordinateur | Total |
|---|---|---|---|---|
| Passage choisi (éditeur ouvert avec son son) | 82 | 9 | 6 | 97 |
| 1re prise | 74 | 9 | 6 | 89 |
| 3 prises | 47 | 4 | 6 | 57 |
| Son propre montage vu (aperçu) | 62 | 8 | 6 | 76 |
| Export lancé | 38 | 5 | 3 | 46 |
| Vidéo faite | 25 | 1 | 1 | 27 |

## Ce que ça dit
1. **Visite → éditeur (770 → 97).** L'accueil est la page d'arrivée (212 sessions Clarity sur 266). Sur téléphone, il ne montre **aucune vraie vidéo** faite avec Stalak (la vidéo d'exemple `/demo/edit.mp4` existe mais n'est pas affichée sur téléphone), et le seul bouton demande d'avoir **déjà son son en fichier** sur le téléphone. 13 à 20 % des sessions sur l'accueil mobile ont un « clic mort ». **On ne compte pas** l'appui sur « Choisir mon son », le choix dans « Où est ton son ? », ni l'ouverture de l'exemple : impossible de dire si les gens n'appuient pas ou s'ils ne trouvent pas leur son.
2. **« 3 prises » n'est pas une marche obligatoire.** 76 voient leur propre montage alors que 57 seulement ont 3 prises : on peut monter avec 1 ou 2 prises. La vraie perte est 89 → 76 (−15 %), pas −42 %.
3. **Montage vu → export lancé (76 → 46, −39 %).** Corrigé ce matin (export en un appui sur téléphone, 4 personnes sur 10 ne trouvaient pas le vrai bouton). Trop tôt pour mesurer : à relire le 5/12.
4. **Export lancé → vidéo (46 → 27, −41 %).** En 8 jours : 124 exports, 30 échecs, dont **22 plantages** (onglet fermé). Corrigés : iPhone « temps réel » (2/12 matin), Android (`app/export-android`). Reste : des plantages iPhone avec WebCodecs pendant les images, environ 1 par jour, presque tous sur des passages de plus de 60 s.

## Propositions (aucune n'est codée)
- **A. Montrer un vrai snippet sur l'accueil du téléphone** (maquette : `docs/audit/maquettes/parcours-2026-12-02/accueil-snippet-avant-apres.png`) : la vidéo d'exemple tourne en boucle, sans son, à la place de la grande mascotte ; la note passe dans l'étiquette ; la mascotte reste en petit. Un seul bouton principal, inchangé.
- **B. Compter ce qui manque** (App + Comptes, liste fermée côté serveur) : appui sur « Choisir mon son », choix dans « Où est ton son ? », sélecteur fermé sans fichier, « Voir un exemple ». Sans ça, on devine.
- **C. Passage de plus de 60 s sur téléphone** : avant l'export, proposer de le couper à 30–45 s (« TikTok garde mieux 30 s »), en gardant le choix. Moins de plantages, et des vidéos plus courtes. Maquette à faire si le propriétaire est d'accord.
- **D. Mesurer le chemin des exports réussis** (`path` aussi sur `export_ok`, Comptes) pour vérifier que les corrections iPhone et Android tiennent.

## Suite (2/12, 20 h 30) — retours du propriétaire
- **B est fait** : branche `app/compteurs-accueil` (PRÊT).
- Le propriétaire veut **essayer plusieurs écrans d'accueil et garder celui qui convertit le mieux**. Ses idées : la mascotte qui pointe « Choose my song » avec une bulle (« clique ici pour créer ton premier snippet ») ; l'idée A, mais avec **son propre dernier snippet** à la place de la vidéo d'exemple dès qu'il en a fait un.
- 5 maquettes (croquis sur le vrai écran, iPhone 12, anglais) : `docs/audit/maquettes/parcours-2026-12-02/accueils-5-maquettes.png`. 1 la mascotte guide ; 2 un vrai snippet (1re visite) ; 3 ton dernier snippet (retour) ; 4 avant / après (3 prises → 1 snippet) ; 5 snippet + mascotte qui guide.
- Pour comparer : un test A/B (chaque visiteur voit une version au hasard, toujours la même), mesuré avec `home_song` puis `step_song`. Avec ~95 visites par jour, 2 versions à la fois, environ 2 semaines. Rien n'est codé : choix du propriétaire d'abord, puis démo HyperFrames.

## Démo animée de la version 5 (2/12, 20 h 15)
Le propriétaire a dit « oui » au test « version d'aujourd'hui contre la 5 ». Démo HyperFrames : `docs/audit/maquettes/parcours-2026-12-02/accueil-v5.mp4` (8 s, source dans `demo-v5/`, les images de la vidéo d'exemple viennent de `public/demo/edit.mp4`). En attente de son « ok » avant de coder la version 5 et le tirage A/B.
