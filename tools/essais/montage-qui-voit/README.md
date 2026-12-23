# Essai « un montage qui voit » (22/12/2026) — Statut : EN COURS, rien dans l'appli

Demande du propriétaire : point 1 du tour de Stalak du 22/12. Scripts d'essai (chemins `/tmp/w` à adapter), pas du code de l'appli.

- `mesure.html` / `mesure.cjs` : 10 images/s, détecteur BlazeFace (0,23 Mo) puis Face Landmarker (3,8 Mo) sur un gros plan du visage, dans Chromium (MediaPipe tasks-vision 1.5.0).
- `lab.py` : bouche visible = repères trouvés ET bas du visage ressemblant à celui des images claires de la même prise (sans couleur de peau). Contient aussi mes repères faits à l'œil (5 images/s, prises 2 et 3).
- `plan.py` (WQ=2) : choisit prises et coupes sur les temps, avec le même nombre de coupes que l'appli et les deux grandes prises équilibrées.
- `app.cjs` : les montages de l'appli actuelle (graines 1 à 60). `ov.py` : la vidéo de comparaison.

Résultats, comptés avec les repères faits à l'œil : version 1, bouche cachée 30 % → 20 % du temps, coupes qui tombent sur une bouche cachée 3 → 0, 9 coupes des deux côtés. Sur 60 graines : 27 % → 19 % en moyenne, mieux sur 57, égal sur 2, moins bien sur 1. Les deux grandes prises sont cachées en même temps environ 10 % du temps.
Détecteur : 30 images cachées sur 34 reconnues, 64 claires sur 68 (réglé sur ces mêmes prises, images ambiguës exclues).

Limites : une seule personne, une seule chanson ; Safari iPhone non testé ; moteur WASM de 13,8 Mo avant compression ; « Régénérer » varie moins (10 montages différents sur 30 à nombre de coupes égal). La segmentation (16 Mo) a été essayée et abandonnée : elle ne distingue pas la main du visage.
