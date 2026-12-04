# Compte rendu Comptes → Chef : test des badges stable (04/12/2026)

Statut : PRÊT
Branche : `compte/test-badges-stable` (partie de main du 4/12, `6bf256f`). Seul le fichier de tests change : aucun code de Stalak, pas de migration.

## Le problème
- Le test « badges 2/12 : POST /api/badges/drop » tirait les badges au vrai hasard.
- Dans le test, le compte gratuit passe à Pro, puis continue à exporter : selon le hasard, il gagnait parfois un badge « nouveau » de plus que ce que la vérification attendait (`7 !== 6` le 4/12, `8 !== 7` le 3/12).

## La correction
1. **Tirage à graine fixe** : pendant ce test seulement, le hasard (`crypto.getRandomValues`, d'où vient le tirage des badges) est remplacé par une suite fixée à l'avance. Le vrai hasard est remis à la fin du test, même en cas d'échec.
2. **Vérification juste** : « nouveaux badges » = badges dans les collections − badges récupérés en passant Pro, au lieu de compter seulement les badges du compte Pro.

## Tests
- Serveur : 165/165, **12 fois de suite** sans échec.

## À savoir pour la fusion
- `compte/accueil-exports-semaine` (en cours) contient la même correction.
- Si cette branche-ci part d'abord, la fusion de l'autre aura un conflit sur ce test : garder la version de main, c'est la même.
