Statut : EN COURS (diagnostic et maquettes ; rien de codé, en attente du propriétaire)

# Où on perd des gens entre la 1re prise et la vidéo (App & montage, 2/12, 21 h)

Demande du Chef (2/12, 20 h 43, point 2). Source : base D1, `step_visits` du 25/11 au 2/12, par visite unique.

| Après le choix du passage | Visites | Montage vu | Export lancé | Vidéo faite |
|---|---|---|---|---|
| 0 prise | 24 | 0 | 0 | 0 |
| 1 ou 2 prises | 32 | 22 | 12 | 10 |
| 3 prises et plus | 59 | 56 | 36 | 18 |

## Ce que ça dit
1. **24 personnes choisissent leur passage et ne filment jamais.** Pas de compteur pour savoir si c'est la caméra refusée, la peur de filmer, ou autre chose.
2. **1 → 3 prises : l'écran pousse à s'arrêter.** Après la 1re prise, « Continuer » devient le gros bouton bleu et « Filmer une prise » passe en blanc. Aucun objectif (« 3 prises ») n'est donné : seulement « plus tu en as, plus le montage est varié ».
3. **Avec 3 prises, 1 export sur 2 échoue (36 → 18), contre 10 sur 12 avec 1 ou 2 prises.** Plus de prises = plus de mémoire. Les plantages iPhone « temps réel » (1/12) et Android (2/12) sont corrigés ; il reste des plantages iPhone pendant les images, surtout sur les passages de plus de 60 s.
4. **Montage vu → export lancé (78 → 48).** L'export en un appui est en ligne depuis le 2/12 au matin : à relire le 5/12.

## Propositions (maquettes `docs/audit/maquettes/prises-export-2026-12-02/`)
- **P1. Un objectif clair : 3 prises** (`prises-avant-apres.png`). Trois ronds de progression (caméra et liste) ; après la 1re prise, la bulle de la mascotte « Belle prise ! Encore 2 et je coupe entre elles » avec un conseil (« un autre endroit ou un plan plus serré ») ; « Filmer la prise 2 » devient le bouton bleu, « Continuer avec 1 prise » un simple lien. Rien n'est bloqué. À 3 prises, « Continuer » redevient le bouton bleu.
- **P2. Passage de plus de 60 s sur téléphone** (`export-long.png`) : avant l'export, une feuille « Ton snippet fait 72 s » propose « Exporter 30 s » (le meilleur moment, choisi par Stalak) ou « Exporter les 72 s ». Moins de plantages, et des vidéos plus courtes (mieux regardées sur TikTok). Le choix reste à la personne.
- **P3. Compter le moment « 0 prise »** (comme les compteurs d'accueil) : caméra ouverte, caméra refusée, caméra fermée sans prise.

## Décisions du propriétaire (2/12, 21 h 05)
P1 (objectif 3 prises) et P3 (compter « aucune prise ») : démo d'abord. P2 (passage long) : pas pour l'instant.

## Démo de P1 (2/12, 21 h 40)
`docs/audit/maquettes/prises-export-2026-12-02/prises-3.mp4` (15 s, HyperFrames, source dans `demo-p1/`). Les prises 2 et 3 sont raccourcies (un appui = une prise) pour que la démo reste courte ; dans l'app on repasse par la caméra comme pour la 1re.

## P3, invisible à l'écran (rien à montrer en démo)
Compteurs une fois par visite, comme ceux de l'accueil : `take_cam_open` (caméra ouverte), `take_cam_denied` (caméra refusée ou impossible), `take_cam_none` (caméra fermée sans aucune prise), `take_import` (prise importée depuis la galerie). Ils diront pourquoi 24 personnes sur 115 choisissent leur passage sans jamais filmer. Comptes : 4 noms à ajouter côté serveur, comme `home_*`.
