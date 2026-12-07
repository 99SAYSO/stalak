Statut : PRÊT

# Branche `app/filigranes-formules` : filigranes « pochoir » et badges à collectionner (drops)

Demandes : `docs/handoff/chef-filigranes-pochoirs.md`, puis `docs/handoff/chef-badges-drops.md` et `docs/handoff/chef-badges-retours-2-12.md` (2/12).
Partie de main `17a1b2a` (2/12), qui contient déjà `app/exports-par-visite`.

**À mettre en ligne avec** `compte/badges` (migration 0028 avant), `marketing/badges` et `legal/badges`. Sans `compte/badges`, l'app marche quand même : un compte n'a simplement pas de drop (`ACCT.dropBadge` absent).

**Maquette** : https://app-filigranes-formules.stalak-site.pages.dev (`/fr/`).

Captures dans `docs/audit/maquettes/` :
- `badges-drops-2026-12-02/maquette-drops.png` (iPhone, FR), dans l'ordre :
  - drop sans compte ;
  - drop d'un compte gratuit avec le compte à rebours de 24 h ;
  - drop d'un abonné ;
  - la collection dans « Format » ;
- les mêmes écrans en EN, dans le même dossier ;
- `filigranes-pochoirs-2026-12-02/` : la feuille « Format », une image exportée et les planches contact.

Retours du propriétaire déjà appliqués :
- cadenas sur les cases sans abonnement ;
- badge réduit à 13 % (2/12, 8 h 32) ;
- 24 h pour garder un drop en passant Pro, lien vers les chances de drop, et création de compte sans compte (2/12, 9 h 10).

## Les badges
- **12 badges**, dans `site_src/badges/` (PNG du propriétaire, copiés de `docs/marque/filigranes/`) et `site_src/badges/badges.json`, qui reprend `docs/marque/filigranes/badges.json` avec `file`, `fr`, `en`.
  - `python3 tools/badges.py` les met dans `src/app.js` (WebP 256 px, environ 13 Ko chacun, en data URL : la version claude.ai les a aussi).
  - Ajouter un badge = son PNG + une ligne (`rarete`, et `plan: "creator"` pour un exclusif Creator Plus), puis relancer.
- **Dessin** :
  - 13 % de la largeur (de la hauteur en 16:9), opacité 85 % ;
  - contour sombre doux (forme élargie, adoucie, encre à 60 %), lisible sur fond clair ;
  - « stalak.app » sous chaque badge (dans le PNG) ;
  - jamais de pseudo.
- **Gratuit** :
  - un badge de départ au hasard (glace, dollars, spirale ; jamais le gun) qui saute de coin en coin toutes les 5 s, dans les coins hors des zones de TikTok et Instagram ;
  - un autre est tiré après chaque export.
- **Pro et Creator Plus** :
  - aucun badge par défaut ;
  - à l'étape Montage (« Format » 📐 sur téléphone, réglages sur ordinateur) : « Aucun », un badge de départ ou un badge gagné, fixe en haut à gauche ;
  - le choix est gardé sur l'appareil.

## Les drops (règles du Chef, appel de Comptes)
- **L'appel** est celui de Comptes (`docs/handoff/compte-badges.md`) : `ACCT.dropBadge(exportId)`, avec un id au hasard fait une fois par export (`crypto.randomUUID()` sans tirets, 32 caractères).
  - Ma proposition `docs/handoff/app-badges-appel.md` (roll + claim) est **remplacée** par celle de Comptes.
  - La collection vient de `ACCT.state.badges` (`starter`, `owned`, `keep`).
- **Quand on tire** :
  - **Abonné** (`keep` vrai) : juste après l'export réussi, comme demandé. Le badge va dans la collection, et la fin d'export dit « Ajouté à ta collection : choisis-le dans Format (📐) au montage » (ou « Tu l'avais déjà »).
  - **Compte gratuit** : le tirage se fait **au lancement de l'export** (au plus 2,5 s d'attente), parce que le badge tombé doit être **posé sur cette vidéo** et que la vidéo n'est pas encore faite après l'export. Rien n'est gardé.
    - Fin d'export : « Tu as drop un badge Rare : passe Pro dans les 24 h pour le garder », « Encore 23 h 59 pour le garder » (d'après `pendingUntil` de Comptes ; sans lui, 24 h après le drop) et le bouton « Garder ce badge → Pro ».
    - **Écart à signaler à Comptes** : pour un compte gratuit, `dropBadge` part avant la vidéo et non après. Si l'export rate, le tirage compte quand même : sans conséquence (rien n'est gardé, même limite de 30 par jour), mais le tableau de bord peut compter un peu plus de drops gratuits que d'exports réussis.
  - **Sans compte** : la page tire elle-même, avec les mêmes chances (vérifié sur 60 000 tirages : 1 sur 3, puis 65 / 25 / 8 / 2 %), pour cette vidéo seulement.
    - Fin d'export : « Tu as drop un badge Rare, pour cette vidéo seulement. Crée un compte pour garder les prochains », bouton « Créer mon compte ».
    - Je ne promets pas de garder ce badge-là : sans compte, il n'est enregistré nulle part.
  - **Erreur** : rien n'est montré, l'export marche ; aucun tirage dans la page pour un compte.
