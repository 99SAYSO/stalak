Statut : PRÊT

# Écran de connexion et de création de compte : vivant (App & montage, 2/12)

Demande : `docs/handoff/chef-connexion-vivante.md`. Branche `app/connexion-vivante`, partie de `app/filigranes-formules` : **à mettre en ligne après les 4 branches badges** (elle en a besoin pour les images des badges).
Démo validée par le propriétaire (« ok », 2/12 18 h 36) : `docs/audit/maquettes/connexion-vivante-2026-12-02/connexion-vivante-v2.mp4`.

## Ce qui change (téléphone seulement, l'ordinateur ne change pas)

1. **La scène vit tout le temps** : la neige tombe, les rayons tournent doucement, une goutte tombe d'un stalactite de temps en temps, la mascotte respire et fait coucou.
2. **6 badges tournent autour de la mascotte**, comme un manège (devant elle en bas, derrière elle en haut).
3. **La bulle répond à la saisie** : « Je t'écoute… », puis « Il manque le @ » (champ orange, seulement après une pause) ou « Parfait ! » (champ vert avec une coche). Les visages viennent des emojis Stalak, dans la bulle.
4. **Pendant la saisie**, il ne reste que la scène, le champ et le bouton. La scène garde toute la largeur et raccourcit si le clavier prend la place (pas de vide). Tout ralentit.
5. **« Continuer »** brille de temps en temps ; au toucher, la glace craque et éclate, la mascotte saute, les badges font un tour rapide.
6. **Sous le formulaire** : « ★ 4,7/5 · déjà N vidéos montées avec Stalak » (la note vient des avis de la page, N de `/api/stats/exports`), et une phrase prise mot pour mot dans un vrai avis, qui change toutes les 3,6 s.
7. **Titres** : « Crée ton compte, garde tes badges » avec ses 3 lignes pour créer un compte ; « Content de te revoir » pour se connecter.
8. **« Réduire les animations »** : rien ne bouge, les badges sont posés autour de la mascotte, la bulle répond quand même, pas d'éclat.

## 5 points à connaître avant la mise en ligne

1. **Les 3 lignes promettent plus que le compte gratuit.** « Tes montages sur tous tes appareils » = sauvegarde en ligne, qui est dans Creator Plus. « Les badges que tu drop, gardés » = Pro (en gratuit : 24 h pour passer Pro). « Ton historique d'exports » : je n'ai pas trouvé cette fonction dans l'app. Ce sont les textes de la demande, je les ai gardés tels quels, mais **le propriétaire et Marketing doivent les confirmer ou les changer** (Juridique à prévenir). Pour compenser un peu, la phrase « Pas besoin de compte pour faire tes vidéos… » revient dès que le mot de passe s'affiche.
2. **Quelqu'un qui n'a jamais eu de compte sur son téléphone arrive maintenant sur « Créer un compte »** (avant : « Se connecter »). C'est l'écran de la démo validée. Quelqu'un qui a déjà eu un compte ici arrive sur « Se connecter ». Une ligne dans `apGo` (`src/app.js`), téléphone seulement.
3. **Après « Continuer », c'est le mot de passe qui arrive**, pas le code par e-mail comme dans la démo : les règles des comptes ne changent pas (le code vient après « Créer mon compte »).
4. **Les 3 images de la mascotte en entier** (elle regarde le champ, pouce levé, choquée) ne sont pas encore faites : en attendant, l'expression est dans la bulle.
5. **Pas vérifié sur un vrai iPhone.** Le clavier est imité dans le test par un écran court. À essayer sur l'aperçu avant la mise en ligne : `https://app-connexion-vivante.stalak-site.pages.dev`.

## Textes nouveaux ou changés (à relire par Marketing, FR et EN)

Dans `src/mobile2.js` : `lg.up` (« Crée ton compte, garde tes badges » / « Sign up, keep your badges »), `lg.in` (« Content de te revoir » / « Good to see you again »), `lg.inS` (« Retrouve tes montages et tes badges. » / « Find your edits and your badges. »), `lg.w1` à `lg.w3` (les 3 lignes), `lg.bListen`, `lg.bAt`, `lg.bOk`, `lg.bGo` (bulles), `lg.vids`.

## Fichiers

- `src/mobile2.js` : tout l'écran (partie « 1. the sign-in »). Animations avec GSAP, comme le reste de l'app mobile.
- `src/app.js` : `StalakM.badges()` et `StalakM.proof()` (lecture seule), et la ligne de `apGo` du point 2.
- `tests/ui/connexion_vivante_ui.py` (nouveau), `tests/ui/refonte_mobile2_ui.py` (titres mis à jour).

## Tests

- `connexion_vivante_ui` : 39/39 (iPhone 12, FR et EN, et « moins d'animations »).
- `refonte_mobile2_ui` : 65/65. `refonte_mobile_ui` : 102/102. `achat_ui` : 26/26. `plans_ui` : 39/39.
- `gallery_ui` s'arrête sur une attente (`#clEmpty`) : pareil avant mes changements, ce n'est pas cette branche.
- `public/index.html` : 373 508 octets (limite 400 000). `mobile2` : 91 Ko (71 Ko avant), chargé seulement sur téléphone.

## Historique de la démo

- v1 (2/12 matin) : refusée. Badges figés, vide bleu quand le clavier s'ouvre, liste collée au champ.
- v2 (2/12, 18 h 30) : badges en manège, scène pleine largeur, espacement refait. Validée.
