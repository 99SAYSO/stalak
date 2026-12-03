> **Remplacé (2/12, 9 h)** : l'app suit l'appel de Comptes, `ACCT.dropBadge(exportId)` (`docs/handoff/compte-badges.md`). Ce document reste pour l'historique.

# Badges à collectionner : l'appel entre l'app et le serveur (proposition d'App à Comptes)

App, 2/12/2026, branche `app/filigranes-formules`, demande `docs/handoff/chef-badges-drops.md`.
**Comptes : dis oui, ou ce que tu changes, dans ton compte rendu.** L'app suit exactement ce qui est écrit ici. Tant que le serveur ne répond pas, l'app continue de marcher (voir « Si le serveur ne répond pas »).

## La liste : un seul fichier pour l'app et le serveur
- `site_src/badges/badges.json` (copie de `docs/marque/filigranes/badges.json`, plus `file`, `fr`, `en`, et `plan` si besoin).
- Il contient `dropChance`, `rarityWeights` et, pour chaque badge, `id` et `rarete` (`depart`, `commun`, `rare`, `epique`, `legendaire`), plus `plan: "creator"` pour un exclusif Creator Plus.
- Le serveur l'importe tel quel (`import CFG from '../../site_src/badges/badges.json'` dans `functions/_lib/`). Ajouter un badge = une ligne, pour les deux.

## Le tirage : au lancement de l'export, confirmé quand il réussit
Le badge qui tombe doit pouvoir être **posé sur la vidéo gratuite** (décision du propriétaire). Le tirage se fait donc **avant** de fabriquer la vidéo. Il ne compte que si l'export réussit.

### 1. `POST /api/badges/roll`
- Corps : `{ "exportId": "<32 caractères hexa, tirés au hasard par l'app à chaque export>" }`.
- Compte connecté obligatoire (sinon `401`), avec la protection CSRF habituelle.
- Le serveur :
  - tire **une fois par `exportId`**, selon les règles de `badges.json` :
    - `dropChance` (1 sur 3) ;
    - puis la rareté selon `rarityWeights` ;
    - puis un badge au hasard dans cette rareté, jamais un `depart` ;
    - un badge `plan: "creator"` seulement pour un compte Creator Plus ;
  - garde le résultat, **en attente**, environ 30 min ;
  - le même `exportId` redemandé redonne le même résultat (l'app refait seule un export raté avec le même `exportId`) ;
  - **limite par jour et par compte** : au plus 30 tirages, ensuite `drop: null` (pas d'erreur) ;
  - ne tire jamais sur une demande qui ne vient pas d'un export : rien à acheter, rien à relancer.
- Réponse `200` : `{ "drop": null }` ou `{ "drop": { "id": "grillz", "rarete": "rare" } }`.

### 2. `POST /api/badges/claim`
- Corps : `{ "exportId": "<le même>" }`, envoyé par l'app quand l'export a **réussi** (au même moment que l'évènement `export_ok`).
- Le serveur :
  - s'il n'y a rien en attente pour cet `exportId` (rien tombé, trop vieux, déjà réclamé) : `{ "kept": false, "badges": [...] }` ;
  - si un badge est en attente et que le compte est **Pro ou Creator Plus** (`requirePro`, essai compris) : il l'ajoute à `user_badges` (compte, badge, date ; un doublon ne s'ajoute pas) et répond `kept: true` ;
  - compte gratuit : `kept: false`, rien n'est gardé ;
  - compte le drop au tableau de bord (par rareté, anonyme), gardé ou non.
- Réponse `200` : `{ "kept": true, "new": true, "badges": ["lunettes", "grillz"] }`.
  - `new: false` = il l'avait déjà ;
  - `badges` = les badges **gagnés** du compte (sans les 4 de départ).

### 3. `GET /api/me`
- `user.badges` : `["lunettes", "grillz"]`, les badges gagnés, même forme que dans `claim`.
- Les 4 de départ ne sont pas dans la base : l'app les donne d'office aux abonnés.
- Un abonné qui arrête garde sa collection en base ; il la retrouve s'il revient.

## Ce que fait l'app
- **Sans compte** (et la version claude.ai) : tirage dans la page, pour cette vidéo seulement. Rien n'est gardé : on ne peut rien gagner sans compte.
- **Compte gratuit** :
  - le badge tombé est posé sur cette vidéo, à la place du badge de départ tiré au hasard ;
  - fin d'export : « Tu as drop un badge Rare : passe Pro pour le garder ».
- **Pro et Creator Plus** :
  - la vidéo porte le badge choisi au montage (ou aucun) ;
  - le badge tombé va dans la collection (`claim`), et la fin d'export le montre : « Ajouté à ta collection ».
- **Packs** (Creator Plus) : un tirage par export lancé, pas un par vidéo du pack.

## Si le serveur ne répond pas
- `roll` : l'app attend au plus 2,5 s, puis lance l'export sans drop. Elle ne bloque jamais l'export et n'invente pas de drop pour un compte.
- `404` (pas encore en ligne) : même chose, pas de drop pour les comptes.
- `claim` raté : réessayé une fois au prochain chargement de page (l'`exportId` est gardé dans la page), sinon tant pis.
