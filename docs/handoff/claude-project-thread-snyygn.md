# La page du son de la V2 : la cassette (30/12/2026)

Statut : **EN LIGNE pour tout le monde depuis le 30/12 à 14 h 36** (`main` `6253651b`, `v11`, déploiement Cloudflare `1e6dc0ce`), sur son oui de 14 h 26 (« Oui, aujourd'hui », sur la carte). Retour en arrière : redéployer `3163d9f1` (`ee743b7`, la v10). Reste : l'ouvrir dans son Chrome (son Mac était injoignable à 14 h 38), une prise sur un vrai iPhone (jamais faite par Claude), et les chiffres v10 contre v11 le 31/12 à 10 h 45 (colonne `av`). Avant la publication, la ligne disait : PRÊT (code `9ee5dce`, 30/12, 14 h 25). Il a dit « tout est nickel » à 13 h 05 et demandé un passage global (fait, voir plus bas) avant de publier. **SON OUI : « Oui, aujourd'hui », sur la carte, le 30/12 à 14 h 26.** À publier par le Chef de projet. Conseil : dès aujourd'hui, parce que la version en ligne a encore le décalage des prises (50 ms, 230 ms en Bluetooth) ; prévenir le fil « Refaire Stalak de A à Z » si c'est avant son contrôle du 31/12, 10 h 45 (comparer par la colonne `av`, `v10` contre `v11`).
Branche `claude/project-thread-snyygn`, partie de `main` `e14ecf9`, `main` `ee743b7` (Creator Plus pendant la semaine à 1 $) refusionné et site refabriqué le 30/12 vers 11 h 55. Pas de migration. Adresse de test : https://claude-project-thread-snyygn.stalak-site.pages.dev/fr/

## Ce qu'il a demandé
- 30/12, 10 h 51 : revoir la page du choix du son, « les gens s'arrêtent systématiquement sur ma tête », ce qui convertit le plus.
- 30/12, 11 h 17 : il préfère la cassette, « les autres je trouve c'est trop » ; il aime que la caméra s'active vite ; « Je veux juste optimiser un maximum mon funnel ».
- 30/12, 11 h 29 : il choisit « Son, puis caméra aussitôt » (une adresse de test, la caméra s'ouvre toute seule dès que le son est mis).

- 30/12, 11 h 58 : « les cookies doivent etre demandé bien plus tot ».
- 30/12, 12 h 03, après son essai : le décor de la cassette « un peu trop simple », la barre de comparaison pas fluide, refaire les pages « crée ton compte Stalak » etc., « Filmer un nouveau snippet » sans le son d'avant, « un truc ultra simple » pour mettre Stalak sur le téléphone. 12 h 26 : il choisit le décor « La nuit qui danse ».

## Ce qui change
1. **La page du son** : son visage n'y est plus. Fond de nuit et neige, « Mets ton son dedans. », la cassette (étiquette « TON SON »), un seul bouton jaune « Choisir mon son », un petit lien « Mon son est dans une vidéo ». Toucher la cassette ouvre aussi les fichiers. Listes `accept` inchangées.
2. **Le son choisi** : son nom s'écrit sur l'étiquette, les bobines tournent, « À ton tour. », et la caméra est demandée toute seule pendant que l'app écoute le son (0,5 s après, l'écran suivant au bout de 1 s au moins). La cassette va se ranger dans le bouton du son, en bas à droite, qui a maintenant son dessin.
3. **L'aide** (« Tu ne trouves pas ton son ? ») ne s'affiche plus d'avance : elle s'ouvre seule à chaque retour des fichiers sans son (iPhone et Android).
4. **Le passage** : rien ne bouge (choisi tout seul, 15 s), le texte dit « Passage déjà choisi. Glisse pour changer. »
5. **Retour** : une flèche en haut à gauche ; toucher le haut de l'écran ne renvoie plus à l'accueil.
6. **Cookies, sur téléphone** : demandés dès la page du son, donc au premier appui, comme dans la version en ligne, mais dans le ciel au-dessus de la cassette. Si l'écran est court, la cassette se fait plus petite pour laisser la place, puis reprend sa taille une fois la réponse donnée : ni le titre, ni la cassette, ni le bouton ne sont cachés. Pas de réponse : la question revient sur « Ta vidéo se prépare ». **Sa décision du 30/12, 11 h 58 : « les cookies doivent etre demandé bien plus tot ça sert pour les vidéos »** (les enregistrements de Clarity) ; une première version, qui les demandait seulement pendant la préparation, est abandonnée. Ordinateur : inchangé (à côté du téléphone, dès l'accueil).
7. Nouveau compteur `song_back` (flèche ou « retour » depuis la page du son), `VERSION` `v11` (« v2.2 »). Guide de l'aide en ligne mis à jour.
8. Reprise de la branche `claude/project-thread-pdublb` (commit `1a77d66`, `src/v2/chargeur.js`) : si le programme de l'accueil n'arrive pas (réseau faible, ou la minute qui suit une publication), il est redemandé tout seul, de plus en plus tard, et l'appui déjà fait est obéi. Avant, après deux échecs, le premier bouton restait mort. Essayé avec 2 et 3 échecs de suite (téléphone et ordinateur).

