Statut : PRÊT
Branche : app/accueil-leger

# App & montage → Chef de projet : accueil connecté allégé, le produit dès le lobby (05/12/2026)

Demande du propriétaire (5/12, 13 h), maquette « D2 » validée par lui à 13 h 28.

- **Petit guide** : plus de croix sur la bulle de l'accueil (connecté et non connecté). Le guide se ferme toujours depuis les
  bulles de l'éditeur et se relance depuis l'aide.
- **Accueil d'un compte, sur téléphone** (`src/app.js` `lobUi()`, `src/mobile.css` bloc « lobby ») : il ne reste que
  « Salut … », la pastille de la formule, le lobby et un gros bouton jaune « Créer mon snippet » (s'enfonce au toucher, glaçons).
  Retirés : sous-titre, texte de la carte, « Voir un exemple », « Reprendre ton dernier montage », la liste des montages, et les
  cartes `#hb2` (semaine, badges, idée du jour ; `HB2_LIGHT`).
- **Lobby** : un snippet joue au milieu, deux prises sur les côtés, muets, en boucle, jamais rognés (`object-fit: contain`),
  sans chevauchement ni débordement.
  - rien fait encore sur ce téléphone : l'exemple du propriétaire (`/demo/edit.mp4`, `/demo/example/take2.mp4`, `take3.mp4`) ;
  - après le premier snippet : la dernière vidéo exportée (gardée dans le téléphone à la fin de l'export, `lobKeep()`, clé
    `lastOut` du magasin local `stalak-local`, 80 Mo au plus) et les prises du dernier projet gardé dans le téléphone.
  - rien n'est envoyé à un serveur ; les vidéos s'arrêtent et sont libérées dès que l'éditeur s'ouvre ;
  - une vidéo de plus de 80 Mo, ou « réduire les animations » : image fixe.
- Pas de migration, pas de changement côté serveur.

À vérifier sur un vrai iPhone avant de publier : trois vidéos de l'utilisateur (prises 4K) jouées en même temps sur l'accueil.

Tests mis à jour et passés : `guide_tous_ui` 101/101, `refonte_mobile_ui` 106/106, `parcours_guide_ui` 67/67,
`reglages_accueil_ui` 19/19, `fondu_duree_ui` 30/30, `accueil_a_ui` 77/77, `accueil_ab_ui` 23/23, `compteurs_accueil_ui` 5/5,
`refonte_mobile3_ui` 93/93. Non lancés ici (ils demandent le serveur de test) : `refonte_mobile2_ui`, `refonte_mobile4_ui`.
Skills utilisés : `stalak-da`, `motion-design`.
