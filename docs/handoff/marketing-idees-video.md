# Compte rendu : marketing/idees-video (3/12/2026)

Statut : PRÊT (fichier seulement, à relire par le propriétaire avant qu'App le branche)

## Résumé
30 idées de vidéos courtes pour la case « Video idea of the day » de l'accueil de l'app (maquette `docs/audit/maquettes/compte-accueil-2026-12-03/m.html`) : `docs/marketing/idees-video/video-ideas.json`.
- En anglais (marché US), pour des rappeurs underground, 1 ou 2 phrases chacune.
- Toutes faisables avec Stalak en **2 prises (20 idées) ou 3 prises (10 idées)**, coupées sur le rythme.
- **Aucune promesse de résultat** (vérifié : ni « viral », ni « blow up », ni abonnés), aucun artiste, marque ou appli citée.
- Sécurité : « parked car » et « never film while driving », « where it's safe and legal to film » pour la rue.
- Chaque idée a : `id` (stable, pour savoir laquelle a été montrée), `text`, `takes` (2 ou 3), `tags` (lieu, lumière, tenue, cadrage, histoire, effets…) et `plan` (la formule la plus basse qui peut la faire).
- `plan` : 26 idées `free`, 3 `pro` (mode clip 16:9, flash sur les coupes, ralenti à la fin), 1 `creator` (packs). **À confirmer par App** : flash et ralenti sont-ils des effets premium ? Sinon, passer `flash-cut` et `slow-mo-end` en `free`.

## Pour App
- Montrer une idée par jour (par exemple l'idée n° (jour de l'année modulo 30)), en filtrant par `plan` selon la formule de l'utilisateur, ou montrer une idée `pro` comme raison de passer Pro.
- La petite phrase de la maquette (« An idea, not a rule: from Stalak’s list of video ideas. ») reste juste.

## Pour le propriétaire
Relire les 30 phrases ; dire celles à enlever ou changer.

Skills utilisés : `copywriting`, `reels-scripting`.
