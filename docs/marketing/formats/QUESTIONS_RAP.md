# Format « Questions rap » (24/12/2026)

**Référence :** Tonton du rap (TikTok `@tonton.du.rap`, 17 100 abonnés ; Instagram `@tontondurap`, 16 600), 31 vidéos depuis le 10/11/2026. Le propriétaire, le 24/12 à 17 h 04 : « inspire toi de son contenue, pas forcément visuel mais son script etc, regarde les vidéos qui ont bien marché ». On reprend la **façon d'écrire**, jamais un texte, un personnage, une image ou la musique.

## Ses résultats (relevés le 24/12)
| Sujet | TikTok | Instagram | Durée | Enregistrements (TikTok) |
|---|---|---|---|---|
| Le disque d'or | 154 300 | 283 000 | 51 s | 1,7 % |
| À quoi sert un manager | 190 000 | 83 500 | 53 s | 3,6 % |
| Les rappeurs sont-ils riches | 21 600 | 49 300 | 60 s | |
| Qui travaille autour d'un rappeur | 28 900 | 39 900 | 62 s | |
| Combien gagne un beatmaker | 11 500 | 56 500 | 61 s | |
| Monter son propre label | 44 500 | 21 700 | 63 s | **5,6 %** |
| À quoi sert un producteur | 35 400 | 17 700 | 56 s | |
| Les contrats | 6 334 | 44 600 | 59 s | |
| Remakes, playlist Spotify, label ou producteur, promo d'un son, éditeur, ingé son | 1 500 à 2 800 | | 62 à 66 s | |

## La recette de ses meilleures vidéos
1. **0 à 1,5 s** : la question, dite et écrite en même temps. C'est aussi le titre.
2. **2 à 4 s** : une réponse courte et surprenante. On ne la garde pas pour la fin.
3. **Vers 4 s** : un personnage inventé, qu'on retrouve d'une vidéo à l'autre, et à qui il arrive quelque chose.
4. **Un seul fil** du début à la fin, le plus souvent l'argent qui passe de main en main, avec une petite scène drôle.
5. **Vers le milieu** : une idée fausse qu'on casse (« donc tout le monde a besoin d'un manager ? faux »).
6. **Vers 85 %** : une conclusion en une phrase, en miroir de la réponse, puis on retombe sur la question : ça boucle.

Rythme : 3,1 à 3,7 mots par seconde, presque pas de pause, une nouvelle image toutes les 1,3 à 1,9 s, 43 à 53 s. La même musique à chaque fois : c'est sa signature.

**Ce qui marche :** l'argent, ou un rôle célèbre que personne ne sait expliquer. Un sujet pratique se fait surtout enregistrer.
**Ce qui floppe :** le ton d'école, une ouverture administrative, plus d'une minute, trop de chiffres, un sujet technique.

## Notre version
- En anglais, avec les chiffres et les règles des États-Unis, chacun sourcé dans la fiche.
- La mascotte 3D raconte et fait toutes les voix (voix D). Personnages inventés, validés le 24/12 à 18 h 21 : **Lil Puddle**, bonhomme de neige rappeur qui fond à chaque mauvais coup ; **Mister Twenty**, son manager, un pingouin qui prend toujours 20 % ; le patron du label, un morse en manteau de fourrure.
- **Un vrai rappeur dont on parle est à l'écran, en personnage 3D** (sa règle du 29/12, qui remplace « jamais dessiné ») : voir « Depuis le 29/12 ». On n'imite jamais sa voix et on ne met jamais sa musique. Un montant inventé porte « example » à l'écran.
- Stalak : 3 à 4 s **au milieu**, jamais à la fin, comme l'outil de la mascotte, « stalak.app » dit une fois avec le logo. Une révélation arrive après, pour que les gens restent (voir « Ses 3 premiers reels »). Avant le 28/12 : 4 à 6 s dans la deuxième moitié.
- Musique : « Emotions », le beat envoyé par le propriétaire le 29/12 à 1 h 35, le même partout (avant : « Sous l'eau », puis « Le rebond »). Il reste tel quel, à sa vraie vitesse (135 temps par minute) : ni filtre, ni basse renforcée, juste baissé sous la voix. Son avis du 29/12 : « l'effet sous l'eau […] il est bizarre, il rend les graves super forte », puis, sur le nouveau mélange, « la musique est parfaite comme ça ». Droits du beat à vérifier avant une publicité payante.
- **Le titre arrive mot par mot, avec la voix** (sa règle du 28/12, 22 h 29) : jamais tout le texte dès la première image. Un mot fort tombe d'abord en énorme au milieu, puis file à sa place. À la fin, le titre ne revient pas : la première et la dernière image se ressemblent, la boucle ne se voit pas. Outil : `motParMot` dans `troupe.js`.
- **La caméra ne tremble jamais** (sa remarque du 29/12, 2 h 21 : « en général, dans nos vidéos avec la mascotte en 3D, il y a trop de vibrations de caméra ») : aucune secousse, même sur un choc ; le coup se sent par le son, un éclat ou l'objet qui rebondit. Il reste les mouvements fluides : avancer, reculer, glisser, tourner lentement. Un mouvement rapide dure 0,3 à 0,4 s au moins et démarre doucement. La caméra ne suit pas non plus un objet qui saute (la voiture du manège, dans Don Toliver) : elle suit une ligne régulière, et c'est l'objet qui bouge dans l'image. `outils-film.js` adoucit tout seul chaque mouvement. **Les objets non plus ne vibrent pas** : un téléphone qui sonne, un réveil, une voiture prête à décoller se balancent 3 fois par seconde (`Math.sin(t * 22)` au plus), jamais 10. Une montagne de 150 téléphones qui vibrent donne la même impression qu'une caméra qui tremble. Contrôles : `verifs/camera.py` (la caméra) et `verifs/vibre.py` (tout ce qui va et vient à l'écran).
- **Aucune source ni crédit photo à l'écran**, seulement dans la légende (sa règle du 28/12, 22 h 29). Seuls restent les « example » sous un montant inventé.
- Scripts : une seule source, `promo/questions-rap/scripts.py`. Fiches dans Studio Stalak, série « Questions rap ». La n° 1 (« Are rappers actually rich? ») date d'avant cette recette : elle ne répond qu'à 0:37.

