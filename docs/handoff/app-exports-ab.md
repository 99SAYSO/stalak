Statut : PRÊT

# Exports sur iPhone, test A/B de l'accueil, bouton du paywall (App & montage, 4/12 23 h)

Demande du Chef (4/12 22 h). Branche `app/exports-ab`, partie de main `2b118b30`. Pas de migration, rien côté serveur. Rien ne change à l'écran (sauf deux bugs de texte et de paiement corrigés, voir 3). Pages : 356,6 / 358,7 Ko.

## 1. Exports (chiffres lus dans D1, lecture seule)
**La chute « aperçu → export » vient surtout de la mesure, pas de la relance :**
- `step_visits` compte une fois par **chargement de page** (`VISIT_ID` est tiré à chaque chargement). Le 4/12 entre 16 h 22 et 16 h 25 (heure de Paris), 4 « visites » iPhone (US, anglais) en moins de 3 minutes passent directement à l'aperçu sans choisir de son : c'est une même personne qui rouvre ou recharge un montage repris. Avec 1 autre visite du même type le matin, cela fait 5 aperçus sans export. Sans ces 5 : 8 exports lancés sur 14 aperçus = 57 % (3/12, même calcul : ≈ 64 %). Le 3/12 en avait 4 du même genre.
- Le guide v2 retire l'étape paroles et laisse importer plusieurs prises d'un coup : on arrive plus vite et plus facilement à l'aperçu (95 % de ceux qui ont une prise contre 82 % le 3/12). L'aperçu compte donc des gens moins engagés.
- La journée du 4/12 était incomplète au moment de la lecture, et D1 était bloquée de 17 h 50 à 18 h 55 (incident) : des événements de cette heure manquent.
- La relance à 8 s : aucun signe qu'elle freine l'export (trop peu de cas pour le dire). Deux réglages sans risque quand même : elle n'apparaît plus **pendant que l'aperçu joue** (8 s sans toucher, c'est quelqu'un qui regarde), et toucher « Export my video » ne change plus rien sous le doigt au moment du toucher.

**Les échecs : tous avec 4 prises ou plus.** Le 4/12 sur iPhone : 4 exports réussis avec 2 ou 3 prises (k2 : 1, k3 : 3), 4 échoués, tous avec 4 prises ou plus (encodeur, plantage de la page, annulés après l'attente). `take_import` : 8 le 4/12 contre 1 le 3/12 (le guide v2 fait importer plusieurs prises d'un coup).
- Cause la plus probable : l'export « par prise » fait travailler jusqu'à 3 prises en parallèle, chacune avec son décodeur et son encodeur vidéo. Avec 4 prises ou plus, Safari doit en ouvrir de nouveaux pendant que les autres tournent encore, et refuse (`encoder`) ou ferme la page (manque de mémoire). Le nouvel essai automatique passe déjà par le chemin sûr (un seul encodeur pour toute la vidéo), mais il a échoué une fois aussi.
- Correctif : sur iPhone, avec 4 prises ou plus, **2 prises à la fois** au lieu de 3, une courte pause entre deux prises (le temps que Safari libère l'encodeur), et une pause avant le passage « une prise à la fois » quand le premier essai échoue. Inchangé avec 2 ou 3 prises et sur ordinateur.
- Impossible à reproduire sans un vrai iPhone : **à surveiller sur 2 ou 3 jours** avec `ev_xf_takes_k4p` (échecs) et `ev_xo_ios_takes_k4p` (réussites).

## 2. Test A/B de l'accueil (rien ne change à l'écran)
- **Nouveau tirage** : clé `stalak:homeAB2` (l'ancienne `stalak:homeAB` est laissée de côté), 50/50 pour tout le monde à partir de la mise en ligne.
- **Comptage une fois par téléphone et par jour** : la version (`ab`) n'accompagne un événement (home_*, step_*, take_*) que la première fois du jour sur ce téléphone (`stalak:abDay`, jour UTC comme le serveur). L'événement lui-même part toujours : les autres compteurs ne bougent pas, et rien à changer côté serveur.
- **À proposer au propriétaire (rien de fait)** : depuis le guide v2, B a perdu sa bulle jaune et son contour qui pulse (`home-b1` exige `!guideOn()`). A et B ne diffèrent plus que par la vidéo d'exemple. Deux choix possibles : (a) garder le test tel quel, c'est-à-dire « avec ou sans vidéo d'exemple au-dessus du bouton » (le plus simple) ; (b) redonner à B quelque chose qui le distingue sous le guide (par exemple le contour jaune qui pulse sur « Make my video »). Le dire au propriétaire avant tout changement visible.

## 3. Bouton du paywall sur iPhone
- **Connecté** : « Start my free week » ouvre bien le paiement Paddle (semaine gratuite de Pro à l'année) et compte `checkout_open`. Vérifié sur WebKit (iPhone 12), Paddle remplacé par une imitation.
- **Sans compte** : le bouton mène à « Sign up, it's free ». `checkout_open` n'est compté qu'après l'inscription : 0 `checkout_open` peut donc vouloir dire que personne ne s'est inscrit. Deux vrais bugs trouvés sur ce chemin, corrigés :
  1. **La page d'inscription affichait une clé brute** à la place de la phrase : « ap.whyIn.pack10 » quand on vient de « Try Creator Plus free for 7 days » (la fenêtre après une vidéo gratuite, nouvelle du 4/12), et aussi « ap.whyIn.wm » et « ap.whyIn.text ». Ces raisons prennent maintenant la phrase de leur famille (pack10 → pack, wm → nowm…), sinon « Sign in or create an account to get Stalak Pro. ». Même garde sur la page des formules (« acct.why.pack10 » brut).
  2. **Après l'inscription, le paiement s'ouvrait au plein tarif**, sans la semaine gratuite promise par le bouton (`plResume` n'envoyait pas l'essai). Il ouvre maintenant la semaine gratuite quand le nouveau compte y a droit.

## Tests
- Nouveau : `tests/ui/exports_ab_ui.py <public>` : **29/29** (chromium avec un iPhone simulé : 4 et 5 prises → 2 encodeurs au plus, 3 prises → 3, ordinateur → 3, vidéo faite à chaque fois, nouvel essai par le chemin sûr ; la relance attend la fin de la lecture ; A/B : clé `homeAB2` et `ab` une fois par jour ; inscription jamais avec une clé brute (6 raisons, EN et FR) ; paiement après inscription = semaine gratuite). Sur main, ce test échoue sur 11 vérifications (les clés brutes, le plein tarif, l'A/B).
- Relancés : `paywall_duo_ui` 93/93, `accueil_ab_ui` 23/23, `parcours_guide_ui` 71/71, `exports_rates_ui` 100/100, `essai_pro_ui` 205/205, `refonte_mobile3_ui` 93/93, `achat_ui` 26/26, `tests/backend/run.mjs` 169/169.

## Attention à la fusion
`app/guide-tous` (PRÊT, pas encore fusionnée) touche aussi `homeAbUi` et la relance (`mobile3.js`, `nudgeShow`) : petits conflits possibles, à résoudre en gardant les deux changements.