9. **Le décor « La nuit qui danse »** (`src/v2/nuit.js`, sur le canevas de la neige) : lune, collines, barres de son dans le ciel. Elles évitent la flèche et la lune, et s'effacent tant que la question des cookies est là. 0,44 ms par image sur un processeur ralenti 4 fois.
10. **« Ta vidéo est prête »** : la barre avant / après est fluide, à la main aussi, avec effets et filtre.
11. **« Filmer un nouveau snippet »** : la cassette, sans son.
12. **Les pages du compte** (connexion, création, mot de passe, code, « Ton compte », formules, « Merci », aide) au look de la V2 : `src/v2/compte.css` et `compte.js`, chargés par la V2 seulement ; `/v1/` ne change pas. Google d'abord, « Plutôt avec mon e-mail » ouvre le reste. Aucun champ, aucun texte de prix, aucun appel au serveur n'est changé.
13. **« Mets Stalak sur ton téléphone »** (`#pApp` ; `appDraw`, `appWay` dans `app.js`) : proposée UNE fois, après le premier snippet enregistré, en quittant « C'est enregistré ! » (« Plus tard » en haut), puis toujours dans « Mon compte », « Installer sur mon téléphone ». Android / Chrome : un bouton, la fenêtre du téléphone, fini. iPhone : un petit téléphone montre chaque appui et une flèche rebondit vers le bouton de Safari, selon la version (18 et avant : Partager en bas au milieu ; 26 : trois points à droite ; 27 : trois traits à gauche). Dans Instagram, TikTok… : seulement dans « Mon compte », où elle dit d'ouvrir d'abord le navigateur. Jamais sur ordinateur ni dans l'app déjà installée. Compteurs `app_shown`, `app_go`, `app_ok`, `app_in`.

## Passage global du 30/12, 13 h 05 (sa demande : « tout est nickel », mais tout doit être fluide, les prises « vraiment sur le temps », et la mascotte de « Crée ton compte » refaite)
1. **Prises sur le temps** (`placed()` dans `app.js`, `late()` dans `caler.js`). Avant, la vidéo rendue avait 50 ms de retard sur le son, et 230 ms avec une enceinte Bluetooth. Maintenant moins d'une image (27 ms au pire, 5 en général), prise de 48 s comprise, sans dérive. Le retard vrai du haut-parleur est mesuré par le micro (corrélation blanchie, `sure` seulement si les deux moitiés de la prise disent pareil) ; la première image est calée sur l'événement `start` et sur la longueur du fichier. Mesuré aussi dans son Chrome sur Mac avec une fausse caméra.
2. **Deux bugs d'export** qui touchaient les vieux iPhone (`porte.js`) : `v2Mark` (repère du son enregistré introuvable avec un son fort) et `v2Live` (export en temps réel, 97 ms de décalage, 19 après).
3. **Vidéos importées** : 9 formats (mp4, mov 29,97, 60 i/s, cadence variable, son en retard, coupée sans réencodage, 4K, webm, PCM), 12 ms au plus. Une fonction en double effaçait le montage quand une vidéo passait par le lecteur de la page : corrigé, et `fabrique.py` arrête la fabrication si deux fonctions d'un même fichier portent le même nom.
4. **Caméra ou son coupés pendant une prise** : la prise ratée n'est pas gardée, un message le dit (`tCam`, `tSnd`), la caméra se rouvre. Essayé aussi : appli quittée, pause, refaire, arrêt trop tôt, caméra retournée, enregistreur refusé.
5. **Fluidité**, chaque écran mesuré avec un processeur ralenti 4 fois : le calcul d'un son de 3 min 30 figeait la page 1,6 s, il se fait maintenant par petits bouts (`soft()` dans `engine.js`, mêmes résultats au bit près, et un peu plus vite) ; plus aucune animation sans fin qui redessine la page (titre de l'accueil, étiquette de la cassette) ; en-tête, coins du cadre et carte du montage ne bougent plus qu'en `transform` ; vignettes des filtres une par une.
6. **Mascotte des pages du compte** : dessinée par ChatGPT dans le style autocollant de « Mets Stalak sur ton téléphone », elle montre un passe (`img/m-passe.webp`).