## Depuis le 28/12 : seulement des sujets déjà prouvés
Ses mots : « je veux des sujets de vidéos qui ont déjà fais leur preuve » (12 h 52) et « si on reprend un format qui a marché, on redit vrm les meme mots le plus possibe » (12 h 54). Format voulu : un rappeur, comment il a pété, puis « si tu veux faire comme lui utilises stalak ».

- **La preuve va avec le sujet** : le nombre de vues, le lien et la date du relevé. Il la demande avant de poster.
- **On garde** la question, l'ordre des révélations, le rythme et la façon de finir. **On ne reprend jamais** le script entier d'un autre créateur, copié ou traduit ligne à ligne : les phrases sont à nous, et les chiffres sont revérifiés.
- Rien ne laisse croire qu'un vrai artiste s'est servi de Stalak : ce passage-là parle à la personne qui regarde, et l'artiste n'y est pas.
- Une publicité payante demande l'accord de l'artiste, ou une version sans son nom ni son personnage.

| Vidéo | La preuve | Ce qu'on garde |
|---|---|---|
| Why did Don Toliver sleep in a car? (n° 9) | 903 925 vues [@rising.charts](https://www.tiktok.com/@rising.charts/video/7696242427669122334), 836 625 [@Kurrco sur X](https://x.com/Kurrco/status/2104973564021481944), 523 702 [@bars](https://www.tiktok.com/@bars/video/7709261486354418975) (28/12) | la même histoire dans le même ordre, et la question posée au public à la fin |
| Would you post your song 470 times? (n° 5, SAINT KID, qui chante : ne pas écrire « rapper ») | 795 528 vues [@katoproducer](https://www.tiktok.com/@katoproducer/video/7716594839218867487), 504 867 [@channing.mitzell](https://www.tiktok.com/@channing.mitzell/video/7710024296353074446) (28/12) | sa question mot pour mot, les mêmes étapes |
| What does a rap manager actually do? (n° 3) | Tonton du rap, 190 000 vues sur TikTok et 83 500 sur Instagram (24/12) | tout son déroulé, avec les prix des États-Unis |
| How much does a gold record pay? (n° 2) | Tonton du rap, 154 300 vues sur TikTok et 283 000 sur Instagram (24/12) | le sujet |

Le modèle du format « un rappeur, une question bizarre » : le reel sur Che de beanbraintv, [181 456 vues](https://www.instagram.com/reel/DhZblsSTXq7/).

## Depuis le 29/12 : le rappeur en 3D, une écriture lisible, la fin « SNIPPET »
Ses mots : « à chaque fois qu'on fait des reels en parlant d'un rappeur, il faut que ce rappeur, tu le crées en 3D […] il faut que tout le long on suive son perso avec la petite mascotte de stalak » (9 h 55), « les gens ils vont plus s'accrocher s'ils voient leur rappeur » (9 h 57).

1. **Le rappeur principal en personnage 3D**, dessiné d'après des photos de lui trouvées sur internet (coiffure, barbe, lunettes, vêtements, bijoux). Dessin animé, jamais réaliste, jamais ridicule, aucun logo de marque sur lui. On le suit du début à la fin, la mascotte à côté, toute petite, qui réagit. Il est absent de deux endroits : le passage Stalak et l'appel de la fin, où la mascotte est seule. Les personnages déjà faits : `tools/mascotte3d/artistes.js` (Don Toliver en 2017 et en 2026, SAINT KID, Joe Budden, Travis Scott) et `rappeurs.js`.
2. **Contour noir fin sur les écritures**, gros seulement sur les personnages (« sur les écritures, ça fait trop gros […] il faut que ça soit ultra lisible »). Une écriture claire sur la neige va sur un panneau bleu nuit.
3. **Chaque chose à sa place** (spacing envoyé à 11 h 49), en 1080 x 1920 : rien à lire au-dessus de 210, sous 1600, à gauche de 150 ni à droite de 930 ; titre de 225 à 412 ; yeux de 616 à 718 ; sous-titres de 980 à 1120, sans visage ni objet important derrière ; objet du bas de 1158 à 1480. Le décor et le corps peuvent dépasser. Valeurs : `PLACE` dans `outils-film.js`. Contrôles : `ZONES=1` devant `verifs/vue.sh` ou `verifs/feuilles.py`, et `rendu-film.mjs --place 3` puis `verifs/place.py` (la place de tous les yeux et de tous les titres, sans dessiner, 5 s).
4. **L'exemple de Stalak est sa vidéo** `stalak-v3-916.mp4` (10 h 32), plus fflex. « Quelques coupures normales et ensuite des effets » (12 h 11) : trois ou quatre coupes sur le beat, puis l'effet qui clignote, puis une image calme. Ni blindé d'effets, ni sans effet. Réglage : `DEBUT` et `SUITE` dans `troupe.js`. Images à ne pas montrer : 246 à 261, 385 à 392 et 420 à 435 (doigts levés).
5. **La fin, toujours la même** : « Comment SNIPPET, and I'll send you the link », à la voix et à l'écran (10 h 04), avec `signature` dans `troupe.js`. Pour une nouvelle voix, la dire dans la même prise que tout le script : il entend la moindre différence (« les voix changent », 10 h 32). Les trois vidéos du 28/12 ont été redites ainsi le 29/12 après-midi. Pour changer la voix d'un film déjà monté : `voix.py`, puis `cale-mots.py` (les minutages d'ElevenLabs arrivent en retard, jusqu'à 0,4 s sur le dernier mot des phrases), puis `change-voix.py`, qui remet la durée, la musique et les silences ; le détail est dans la passation.
6. **La légende commence par** « Comment SNIPPET and I'll send you the link in DM », puis une ligne vide et le reste (10 h 06).

## Ses 3 premiers reels (Instagram, relevés le 28/12 à 12 h 26)
Source : son enregistrement d'écran des statistiques d'Instagram. En ligne depuis 18 h, 11 h et 9 h environ, à des heures différentes : une piste, pas une preuve.

| Reel | Vues | Partages | Enregistrements | Partis avant 3 s | Durée regardée |
|---|---|---|---|---|---|
| Is BandLab still free? (1 h) | 2 500 | 20 | 29 | 39,5 % | 19,4 s sur 46 |
| Why two F's? (3 h) | 1 700 | 3 | 9 | 28,2 % | 17,5 s sur 47 |
| Are rappers actually rich? (18 h, 27/12) | 1 300 | 0 | 5 | 35,4 % | 19,4 s sur 44 |

1. **Le sujet qui voyage** : une nouvelle qui touche un outil du rappeur (BandLab). On l'envoie et on le garde ; c'est lui qui a le plus de vues.
2. **Le meilleur début** : une personne et un détail bizarre (« Why two F's? »).
3. **Stalak à la fin fait partir** : dans les 3 vidéos, la perte passe d'environ 2 % à 7 à 15 % par seconde quand la voix dit « stalak.app » (vers 32 à 36 s), et il ne reste que 24 à 34 % des gens. Vers 15 s, il en reste 42 à 48 % : on le met là.
4. **Une liste de consignes fait partir aussi** (BandLab, 18 à 21 s : « download your stems, and write down the tempo »). Trois faits de suite sur la même personne, pareil (fflex, au milieu).

Son but (28/12) : continuer jusqu'au reel qui explose, puis en faire une publicité payante.
