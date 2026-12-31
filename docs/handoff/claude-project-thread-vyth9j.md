# Pertes entre les étapes : la page du son (31/12/2026)

Statut : **EN LIGNE le 31/12 vers 1 h 10**, son oui sur la carte à 1 h 03 (« Mettre en ligne maintenant »). Branche `claude/project-thread-vyth9j`, partie de `main` `000a104` (v13). `VERSION` `v14` (« v2.5 »), pas de migration. La branche des effets (`f0o8r9`) vise aussi `v14` et touche `src/v2/app.js`, `app.css`, `page.html` : la deuxième publiée fusionne, refabrique le site et prend `v15`.
Test : https://claude-project-thread-vyth9j.stalak-site.pages.dev/fr/

## Demande (31/12, 0 h 04, Paris)
« il faut vraiment regler le probleme de pertes d'utilisateur entre les etapes c'est primordial. Surtout les 3 premieres. »

## Ce que disent les chiffres (D1, 30/12, v11 + v12, iPhone venus d'Instagram : 134 visites)
| Étape | Restent | Part de l'étape d'avant |
|---|---|---|
| Accueil vu | 134 | |
| Bouton jaune | 96 | 72 % (V1, 81 visites : 31 %) |
| Son mis | 46 | **48 %** |
| 1re prise | 33 | 72 % (V1, tous les autres iPhone : 75 %) |

- La fuite est la page du son. Sur les 96 : 71 ouvrent Fichiers, dont 31 reviennent au moins une fois sans rien ; 23 partent sans ouvrir ni Fichiers ni galerie.
- « Mon son est dans une vidéo » : 4 personnes sur 96. Dans la V1, où c'était un gros bouton, 249 iPhone sur 853 hors d'Instagram (29 %, 8 au 30/12) touchaient la galerie, et 153 sur 163 de ceux qui ne prenaient qu'elle mettaient un son.
- Clarity (lecture seule) : 13 enregistrements d'Instagram du 30/12 ouverts. 3 touchent « BandLab » dans l'aide puis quittent la page dans les 15 secondes, sans retour vu. Même constat dans la V1 le 25/11 (`src/mobile3.js`, « Où est ton son ? »).
- Pas de perte cachée avant le compteur : 168 pages servies à Instagram pour environ 160 visites comptées, même période.

## Ce qui change
1. « Mon son est dans une vidéo » : un vrai bouton blanc sous le jaune, « BandLab, galerie, enregistrement d'écran ».
2. L'aide commence par BandLab, sans Fichiers : la flèche, « Download », « Download as Video » (page d'aide de BandLab « How do I share my music to TikTok? »), puis « Ouvrir mes vidéos ». « Autre appli » : enregistrement d'écran. WhatsApp et AirDrop : inchangés. Mêmes onglets sur Android, sauf AirDrop. L'aide s'ouvre aussi quand on revient de la galerie sans rien.
3. « Pas maintenant ? Garde le lien » : partage du téléphone, ou lien copié (`?ref=later`). Compteur `song_later`.

## Essayé
`page-son.js` et `ck3.js` (outils d'essai du projet) : iPhone, Instagram, Android simulés, 320 à 430 px, français et anglais, question des cookies, ordinateur. Serveur 186 sur 186.
**Pas essayé** : un vrai iPhone, la vraie appli BandLab (où « Download as Video » range la vidéo, le mot français exact), un enregistrement d'écran réel.

## Juger après
`step_song` / `home_song` sur iPhone venus d'Instagram, par `av`. Repère : 46 sur 96 (48 %). Puis `home_src_gallery`, `song_later`, la source `ref:later`. Attendre au moins 100 boutons touchés.
