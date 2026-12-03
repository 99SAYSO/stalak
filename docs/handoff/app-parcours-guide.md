Statut : EN COURS (retours du propriétaire du 4/12 0 h 48 dans la salle de visionnage, corrections en cours : ne pas intégrer)

# Parcours guidé sur téléphone (App & montage, 4/12 0 h 40)

Maquette validée par le propriétaire le 3/12 à 23 h 15 (`docs/audit/maquettes/parcours-guide-2026-12-03/`), avec ses 3 retouches et la nouvelle étape 1 (validée à 23 h 34 sur capture). Branche `app/parcours-guide`, partie de main (`3c37106c`). Pas de migration. Téléphone seulement : rien ne change sur ordinateur.

Vidéo du vrai parcours dans l'app (iPhone, anglais, 63 s) : `docs/audit/maquettes/parcours-guide-2026-12-03/parcours-app-iphone.mp4`.

## Ce qui change
1. **La mascotte guide** : sur chaque écran, le bouton fort pulse (un seul à la fois) et une bulle bleue d'une ligne le montre, une fois par écran. Accueil « Tap here, pick your song » ; étape 1 « We picked the chorus. Drag to change it. » (ou « We picked a part… ») ; prises « Tap, rap your part, tap again. » ; montage « Looks fire. Export it! ».
2. **Plus de tutoriel au premier lancement** (les 3 écrans restent dans le profil, « Revoir le tutoriel »).
3. **Un bouton fort par écran.**
4. **« Voir un exemple » retiré de l'accueil**, versions A et B ; seule la vidéo d'exemple les distingue. « Créer ma vidéo » / « Make my video » remplace « Choisir mon son » dans les deux. La note 4,7/5 reste, en petit, sous le bouton.
5. **Format TikTok au départ** : plus de choix TikTok / Clip à l'étape 1 ; le mode Clip se choisit dans l'outil « Format » du montage (il y était déjà). Un téléphone qui avait gardé « Clip » repart en TikTok pour un nouveau montage.
6. **Plus d'étape paroles** : 3 étapes (son, prises, montage). Les paroles s'ouvrent depuis l'outil « Paroles » du montage, retour = montage.
7. **Relance vers l'export** : après 8 s sans rien toucher au montage, « Exporter ma vidéo » pulse et la mascotte parle (la bulle une seule fois par montage). Pas de compteur à l'écran.
8. **Accueil connecté** : une carte géante « Nouveau montage » ; le reste (dernier montage, semaine, badges) plus petit dessous.
9. **Offre après une vidéo gratuite enregistrée** (la fenêtre `#proPop`, mêmes conditions d'affichage qu'avant) : Creator Plus seul. Titre « 10 montages différents de ce son pour la semaine », les deux images avec / sans logo gardées, prix de Creator Plus, bouton « Passer à Creator Plus », un petit lien « Juste enlever le logo — Pro ». Plus de bouton « Plus tard » (la croix ferme).

## Étape 1 (validée à part)
- Au départ sur téléphone, pour un son importé : le refrain s'il est trouvé, sinon les 15 s les plus fortes (avant : tout le son). Les 15 s arrivent tout de suite, le refrain dès que le son a été écouté (environ 1 s), sauf si la personne a déjà bougé le passage.
- Un grand cadre sur la vague, qu'on glisse au doigt : il se cale sur les mesures, garde sa durée, et le passage se joue dès qu'on lâche. Un toucher : écoute / arrêt.
- Trois boutons au-dessus : « Refrain », « 15 s », « 30 s ». Plus de « Écouter », « Écouter le passage », ni poignées. Début, durée et rythme dans « Plus de réglages », replié.

## Fichiers
- `src/app.js` : `GUIDE`, `guideOn()`, `guideSeen/guideDone` ; `segAuto`, `segAutoRef`, `segStrong`, `segPut`, `S.segPick`, `S.segUser`, événement `stalak:seg` ; le cadre (`waveDrag.side === 'mv'`) ; `homeAbUi` (classes `gd`, `gd-h1`, bulle `#gdBub`) ; `ppOpen` (classe `pp-gd`) ; `#next2` va à l'étape 4 ; `StalakM.guide`, `StalakM.ed.segPick`. Textes `hero.make`, `gd.*`.
- `src/mobile3.js` : étape 1, 3 étapes (`kick3`), bulles `1b` / `2b`, pulsations (`gd-pulse`), relance (`nudge*`).
- `src/mobile4.js` : pas de tutoriel automatique quand le parcours guidé est actif.
- `src/mobile.css`, `src/theme.css`, `src/markup.html` (`#wFrame`, `#wPart`).

## Sous test
Le parcours guidé reste éteint sous test (comme M3, M4…) sauf avec `window.__stalakGuideOn = 1` ; `window.__stalakNudgeMs` raccourcit l'attente de la relance. L'étape 1 (cadre, 3 boutons), elle, vaut pour tout téléphone avec le nouvel éditeur.

## Tests
- Nouveau : `tests/ui/parcours_guide_ui.py <public>` : 48/48 (iPhone 12, anglais ; fabrique lui-même un son avec refrain et un son sans).
- Mis à jour : `refonte_mobile3_ui` (la carte du son : cadre, plus de « Écouter » ni TikTok / Clip) : 93/93.
- Relancés, inchangés : `refonte_mobile_ui` 102/102, `refonte_mobile2_ui` 65/65, `refonte_mobile4_ui` 81/81, `accueil_ab_ui` 23/23, `accueil_a_ui` 77/77, `apercu_prises_ui` 17/17, `paysage_telephone_ui` 14/14, `ou_est_ton_son_ui` 23/23, `prises_objectif_ui` 20/20, `retours_26_11_ui` 29/29, `fenetre_pro_ui` 84/84, `export_direct_ui` 14/14, `exports_rates_ui` 80/80, `reglages_accueil_ui` 20/20, `fin_export_belle_ui` 49/49 (sur un serveur de test neuf).
- Non relancé en entier : `activation_rapide_ui` (demande un son en variable `SONG`).

## Points pour le Chef
- **Bug déjà en ligne, corrigé ici** : sur stalak.app (version anglaise), un titre en trop « Pick your song » s'affichait sous le titre de l'étape sur téléphone (les `<h2>` devenus `<x-h2>` le 25/11 n'étaient plus cachés par l'éditeur téléphone).
- **Compteurs** : l'offre Creator Plus envoie toujours `pro_offer` (aucun nouveau nom). Si on veut la distinguer de l'ancienne offre Pro, il faut un nom de plus côté Comptes.
- **Poids des pages** : `index.html` 395,9 Ko, `fr/index.html` 397,9 Ko (limite 400). La prochaine évolution devra faire de la place.
- **Deux choix à moi, à confirmer** : la deuxième phrase de l'offre (« Les mêmes prises, 10 nouvelles coupes à poster. Et plus de logo Stalak sur tes vidéos. ») et la bulle de l'accueil qui reste tant que la personne n'a pas touché « Créer ma vidéo » une fois.