- **Écran du drop** : une carte sur la fin d'export, après la vidéo et son « Enregistrer », avant « Modifier la vidéo ».
  - Le badge sur un disque bleu nuit, cerclé de la couleur de sa rareté : Commun gris bleu, Rare bleu, Épique violet, Légendaire jaune.
  - « Badge drop ! », son nom, sa rareté, le message, et « Voir les chances de drop » (`/drop-rates`, `/fr/taux-de-drop`, page de Juridique).
  - **Animation** (skill `motion-design`, GSAP comme le reste de l'app, téléphone seulement, rien avec « réduire les animations ») : la carte monte (0,3 s, ease-out), le badge grandit de 70 % et se redresse (0,6 s, expo.out), le cercle s'allume, puis le nom, la rareté et le message arrivent ; transform et opacity seulement, sans rebond.
- **La collection** (« Format ») :
  - les 12 badges, ceux de départ d'abord puis du plus commun au plus rare ;
  - ceux pas encore gagnés en **silhouette**, avec leur rareté en couleur ; toucher une silhouette dit « Pas encore drop (Rare) : chaque export te donne une chance de le gagner » ;
  - sans abonnement, le cadenas sur chaque case, qui ouvre Pro.
- **Packs** (Creator Plus) : un tirage par export lancé.
- **Écran des formules dans l'app** :
  - Pro : « Ton filigrane au choix, ou aucun ; tu gardes chaque badge drop » ;
  - Creator Plus : « Badges exclusifs et collabs d'artistes en premier » (sans « le premier lot arrive ») ;
  - Gratuit : « Un badge Stalak au hasard sur chaque vidéo ».
- `public/index.html` : 373 Ko (limite 400 Ko).

Fichiers :
- `src/app.js` : badges, tirage, `badgeUi`, `dropUi`, export, textes `badge.*`, `rar.*`, `drop.*`, `pl.f.*` ;
- `src/markup.html` : l'écran des formules ;
- `src/mobile3.js` : la feuille « Format » ;
- `site_src/badges/` ;
- `tools/badges.py` ;
- `functions/_lib/metrics.js` : aucun changement de plus ;
- tests : `tests/ui/badges_ui.py`, `tests/ui/badges_drops_ui.py`.

## Planche contact (skill `planche-contact`)
4 vidéos de 12 s (gratuit, Pro « Glace », Pro « Aucun »), une image toutes les 0,5 s :
- badge lisible sur ciel blanc et sur bois ;
- jamais dans les zones rouges ;
- saute de coin à 5 s et 10 s sans glisser ;
- Pro fixe en haut à gauche, « Aucun » sans badge.

**0 problème restant.** Refaite après le passage à 13 %.

## Tests
- `badges_drops_ui` 32/32 (nouveau : la liste, les chances, sans compte, compte gratuit, abonné, collection, erreurs) ;
- `badges_ui` 27/27 ;
- `formules_ui` 137/137, `fin_export_ui` 98/98, `exports_rates_ui` 80/80, `vente_ui` 63/63, `export_direct_ui` 14/14, `son_enregistre_ui` 26/26 ;
- serveur 154/154 (avec main).
- `refonte_mobile3_ui` 92/93 : le seul échec (« iPhone SE en : la carte du son… ») est **aussi sur main** aujourd'hui. Il ne vient pas de cette branche.

## Ce qu'il reste
- **Chef** : mettre en ligne avec les 3 autres branches badges (migration 0028 de Comptes d'abord).
- **Comptes** : voir l'écart ci-dessus (tirage au lancement pour un compte gratuit). Renvoyer `pendingUntil` : l'app le lit déjà, sous forme de date ISO ou de nombre.
- **Propriétaire** : un coup d'œil sur `maquette-drops.png` ou la maquette en ligne.

## Goûts appliqués (skill `stalak-da`)
- Badges du propriétaire, sans pseudo ;
- choix au montage ;
- cadenas sans abonnement ;
- badge plus petit ;
- un seul bouton par carte ;
- texte lisible ;
- animation GSAP de l'app.
