# Un seul paywall, au bon moment (31/12)

Branche `claude/project-thread-rlajex`, partie de `main` `9af95f38` (v15). Test : https://claude-project-thread-rlajex.stalak-site.pages.dev/fr/?v=1 (vue abonné : `?abonne&v=1`). Aucune migration. **PAS EN LIGNE : attend l'essai et le oui du propriétaire.**

## Demande
« fais en sorte d'avoir les meilleures propositions d'abonnement lors de l'utilisation d'un utilisateur free […] au meilleur moment qui ramène sur un beau paywall » (31/12, 7 h 38).

## Constat
Depuis la fin de l'offre à 1 $ (v13 + v15) : 9 personnes sur la page des formules, 2 ont ouvert le paiement, 1 a payé. Le bouton disait 7,99 $ par mois et menait à une autre page, loin de la vidéo, qui montrait 4,17 $ facturés 49,99 $ par an.

## Ce qui change (V2 seulement, `src/app.js` intact)
- Un seul paywall (`data-p=mark`), sur la vidéo de la personne. Il ne s'ouvre jamais seul : croix du filigrane, case Pro, bande « Tu essaies… », paroles automatiques, « 10 vidéos d'un coup » (Creator Plus, par-dessus l'écran « enregistré »). Titre, premier petit film et bouton parlent de ce qui vient d'être touché (`S.why`, `wall()`, `pw()` dans `src/v2/app.js`).
- Mois ou année choisi sur place (mois d'abord), aussi sur l'écran de fin. Le bouton montre le prix exact et ouvre le paiement directement (`v2Pay`, `v2Open`, `v2Back` dans `src/v2/porte.js`).
- Pas connecté : connexion, puis paiement par-dessus la vidéo. Paiement fermé : la vidéo repart. Paiement impossible : dit sur l'écran. Payé : le bouton attend la formule, impossible de payer deux fois. Paroles demandées : elles se lancent après le paiement.
- « Toutes les formules » garde l'ancienne page (codes partenaires, Creator Plus). Le bouton de « Mon compte » n'a pas changé.
- Compteurs, une fois par visite : `pw_shown_*` et `pw_go_*` (mark, fx, look, lyrics, pack, done). `plans_open` est envoyé au toucher du bouton.
- Repris de `f0o8r9` : le correctif de `functions/_lib/spotify.js` (sans lui Cloudflare refuse la mise en place).

## Vérifié
186 tests serveur sur 186. Téléphone simulé 390x844, 390x664, 375, 320 et ordinateur, français et anglais : chaque porte d'entrée, paiement fermé, bloqué, réussi depuis l'écran de fin (vidéo refaite sans filigrane), connexion par mot de passe et par Google (retour simulé), abonné qui se connecte. Paddle remplacé par un faux : **aucun vrai paiement essayé, aucun vrai iPhone.**

## Pour publier
Refusionner `main` (deux autres fils touchent `src/v2`), refabriquer SANS `STALAK_ABONNE`, ajouter la version dans `functions/_lib/releases.js`. À juger ensuite : `pw_go_*` sur `pw_shown_*`, puis paiements ouverts et réussis (repère 9, 2, 1).
