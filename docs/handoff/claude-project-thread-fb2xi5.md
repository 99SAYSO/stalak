# Vidéos « questions rap » et mascotte 3D (point D du 23/12)

Branche : `claude/project-thread-fb2xi5`
Statut : deux vidéos livrées au propriétaire le 24/12, en attente de son avis : « Are rappers actually rich? » (16 h 32, puis 17 h 45 avec sa musique) et « How much does a gold record pay? » (le soir). 4 scripts à valider dans Studio Stalak. Rien n'est publié.

## Résumé
- La mascotte en 3D, en code, d'après la planche officielle, et 3 décors : validés le 24/12 à 13 h 19 (« ok là c'est parfait on peut passer à la suite »).
- Direction changée le 24/12 à 13 h 32 : plus de vidéos de promo. Des vidéos en anglais sur le rap, qui aident les rappeurs, avec Stalak glissé dedans comme un outil. La question à l'écran dès le début, des sous-titres tout du long, du dynamisme.
- Scripts dans Studio Stalak : `rap-01-actually-rich` et `rap-04-gold-record` (faits) ; à valider : `rap-05-manager`, `rap-06-own-label` (façon Tonton du rap), `rap-02-one-song-470-times` et `rap-03-too-old` (réécrits dans la même recette). Source unique : `promo/questions-rap/scripts.py`, avec la source de chaque fait. La recette, ses chiffres et nos personnages : `docs/marketing/formats/QUESTIONS_RAP.md`.
- Les 3 anciennes promos (`explicative-01` à `03`) sont en pause. Le début de la première est gardé tel quel, inachevé, dans `promo/explicative-01-forty-minutes/`.
- Rien dans l'app ni sur le site. Rien à fusionner en urgence : outils et documents seulement.

