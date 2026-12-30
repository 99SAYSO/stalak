# Le mode Clip, retiré de Stalak le 30/12/2026

Demande du propriétaire (30/12, 14 h 11) : « le truc clip, il faudrait l'enlever de stalak parce que c'est pas carré encore ». Le clip entier deviendra peut-être un site à part, « Stalak Clip ». Donc **le programme est gardé, seulement caché**.

## Où est le code
- Dernière version avec le clip visible : commit `6253651` (`v11`).
- Le montage 16:9 du morceau entier est toujours dans `src/app.js` (chercher `isClip`, `kind === 'clip'`), avec ses textes `cl.*` et le bouton `#kindSeg` dans `src/markup.html`.
- `CLIP_UNTIL` (`src/app.js`, juste avant `can()`) commande tout : avant cette date, seules les personnes abonnées voient « Clip », dans l'ancienne version (`/v1/`). Après, plus personne. `0` = plus personne tout de suite. Une date lointaine = de nouveau proposé aux abonnés.
- Les deux pages de vente : `docs/clip/pages/` (redirigées par `site_src/_redirects`).
- Les 5 avis qui parlent du clip : `site_src/avis.json`, clé `masque` (non affichés, toujours comptés dans la note).
- Compteurs, droits côté serveur (`entitlements.js`) et tableau de bord : inchangés.

## Après le 1er février 2027
Enlever `functions/_lib/clipmail.js` (et son appel dans `router.js`), et la phrase sur le 31 janvier dans `functions/_lib/help-guide.js`, `site_src/terms.html` et `site_src/fr/conditions.html`.
