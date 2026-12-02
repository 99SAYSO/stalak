Statut : EN COURS (démo vidéo à valider par le propriétaire ; aucun code de l'app changé)

# Branche `app/connexion-vivante` : l'écran de connexion et de création de compte, vivant

Demande : `docs/handoff/chef-connexion-vivante.md` (2/12). Partie de `app/filigranes-formules` (`6c7fbd8`), pour avoir les badges.

## La démo (HyperFrames, iPhone 9:16, 14,5 s)
- Vidéo : `docs/audit/maquettes/connexion-vivante-2026-12-02/connexion-vivante.mp4`.
- Source : `src/index.html` du même dossier. Rendu avec `npx hyperframes render`.
- Planche contact : `planche.jpg`.

Ce qu'on voit :
1. **La scène vit** :
   - neige qui tombe vraiment, rayons de lumière qui tournent lentement, halo qui respire ;
   - une goutte tombe d'un stalactite (vers 2 s et 9,6 s) ;
   - la mascotte respire et se balance pour faire coucou.
2. **Les badges** (glace, dollars, lunettes, spirale, couronne, grillz) flottent autour de la mascotte comme des stickers.
   - Titre : « Crée ton compte, **garde tes badges** ».
   - 3 lignes avec icône : tes montages sur tous tes appareils · les badges que tu drop, gardés · ton historique d'exports.
3. **La mascotte réagit à la saisie** :
   - au toucher du champ, le clavier monte et la page fait de la place : la scène rapetisse en haut, le champ et le bouton restent visibles, les badges s'effacent, tout se calme ;
   - bulle « Je t'écoute… » ;
   - une adresse sans @ donne un champ orange et la bulle « Il manque le @ » (avec la tête choquée), et la mascotte sursaute ;
   - une fois le @ ajouté : champ vert, coche, bulle « Parfait ! » et un petit saut.
4. **Le bouton « Continuer »** brille de temps en temps. Au toucher, la glace craque puis éclate en éclats, la mascotte saute (« C'est parti ! »), et l'écran du code arrive sans coupure (« Le code arrive ! »).
5. **La ligne de confiance** sous le bouton : « ★ 4,7/5 · déjà 381 vidéos montées avec Stalak » (vrai total au 2/12), avec de vrais avis (`site_src/avis.json`) qui défilent tout seuls.

## Ce qui reste à décider avec le propriétaire
- **Les expressions de la mascotte** :
  - dans la démo, le corps garde la pose « coucou » (la planche officielle, détourée) ; l'expression est dans la bulle (visages « focus », « shock », « cool » des emojis Stalak) ;
  - pour la version finale, il faut la mascotte en entier qui regarde le champ, qui lève le pouce et qui est choquée : 3 images ChatGPT d'après la planche, bien détourées (règle « Mes goûts »), à faire par le propriétaire.
- **Les textes** : nouveaux textes en FR dans la démo, à faire relire par Marketing pour l'anglais (« Sign up, keep your badges »…).
- **La connexion d'un compte existant** : même scène, titre « Content de te revoir » (pas montré dans la démo).
- **« Réduire les animations »** : version calme (neige immobile, rien ne bouge, la bulle change seulement de texte).

## Skills utilisés
- `stalak-da` (« Mes goûts » relus) ;
- `motion-design` (ease-out pour ce qui arrive, transform et opacity) ;
- `planche-contact` (planche relue : 30 images, rien de coupé ni de masqué) ;
- HyperFrames (rendu).

## Version 2 de la démo (2/12, 18 h 30) — retours du propriétaire

Fichier : `docs/audit/maquettes/connexion-vivante-2026-12-02/connexion-vivante-v2.mp4` (source dans `src/index.html`).

Ses trois remarques sur la version 1, et ce qui a changé :

1. « Les filigranes sont juste autour sans bouger » → les 6 badges tournent en permanence autour de la mascotte, comme un manège : ils passent devant elle en bas et derrière elle en haut. Ils ralentissent pendant la saisie et font un tour rapide quand la glace éclate.
2. « Quand on écrit, la page monte et rétrécit, ça laisse du vide bleu » → la scène ne rétrécit plus : elle garde toute la largeur. Seuls le champ et le bouton montent juste sous la scène, au-dessus du clavier.
3. « Ça se touche, c'est mal espacé » (liste collée au champ e-mail) → mise en page refaite : 46 px entre la liste et le champ, des écarts réguliers partout, et une place réservée pour le message d'erreur (le bouton ne saute plus).

Toujours en attente du « ok » du propriétaire avant de coder.
