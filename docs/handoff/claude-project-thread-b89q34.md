# Retirer le mode Clip (30/12/2026)

Statut : **EN LIGNE le 30/12 vers 15 h 35** (publié par « Refaire Stalak de A à Z »). SON OUI : « Oui, et prévenir les abonnés », sur la carte, le 30/12 à 15 h 02. `v12` (« v2.3 ») déjà posée. Branche `claude/project-thread-b89q34`, partie de `main` `6253651` (la cassette, `v11`). Pas de migration. Test : https://claude-project-thread-b89q34.stalak-site.pages.dev/fr/

## Ce qui change
1. V2 : plus de « Clip » à côté de 15 / 30 / 60 s, plus de format 16:9, plus de panneau « Le clip de la chanson entière ». Un brouillon déjà en 16:9 s'ouvre toujours.
2. Ancienne version : plus de choix « Clip », sauf pour les personnes abonnées jusqu'au 31/01/2027 inclus (les conditions promettent 30 jours de préavis par e-mail pour un changement important). Ça s'éteint tout seul.
3. Formules, tarifs, conditions, mails de bienvenue, aide, guides et `llms.txt` ne promettent plus le clip. `/music-video` et `/fr/clip` mènent aux guides sur le clip de rap (301).
4. 5 avis clients qui parlent du clip ne sont plus affichés (toujours comptés dans la note).
5. En passant : caractère parasite enlevé sur `/fr/tarifs` après « annulable à tout moment. » (déjà en ligne avant).

Rétablir ou réutiliser : `docs/clip/RETRAIT.md`.

## Qui s'en servait (base, lecture seule, 30/12)
6 exports de clip en tout, contre environ 700 vidéos verticales : 1 le 18/11, 2 le 26/11, 3 le 25/12. Une ou deux personnes encore abonnées.

## Essayé (simulé, jamais sur un vrai iPhone)
Serveur 184/184. Ancienne version : formules 137/137, essai Pro 205/205, pied de page 1036/1036, projet gardé 76/76, clip 99/99. V2 : son, 3 vidéos, formats, export, sur téléphone et ordinateur, français et anglais, gratuit et abonné. `audit611_ui.py` : « déroulé complet » dépasse le temps limite, pareil sur `main` avant ce travail.

## Pour publier, après son oui
1. Si `main` a bougé depuis `6253651` : fusionner et refabriquer (`python3 build_site.py --domain stalak.app --email contact@stalak.app`, puis `python3 build.py`).
2. Si `main` est toujours à `6253651`, il n'y a rien à fusionner ni à refabriquer : `main` avance jusqu'au bout de cette branche.
3. **Le mail part tout seul** dans l'heure qui suit la mise en ligne (`functions/_lib/clipmail.js`, appelé par `/api/me`, une fois par compte abonné, jamais depuis une adresse de test). Rien à faire à la main.
4. Corrigé juste avant de publier (30/12) : Cloudflare coupe ce qui tourne encore 30 secondes après la réponse. 25 mails espacés de 0,6 s en demandaient à peu près autant (estimation, pas mesuré), et la personne était marquée « prévenue » avant l'attente : coupé au milieu, quelqu'un n'aurait jamais reçu le mail. L'attente vient maintenant avant la marque, un envoi s'arrête seul à 18 s, et les suivants partent 10 minutes plus tard. Essai ajouté dans `tests/backend/run.mjs` (185/185).

## Mail aux abonnés (validé avec la carte)
Objet : Le mode Clip s'arrête le 31 janvier

> Salut,
> Le mode Clip (la vidéo 16:9 du morceau entier) ne sera plus dans Stalak à partir du 1er février 2027. Il n'était pas encore au niveau qu'on veut.
> D'ici là, tu le trouves toujours dans « Mon compte », puis « L'ancienne version ». Le reste de ton abonnement ne change pas.
> Tu peux annuler à tout moment depuis « Mon compte ».
> Stalak

Subject: Clip mode ends on January 31

> Hi,
> Clip mode (the 16:9 video of your whole song) will leave Stalak on February 1, 2027. It wasn't at the level we want yet.
> Until then you'll still find it in “My account”, then “The previous version”. Nothing else in your plan changes.
> You can cancel anytime from “My account”.
> Stalak
