# Demande du Chef → App, Comptes, Marketing, Juridique : badges à collectionner (drops)

Statut : À FAIRE — 02/12/2026. Décisions du propriétaire du 2/12 (8 h 35 - 9 h).
Remplace l'« étape 2, plus tard » de `docs/handoff/chef-filigranes-pochoirs.md` : on fait **tout d'un coup**.

## Les règles (décidées)
- **12 badges** pochoir, liste et raretés dans `docs/marque/filigranes/badges.json` (fichiers PNG à côté, planche `lot2-planche.png`).
  - 4 badges **de départ** (glace, gun, dollars, spirale) : donnés d'office à tous les abonnés, jamais en drop.
  - 8 badges à gagner : Lunettes, Peace, Choqué, Micro (**Commun**), Grillz de glace, Vénère (**Rare**), Chaîne de glace (**Épique**), Couronne de glace (**Légendaire**).
- **Drop** : à chaque export réussi, **1 chance sur 3** qu'un badge tombe. S'il tombe, rareté : Commun 65 %, Rare 25 %, Épique 8 %, Légendaire 2 %, puis un badge au hasard dans cette rareté. Soit, par export : chaque commun 5,4 % (1 sur 18), chaque rare 4,1 % (1 sur 24), l'épique 2,6 % (1 sur 38), le légendaire 0,7 % (1 sur 150). Ajouter un badge = une ligne dans la liste, avec sa rareté.
- **Gratuit** : un badge de départ au hasard sur chaque vidéo (glace, dollars, spirale ; jamais le gun). Quand un badge tombe, il est posé **sur cette vidéo seulement**, puis : « Tu as drop un badge Rare : passe Pro pour le garder ». Rien n'est gardé.
- **Pro et Creator Plus** : le badge tombé va dans **sa collection** (gardée sur le compte), réutilisable quand il veut. Au montage : « Aucun » ou un badge de sa collection. Pas de filigrane par défaut.
- **Creator Plus** : en plus, des **badges exclusifs** (le prochain lot, à dessiner avec le propriétaire) et les collabs d'artistes en premier. Rien à dessiner maintenant : prévoir juste un champ `plan: "creator"` sur un badge.
- **Jamais** d'achat de drop, ni de « chance » vendue. Les drops sont gratuits et liés aux exports.
- Pas de pseudo sur un badge. Toujours « stalak.app » dessous.

## App (`app/filigranes-formules`, à reprendre)
1. Les 8 nouveaux badges et `badges.json` ; le tirage du drop à l'export réussi (tirage côté serveur pour un compte, voir Comptes).
2. L'écran du drop : une petite animation (motion-design) qui montre le badge et sa rareté (couleurs : Commun gris bleu, Rare bleu, Épique violet, Légendaire jaune), et le message pour les gratuits.
3. La collection : dans « Format » (📐), les badges gagnés, et les autres en silhouette avec leur rareté (envie de les avoir).
4. L'écran des formules dans l'app : ajouter les badges (voir Marketing pour les mots).
5. Maquette iPhone, planche contact, puis PRÊT.

## Comptes
1. Garder la collection par compte (table `user_badges` : compte, badge, date ; migration 0028), lue par `/api/me`.
2. Tirer le drop **sur le serveur** à l'export réussi d'un compte (pas de triche possible depuis le navigateur), une fois par export, avec une limite par jour pour éviter les abus.
3. Compteur anonyme des drops par rareté au tableau de bord.
4. `appsec-review`.

## Marketing
1. Page Tarifs EN/FR et accueil : Pro = « Choose your watermark, or none » + « Keep every badge you drop » ; Creator Plus = « Exclusive badges + artist collabs first ». Gratuit = « Random watermark badge on every video ».
2. `llms.txt` et FAQ : une ligne sur les badges à collectionner.
3. Plus tard, une vidéo réseaux « drop rate » quand c'est en ligne.

## Juridique
1. Conditions EN/FR : les badges sont des éléments décoratifs gratuits, tirés au hasard, sans valeur en argent, non échangeables ni vendables ; on n'achète jamais une chance de drop ; Stalak peut ajouter ou retirer des badges. Dis si les taux doivent être affichés (à mon avis oui, par transparence : une page « Drop rates »).
2. Confidentialité : la collection est gardée avec le compte et effacée avec lui.
