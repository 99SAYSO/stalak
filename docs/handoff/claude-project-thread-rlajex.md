# Un seul paywall pour les gratuits, à partir de « Salle » (31/12)

Branche `claude/project-thread-rlajex`. Contient `main` v17 (`ab4edd4c`), `claude/project-thread-m1zpiu` (`95542302` : packs, mot par mot, sauvegarde en ligne, badges) et donc `claude/project-thread-iv2p50` (`a181998f` : « Ton compte », page de bienvenue, formules). **Publier cette branche publie les trois.** Aucune migration.
Test : https://claude-project-thread-rlajex.stalak-site.pages.dev/fr/?v=4 (vue abonné : `?abonne&v=4`). **v19 (« v3.0 »), mise en ligne le 31/12 sur son message de 14 h 38 : « mets tous les truc qu'on peut mettre en ligne sur stalak en ligne ».** Si cette ligne est dans `main`, c'est publié. Retour en arrière : `main` `65525458` (v18).

## Demandes
- 7 h 38 : « les meilleures propositions d'abonnement […] au meilleur moment qui ramène sur un beau paywall ».
- 9 h 46 : « je veux que tu gardes celui qu'on avait avant animés etc avec la foule et tout. Si ya un truc important à améliorer fais le mais sinon reprend le et personnalise selon où appuie l'utilisateur et ajoute le fait qu'on puisse voir visuellement les + des abonnements ».
- 10 h 14, sur la v=2 (l'écran de fin de la V2 détourné en paywall) : « c'est un peu du n'importe quoi le paywall, refais le ». La v=2 est jetée. Ne pas refaire : onglets, pastilles, mots seuls sans sens, films minuscules collés aux bords.
- 13 h 21, sur la v=3, avec deux captures de son iPhone : « Les carrés sont trop petit ça devrait être des rectangles non ? ». Dans Safari, son iPhone (430x932) ne laisse que 430x721 à la page : les films y faisaient 93x94. Fait dans la v=4 : 9:16 dès que la place le permet (93x165 chez lui).

## Le paywall (V2 seulement, `src/app.js` et `src/mobile4.js` intacts)
- C'est « Salle », de l'ancienne version (`src/mobile4.js`, choix du propriétaire du 24/11) : salle, lumières, mascotte, titre DM Sans avec les mots en jaune, Creator Plus au-dessus, Pro dessous et choisi d'avance, annuel d'abord, un seul bouton, vrais avis (`site_src/avis.json`). `#pPay` dans `page.html`, bloc « the paywall » à la fin de `app.css`, bloc « the paywall: the concert hall » dans `app.js`.
- Image coupée en deux couches (`img/salle.webp` sans la foule, `img/foule.webp` détourée) : la foule saute et la mascotte tombe puis danse sur le tempo de son morceau (`--ph`, `--beat`).
- `wall(why, n)` l'ouvre, toujours sur un toucher, jamais seul ; `unwall()` le ferme et rend l'écran d'avant, son compris. `why` = `pro` (Mon compte), `mark` (croix du filigrane), `fx`, `look`, `words` (bande « Tu essaies… »), `lyrics` (paroles automatiques), `badge`, `pack`, `done` (écran de fin). Il donne le titre, le premier film et la formule choisie d'avance (Creator Plus pour les packs).
- Quatre petits films de sa vidéo (`Offer.films` dans `offre.js`) : filigrane effacé, vrais effets (`styRow(first)` en prépare six), paroles, vrais filtres, ×30, nuage, badges. L'image est réduite une seule fois par image de la vidéo. Sans vidéo (Mon compte) : le film de l'accueil. Ils sont au format 9:16 (`--w`, `--f`) ; la salle (`--h`) et les films se partagent la place qui reste (`--r`, `--k` = du titre au bouton) : si une ligne est ajoutée entre les deux, changer `--k`. Sous 745 px de haut environ, « Garder la version gratuite » passe sous le bouton, en faisant défiler ; la croix est toujours là. Toujours contrôler à 430x721 et 390x664, pas seulement à la taille entière du téléphone. Les images des effets sont gardées en entier pour ces films (`fxT[id].tall`).
- Prix : `D.price(formule, 'month' | 'year' | 'ym' | 'off')`. Le bouton ouvre le paiement tout de suite (`v2Pay`, `v2Open`, `v2Back` dans `porte.js`) ; pas connecté : connexion, puis paiement. Fermé ou refusé : le paywall repart. Payé : le bouton attend la formule et ne revient jamais (personne ne paie deux fois), avec un message au bout de 40 s.
- Après le paiement, ce qui était demandé se fait : vidéo refaite sans filigrane, pack fabriqué, paroles écrites, badges ouverts. Puis la page « Bienvenue » (`V2.merci`) : `welcome()` dans `app.js` dit quand elle peut venir (jamais sur un paiement, une prise ou une vidéo qui se fabrique). Avant, elle ne s'ouvrait jamais quand un montage était là.
- Un abonné Pro qui touche les packs va sur la page des formules, comme avant.
- Écran de fin : inchangé, son bouton ouvre le paywall ; texte « 49,99 € par an, ou 7,99 € par mois ».
- Compteurs, une fois par visite : `pw_shown_*` et `pw_go_*` (pro, mark, fx, look, words, lyrics, badge, pack, done).

## Règles de fusion
- Garder les remplacements de `porte.py` : `plResume`, `plans_open`, et celui de `proThanksMaybe` (juste avant `ptOpen`).
- Garder `#wm` visible pour un abonné qui a un badge (ne pas remettre `#app.sub #wm{opacity:0}`).
- Ne jamais montrer Clignote ni 1, 2, 3 (retirés par lui). Pas d'essai gratuit, pas d'offre à 1 $.

## Vérifié
Tests serveur passés. Téléphone simulé 430x932, 390x844, 390x744, 390x664, 375x667, 375x553, 320x568 et ordinateur, français et anglais : les neuf entrées, paiement fermé, refusé, payé (montage, écran de fin, pack, paroles, badge, Mon compte), formule qui arrive en retard, connexion par mot de passe et retour de Google, abonné qui se connecte, retour arrière, Échap. Paddle remplacé par un faux : **aucun vrai paiement, aucun vrai iPhone.** Connexion et paiement ne marchent pas sur l'adresse de test.

## Pour publier (Chef de projet)
Refusionner `main` s'il a bougé, prendre v18 (`VERSION` et une ligne dans `functions/_lib/releases.js`), refabriquer SANS `STALAK_ABONNE` (`grep -c V2_ABO public/assets/app2.*.js` = 0, `grep -c stalak-nuage-essai public/assets/v2.*.js` = 0), jamais avec `STALAK_V2=0`.
À juger ensuite : `pw_go_*` sur `pw_shown_*`, puis paiements ouverts et réussis. Repère d'avant (v13 et v15) : 9 pages des formules, 2 paiements ouverts, 1 payé.