7. **Vérifié dans son Chrome sur Mac** (adresse de test, `9ee5dce`, caméra jamais ouverte) : 60 images par seconde sur la page du son, pendant l'analyse d'un son de 3 min 30, prêt, prise, montage, filtres, format, fin, « Mes snippets », compte ; 2 images en retard en tout. Jamais essayé sur un vrai iPhone.

## Fichiers
`src/v2/page.html`, `app.css`, `app.js`, `cookies.js`, `entree.js`, `nuit.js`, `compte.css`, `compte.js`, `fabrique.py`, `dehors.css`, `chargeur.js`, `img/lune.webp`, `img/monts.webp`, `img/m-passe.webp`, `img/cassette.webp`, `img/bobine.webp`, `functions/_lib/metrics.js`, `help-guide.js`, `releases.js`, `VERSION`, `tests/backend/run.mjs`, `docs/stats/compteurs.md`, `public/`. `src/app.js` n'est pas modifié.

## Essayé (simulé, jamais sur un vrai iPhone)
- Son mis puis caméra : 393, 320, 375 et 430 px, tablette, ordinateur 1440 px, français et anglais, caméra jamais demandée, déjà acceptée, refusée.
- Son dans une vidéo, son illisible, son changé, choix annulé, retour, départ pendant l'écoute, mouvements réduits, double appui.
- Fenêtre des cookies sur 7 tailles de téléphone et de tablette, et sur ordinateur : rien de caché, accepter, refuser, ne pas répondre, revenir, changer de son.
- Jusqu'au montage : son + 3 vidéos déjà filmées (mp4 et mov), caméra refusée + 3 vidéos, 3 prises filmées.
- MP3 de 3 min 15 sur un téléphone ralenti 4 fois : 2,2 s entre le choix et l'écran de la caméra.
- Pages du compte : 8 pages en 320, 393, 430, 768 et 1280 px, français et anglais, connecté ou non, abonné, erreurs, merci. Jamais une vraie connexion ni un vrai paiement avec ce look (impossible sur une adresse de test) : **à vérifier en ligne juste après la publication**.
- « Mets Stalak sur ton téléphone » : iPhone (Safari 18, 26, 27, Chrome), Android avec et sans la fenêtre d'installation, Instagram, ordinateur (absente) ; proposée une seule fois ; « retour » revient au bon écran. Simulé, jamais une vraie installation.
- Dans le Chrome du propriétaire, sur l'adresse de test (12 h 55) : barre avant / après avec 4 effets et un filtre, seule et à la main : 60 images par seconde à l'écran, 30 pour la vidéo, aucun trou.
- Serveur : `node tests/backend/run.mjs`, 184 sur 184. `python3 build.py` passe.

## Pour le Chef de projet, après son oui
1. Si `main` a encore bougé depuis `ee743b7` : fusionner, puis refabriquer avec `python3 build_site.py --domain stalak.app --email contact@stalak.app` et `python3 build.py` (sans reprendre les fichiers de `public/` de l'autre côté). Vérifier le site une bonne minute après la publication, pas avant : un fichier neuf peut manquer un instant chez Cloudflare.
2. Le jour (30/12) est déjà mis dans `functions/_lib/releases.js`. Si `main` est toujours à `ee743b7`, il n'y a rien à fusionner ni à refabriquer : `main` avance simplement jusqu'au bout de cette branche (dernier commit sans « [CF-Pages-Skip] », donc Cloudflare publie).
3. **Le contrôle des chiffres de la `v10` est prévu le 31/12 à 10 h 45** : publier après laisse une journée entière de `v10` à comparer. Si c'est avant, prévenir la conversation « Refaire Stalak de A à Z ».
4. Juger ensuite sur la première prise (`step_take1`) par bouton touché (`home_song`), sur téléphone, Instagram à part.