## La vidéo A
- 44,3 s, 1080 × 1920, 30 images par seconde, 12 plans, entièrement calculée en code (three.js) : aucun crédit d'image ni de vidéo.
- Fichiers : `/mnt/project-files/videos-explicatives/video-A/` (`are-rappers-actually-rich-HD.mp4` à poster, 61 Mo ; `are-rappers-actually-rich-legere.mp4` pour la regarder, 23 Mo ; `miniature.jpg` ; la voix ; les 18 images validées).
- Étiquette « IA » : le dossier du projet ajoute tout seul au fichier une mention invisible (Content Credentials, « Claude provided this file »). TikTok sait lire ces mentions : il peut afficher « généré par IA » sous la vidéo, et l'étiquette ne s'enlève plus ensuite. D'après TikTok, l'indiquer soi-même ne change pas la diffusion (https://support.tiktok.com/en/using-tiktok/creating-videos/ai-generated-content, lu le 24/12). Ne pas effacer la mention ; le dire au propriétaire avant la première publication.
- Voix : ElevenLabs « Valf Anime Protagonist », choix D « la plus jeune » (14 h 54), débit de 3,7 mots par seconde mesuré sur 8 vidéos rap qui marchent. Une seule génération pour la voix entière : ne pas la refaire.
- Musique : « Sous l'eau », un instru de rap original fait avec ElevenLabs (156 BPM, do mineur), à garder pour toutes les vidéos rap. Morceau d'origine : `/mnt/project-files/videos-explicatives/musique/originaux/sous-l-eau.mp3` (à côté, « la menace » et « la nuit », non retenus). Mélodie voilée sous la voix, basse toujours là, silence au clap, beat en grand sur le mot « beat » : tout est dans `son-a.py`, bruitages compris. L'ancienne version avec « neva die » est rangée dans `video-A/ancienne-musique/`, à ne pas poster.
- Stalak : les trois prises de Flexx, le clap, le montage calé sur le rythme, « stalak.app » dit une fois avec le logo, puis une vidéo par jour. Le pseudo de Flexx n'est pas affiché. Il avait dit oui pour une pub Stalak le 9/12.
- Aucun rappeur cité n'est dessiné, imité ni mis en musique. Aucune promesse de succès.

## La vidéo n° 2, « How much does a gold record pay? »
- 49,2 s, 1080 × 1920, 30 images par seconde, 17 scènes, entièrement calculée en code. Script et personnages validés par le propriétaire (17 h 53 et 18 h 21).
- Fichiers : `/mnt/project-files/videos-explicatives/video-disque-d-or/` (`how-much-does-a-gold-record-pay-HD.mp4` à poster, `-legere.mp4` pour la regarder, `miniature.jpg`, `voix-entiere-D.mp3`, `images/` des personnages).
- Personnages inventés : Lil Puddle (bonhomme de neige rappeur), Mister Twenty (son manager pingouin), le patron du label (morse). `tools/mascotte3d/personnages.js`. À reprendre dans les vidéos suivantes.
- Chiffres à l'écran, tous sourcés dans la fiche Studio : 75 millions d'écoutes = 500 000 unités (RIAA), environ 0,004 $ par écoute, 77 ¢ / 23 ¢ (moyenne des nouveaux contrats de majors en 2021), manager 15 à 20 %, certification payante et jamais automatique. Montants inventés écrits « $$$ », aucun logo de la RIAA.
- Programmes : `film-b.js` (les scènes), `outils-film.js` (ce qui sert à toutes les vidéos : caméra, sous-titres, mots en relief, mains qui attrapent, boucle), `temps-b.json` (les mots de la voix), `son-b.py` (même mélange que `son-a.py`, avec son propre plan de musique). Pour une vidéo n° 3 : partir de `film-b.js` et `son-b.py`.

## Refaire ou corriger la vidéo
```
# images de Flexx (une fois) : voir l'en-tête de promo/questions-rap/rendu-film.mjs
node promo/questions-rap/rendu-film.mjs <dossier> --t 0,3.2            # des images fixes
node promo/questions-rap/rendu-film.mjs <dossier> --de 0 --a 1330      # toutes les images (25 min en 4 morceaux)
node promo/questions-rap/rendu-film.mjs <dossier> --mini --t 1.25      # la miniature
python3 promo/questions-rap/son-a.py <voix-entiere-D.mp3> <sous-l-eau.mp3> <dossier>   # voix + musique + bruitages, -14 LUFS (12 s)
# Vidéo n° 2 : les mêmes commandes avec « --film b » (images 0 à 1476, miniature --t 0) et son-b.py
bash promo/questions-rap/export.sh <dossier des images> <son-final.wav> <sortie.mp4>   # la vidéo à poster et une version légère (4 min)
python3 tools/contact_sheet.py <sortie.mp4> --out <dossier>            # planche contact, à relire en entier avant d'envoyer
```
Changer seulement le son, sans retoucher aux images : `ffmpeg -i <vidéo.mp4> -i <son-final.wav> -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -ar 48000 -movflags +faststart <sortie.mp4>`.

Pour poser « Sous l'eau » sur une autre vidéo : ralentir ou accélérer le morceau de moins de 1 % pour que ses temps tombent sur ceux du film, faire partir un couplet (tous les 8 temps) sur les coupes importantes, garder le temps 95 du morceau pour la première image, et finir par une mesure sans basse : la boucle ne s'entend pas.

Les temps de la voix sont dans `temps-a.json` ; `film-a.js` et `son-a.py` les lisent tous les deux. Pour corriger un seul passage : `--de a --a b` ou `--liste 12,13,40` dans le même dossier d'images, puis refaire l'export et la planche contact.

## Décisions du propriétaire (24/12)
- 12 h 32 : style A « dessin animé », traits noirs plus gros ; décors « bien comme ça », règle « décors ChatGPT » retirée ; vidéos en anglais.
- 12 h 38 et 13 h 04 : visage et locks plus fidèles au dessin, menton raccourci, traits du visage grossis. Validé à 13 h 19. Avant / après : `docs/marque/mascotte/3d/`.
- 14 h 05 : la vidéo de Flexx passe sur les téléphones.
- 14 h 16 : pas de « HEY ! », on part sur la question ; copier le débit et les intonations des vidéos qui marchent. 14 h 38 : débit validé. 14 h 54 : voix D.
- 15 h 30 : « Oui, anime la vidéo ».
- 17 h 04 : s'inspirer du contenu et des scripts de Tonton du rap, surtout ses vidéos qui ont marché ; changer la musique de fond, « un son exprès pour stalak » (plus jamais « neva die »).
- 17 h 09 : musique faite avec son abonnement ElevenLabs. 17 h 24 : pas de musique façon dessin animé, « un truc plus rap à la swimming pool de kendrick lamar » (l'ambiance, jamais le morceau).
- 17 h 39 : musique choisie, « Sous l'eau ».
- 17 h 53 : script n° 2 choisi, « Le disque d'or ». 18 h 21 : « Oui, fais la vidéo » (Lil Puddle, Mister Twenty et le patron du label validés).

## Fichiers
`tools/mascotte3d/`, `promo/questions-rap/`, `docs/marque/mascotte/3d/`, ce fichier, `docs/STATUS.md`.

## Reste à faire
1. Le propriétaire regarde les deux vidéos et dit si elles sont bonnes. Rien n'est publié sans son accord.
2. Il choisit le prochain script (carte dans le fil, ou Studio Stalak, onglet « À faire »). Ensuite seulement : les nouveaux personnages en images fixes, puis la voix en une seule fois, puis la vidéo.
3. Prévenu le 24/12 : TikTok peut afficher « généré par IA » (mention invisible dans le fichier).
4. Studio Stalak est plein (1 Go) : les vidéos n'y rentrent plus tant qu'il n'a pas accepté d'en supprimer.
5. 6 voix d'essai « Stalak ado 1 à 6 » restent dans son compte ElevenLabs : à effacer s'il est d'accord.
6. Musiques ElevenLabs, formule Starter : usage commercial en ligne permis ; pas la télé, la radio, le cinéma ni un jeu vidéo, et pas de sortie du morceau seul sur les plateformes de streaming.
