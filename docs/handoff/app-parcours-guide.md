Statut : EN COURS (version 2 dans la salle de visionnage, le propriétaire doit encore la regarder : ne pas intégrer avant son retour)

# Parcours guidé sur téléphone (App & montage, 4/12 0 h 40)

Maquette validée par le propriétaire le 3/12 à 23 h 15 (`docs/audit/maquettes/parcours-guide-2026-12-03/`), avec ses 3 retouches et la nouvelle étape 1 (validée à 23 h 34 sur capture). Branche `app/parcours-guide`, partie de main (`3c37106c`). Pas de migration. Téléphone seulement : rien ne change sur ordinateur.

Vidéo du vrai parcours dans l'app (iPhone, anglais, 63 s) : `docs/audit/maquettes/parcours-guide-2026-12-03/parcours-app-iphone-v2.mp4` (version 2).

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

## Retours du propriétaire (salle de visionnage, 4/12 0 h 48, 11 remarques) : repris en version 2
- **Rien n'est jamais coupé sur les côtés** (nouvelle règle de sa part) : les boutons qui pulsent gardent une marge, la carte des prises n'agrandit plus au-delà de l'écran, les boutons rapides ont leurs coins entiers. Le test le vérifie pendant que les éléments bougent.
- **Bulles** : bleu clair `#bfe3ff`, arrondies façon BD, contour noir, ombre dure, texte noir.
- **Mascotte du guide vivante** : elle arrive en volant, flotte, se penche et saute vers le bouton, en boucle (CSS, coupé avec « réduire les animations »).
- **Étape 1** : « Plus de réglages » retiré ; la bulle est au-dessus du choix du passage, dès la première image ; option « 60 s » ajoutée. **Conséquence : début / durée à la mesure et le réglage du rythme (TAP) ne sont plus accessibles sur téléphone.**
- **Chaque étape s'ouvre en haut**, l'outil principal et la mascotte visibles sans défiler.
- **Carte « Nouveau montage »** redessinée (bleu profond, glace, mascotte, bouton jaune « Créer ma vidéo »).
- **Offre** : Creator Plus **au mois en premier**. **Essai gratuit de 7 jours demandé par le propriétaire** : l'app l'annonce (« Essayer Creator Plus 7 jours gratuits », « 7 jours gratuits, puis X/mois ») seulement si `/api/config` donne `trial.plans` avec `creator` et que le compte y a droit. Aujourd'hui l'essai est réservé à Pro (sa décision du 23/11 : « Creator Plus payant dès le 1er jour ») : **c'est une décision à faire confirmer et un travail pour Comptes** (config, Paddle, `trialEligible`).
## Décisions du propriétaire (4/12, 2 h 40)
1. **Essai de 7 jours sur Creator Plus au mois : oui.** L'offre affiche « Try Creator Plus free for 7 days » dès que le serveur l'accorde (Comptes s'en occupe : `trial.plans` avec `creator` dans `/api/config`, et `trialEligible`). Juste avant le bouton, la ligne légale lisible (modèle Juridique du 2/12) : « Card required. Then $14.99/month plus tax, unless you cancel before the 7 days end. Cancel anytime online in your account. One trial per person. » (en français : « Carte bancaire demandée. Ensuite 14,99 $/mois TTC, sauf si tu annules avant la fin des 7 jours. Annulable à tout moment en ligne dans ton compte. Un seul essai par personne. »). Le prix vient de la config, pas écrit en dur. Ni essai ni ligne légale pour un compte qui a déjà eu un essai (`trialEligible` faux) : il voit le prix au mois et « Get Creator Plus ». Avec l'essai, la ligne sous le prix disparaît (la ligne légale dit la suite). L'essai Pro ne réécrit plus le bouton de cette fenêtre. Bouton français raccourci : « Essayer 7 jours gratuits » (la phrase entière débordait).
2. **Réglage fin (début, durée, rythme TAP) : plus nulle part sur téléphone**, il reste sur ordinateur.
3. Branche gardée « en cours » jusqu'au retour du propriétaire sur la vidéo v2.

- Le style du parcours guidé est maintenant dans `src/app.js` (`GUIDE_CSS`) et plus dans les pages : `index.html` 393 Ko, `fr/index.html` 395 Ko.

## Fichiers
- `src/app.js` : `GUIDE`, `guideOn()`, `guideSeen/guideDone` ; `segAuto`, `segAutoRef`, `segStrong`, `segPut`, `S.segPick`, `S.segUser`, événement `stalak:seg` ; le cadre (`waveDrag.side === 'mv'`) ; `homeAbUi` (classes `gd`, `gd-h1`, bulle `#gdBub`) ; `ppOpen` (classe `pp-gd`) ; `#next2` va à l'étape 4 ; `StalakM.guide`, `StalakM.ed.segPick`. Textes `hero.make`, `gd.*`.
- `src/mobile3.js` : étape 1, 3 étapes (`kick3`), bulles `1b` / `2b`, pulsations (`gd-pulse`), relance (`nudge*`).
- `src/mobile4.js` : pas de tutoriel automatique quand le parcours guidé est actif.
- `src/mobile.css`, `src/theme.css`, `src/markup.html` (`#wFrame`, `#wPart`).

## Sous test
Le parcours guidé reste éteint sous test (comme M3, M4…) sauf avec `window.__stalakGuideOn = 1` ; `window.__stalakNudgeMs` raccourcit l'attente de la relance. L'étape 1 (cadre, 3 boutons), elle, vaut pour tout téléphone avec le nouvel éditeur.

## Tests
- Nouveau : `tests/ui/parcours_guide_ui.py <public>` : 63/63 (version 2 + ligne légale de l'essai) ; `fenetre_pro_ui` 84/84 et `essai_pro_ui` 205/205 relancés (iPhone 12, anglais ; fabrique lui-même un son avec refrain et un son sans).
- Mis à jour : `refonte_mobile3_ui` (la carte du son : cadre, plus de « Écouter » ni TikTok / Clip) : 93/93.
- Relancés, inchangés : `refonte_mobile_ui` 102/102, `refonte_mobile2_ui` 65/65, `refonte_mobile4_ui` 81/81, `accueil_ab_ui` 23/23, `accueil_a_ui` 77/77, `apercu_prises_ui` 17/17, `paysage_telephone_ui` 14/14, `ou_est_ton_son_ui` 23/23, `prises_objectif_ui` 20/20, `retours_26_11_ui` 29/29, `fenetre_pro_ui` 84/84, `export_direct_ui` 14/14, `exports_rates_ui` 80/80, `reglages_accueil_ui` 20/20, `fin_export_belle_ui` 49/49 (sur un serveur de test neuf).
- Non relancé en entier : `activation_rapide_ui` (demande un son en variable `SONG`).

## Points pour le Chef
- **Bug déjà en ligne, corrigé ici** : sur stalak.app (version anglaise), un titre en trop « Pick your song » s'affichait sous le titre de l'étape sur téléphone (les `<h2>` devenus `<x-h2>` le 25/11 n'étaient plus cachés par l'éditeur téléphone).
- **Compteurs** : l'offre Creator Plus envoie toujours `pro_offer` (aucun nouveau nom). Si on veut la distinguer de l'ancienne offre Pro, il faut un nom de plus côté Comptes.
- **Poids des pages** : `index.html` 393 Ko, `fr/index.html` 395 Ko (limite 400).
- **Deux choix à moi, à confirmer** : la deuxième phrase de l'offre (« Les mêmes prises, 10 nouvelles coupes à poster. Et plus de logo Stalak sur tes vidéos. ») et la bulle de l'accueil qui reste tant que la personne n'a pas touché « Créer ma vidéo » une fois.
