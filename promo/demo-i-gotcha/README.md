# Démo « I gotcha » (5/12/2026) — version 2 : 17,6 s, 9:16, anglais (voix accélérée ×1,25, vidéos en cartes qui bougent, mascotte qui se déplace)

Vidéo de démo de Stalak pour TikTok et Discord. Script validé par le propriétaire (5/12, 1 h 16), mascotte validée (1 h 32), voix « Gamin 3 » choisie (1 h 37). Fiche Studio : `videos/demo-stalak-30s`.

- `template.tpl` + `gen.py` → `index.html` (HyperFrames). `timing.json` : mots de la voix (faster-whisper) et ouverture de la bouche (niveau de la voix, image par image).
- `assets/mascot/` : 5 expressions × bouche ouverte / fermée, faites avec ChatGPT d'après la planche officielle, détourées.
- `assets/vo/` : la voix (Flora, Gemini 3.1 Flash TTS, voix Zephyr, « petit gamin effronté de dessin animé »), générée une seule fois, coupée en répliques.
- Pas dans le dépôt (trop lourds, gardés chez le propriétaire) : les 3 prises de la fille (snaptik_*) et la capture d'écran d'iPhone ; `assets/media/` se refait avec les commandes de `gen.py` (voir l'en-tête de la fiche).
- Le snippet montré est le vrai export Stalak de la capture (1:22 → 1:44), coupé au-dessus du filigrane jusqu'à la présentation de Stalak.
- Mixage : son du morceau (prise 1 calée sur l'export, décalage 1,191 s mesuré par corrélation), voix compressée, bruitages HyperFrames.
- Fichiers finaux : `Documents/STALAK VIDEO TIKTOK/demo/final` (HD 11 Mbit/s pour TikTok, version légère, miniature).
