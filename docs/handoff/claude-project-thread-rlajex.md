# Un seul paywall, au bon moment (31/12)

Branche `claude/project-thread-rlajex`, à jour avec `main` `85d777bb` (v16). Test : https://claude-project-thread-rlajex.stalak-site.pages.dev/fr/?v=2 (vue abonné : `?abonne&v=2`). Aucune migration. **PAS EN LIGNE : attend l'essai et le oui du propriétaire.**

## Demande
« fais en sorte d'avoir les meilleures propositions d'abonnement lors de l'utilisation d'un utilisateur free […] au meilleur moment qui ramène sur un beau paywall » (31/12, 7 h 38).

**31/12, 9 h 46, il a vu la première version et tranché** : « je veux que tu gardes celui qu'on avait avant animés etc avec la foule et tout. Si ya un truc important à améliorer fais le mais sinon reprend le et personnalise selon où appuie l'utilisateur et ajoute le fait qu'on puisse voir visuellement les + des abonnements comme ta fais dans ton paywall. » Le panneau de glace est donc retiré.

## Constat
Depuis la fin de l'offre à 1 $ (v13 + v15) : 9 personnes sur la page des formules, 2 ont ouvert le paiement, 1 a payé. Le bouton disait 7,99 $ par mois et menait à une autre page, loin de la vidéo, qui montrait 4,17 $ facturés 49,99 $ par an.

## Ce qui change (V2 seulement, `src/app.js` intact)
- Un seul paywall : la scène de l'écran de fin (`#pDone` : foule, lumières, mascotte, barre gratuit / Pro), ouverte par un toucher, jamais seule : croix du filigrane, case Pro, bande « Tu essaies… », paroles automatiques, « 10 vidéos d'un coup ». `S.wall` = ouverte par un toucher (et d'où), `S.why` = ce qui a été touché, `S.tier` = Pro ou Creator Plus. Voir `wall()`, `unwall()`, `tier()`, `pw()`, `stage()` dans `src/v2/app.js`.
- Titre, bouton, côté payant de la grande vidéo et premier petit film suivent ce qui a été touché.
- Les plus en images : quatre petits films de sa vidéo (`Offer.tiles`). Pro : sans filigrane, effets, paroles, filtres. Creator Plus : 5 à 30 vidéos, mot par mot, sauvegarde en ligne, sans filigrane.
- Mois ou année choisi sur place (mois d'abord), aussi sur l'écran de fin. Le bouton montre le prix exact et ouvre le paiement directement (`v2Pay`, `v2Open`, `v2Back` dans `src/v2/porte.js`).
- Pas connecté : connexion, puis paiement par-dessus la vidéo. Paiement fermé : la vidéo repart. Paiement impossible : dit sur l'écran. Payé : le bouton attend la formule, impossible de payer deux fois. Paroles demandées : elles se lancent après le paiement.
- « Toutes les formules » garde l'ancienne page (codes partenaires, Creator Plus). Le bouton de « Mon compte » n'a pas changé.
- Compteurs, une fois par visite : `pw_shown_*` et `pw_go_*` (mark, fx, look, lyrics, pack, done). `plans_open` est envoyé au toucher du bouton.
- Repris de `f0o8r9` : le correctif de `functions/_lib/spotify.js` (sans lui Cloudflare refuse la mise en place).

## Vérifié
186 tests serveur sur 186. Téléphone simulé 390x844, 390x664, 375, 320 et ordinateur, français et anglais : chaque porte d'entrée, paiement fermé, bloqué, réussi depuis l'écran de fin (vidéo refaite sans filigrane), connexion par mot de passe et par Google (retour simulé), abonné qui se connecte. Paddle remplacé par un faux : **aucun vrai paiement essayé, aucun vrai iPhone.**

## Pour publier
À mettre en ligne avec le retour des packs, du mot par mot et de la sauvegarde en ligne, ou avec leur accès dans l'ancienne version (`claude/project-thread-iv2p50`) : ce paywall les vend. À la fusion avec cette branche : `V2.merci` ne s'ouvre qu'une fois la vidéo refaite par `paid()` ; garder les deux remplacements de `porte.py` (`plResume`, `plans_open`).
Refusionner `main` (deux autres fils touchent `src/v2`), refabriquer SANS `STALAK_ABONNE`, ajouter la version dans `functions/_lib/releases.js`. À juger ensuite : `pw_go_*` sur `pw_shown_*`, puis paiements ouverts et réussis (repère 9, 2, 1).
