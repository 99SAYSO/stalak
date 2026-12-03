# Compte rendu Comptes → Chef : tableau de bord v2 — étape 1, la maquette (03/12/2026)

Statut : EN COURS (maquette prête, **attend le « ok » du propriétaire** avant tout vrai changement)
Branche : `compte/dashboard-v2` (partie de `main` 2dbbcc6)
Demande : `docs/handoff/chef-dashboard-v2.md`
**Maquette : https://compte-dashboard-v2.stalak-site.pages.dev/admin-demo/v2/** (fausses données, rien n'est changé au vrai tableau ; l'ancienne démo reste sur `/admin-demo/`)
Skills utilisés : `dataviz` (formes, couleurs, survols, vue tableau, mode sombre), `growth-engineering` (contrat de la version, plus bas).

## Ce que montre la maquette
- **Une barre commune en haut** : période (aujourd'hui, 7 j, 30 j, 90 j, tout), « comparer à » (la période d'avant ou une version), filtres (pays, appareil, langue, source, version), **un seul réglage de fuseau** (Paris / New York). Sur téléphone, les filtres sont repliés sous « Comparer et filtrer ». Tout se recalcule quand on change un réglage.
- **9 onglets + « Où est passé quoi ? »** : Vue d'ensemble, Parcours, Argent, Versions, Acquisition, Rétention, Exports et qualité, Comportement, Utilisateurs. Le 10e onglet fait la correspondance carte par carte avec le tableau actuel (rien n'est perdu, seuls les doublons partent). Cet onglet n'existera pas dans la vraie version.
- **Versions sur chaque courbe** : une ligne pointillée fine à la date de chaque version (v3, v4, v5, v6), comme les « annotations » d'Amplitude et Mixpanel.
- **Vue d'ensemble** : 6 grands chiffres avec petite courbe et variation, le bandeau d'alerte (seulement s'il y en a), « Visiteurs par jour » et « Vidéos exportées par jour ». Ce sont **deux petits graphiques côte à côte et pas deux lignes sur le même** : les deux nombres n'ont pas la même échelle, et deux échelles sur un graphique trompent (règle du skill `dataviz`). Pas de variation affichée quand la période d'avant n'existe pas encore (Stalak a 33 jours).
- **Parcours** : 10 marches en personnes uniques, le % perdu à chaque marche, la marche qui perd le plus en orange, découpage appareil / source / langue / version, le test A/B de l'accueil avec l'avertissement « pas assez de données », le temps jusqu'au « wow ».
- **Argent** : MRR, encaissé, net, essais, conversion essai → payant, ARPU et LTV (avec « estimation fragile »), mouvements du MRR façon ChartMogul (nouveaux, formule plus chère, réactivations au-dessus, arrêts en dessous), « Pourquoi ils arrêtent », encaissé par source. Offre à 1 €, formules et refus de paiement repliés.
- **Versions** : deux versions côte à côte, en **taux** (par visiteur, par export lancé), jours et visiteurs de chacune, l'écart en couleur, l'avertissement quand une version a moins de 7 jours ou moins de 100 visiteurs ; la liste des versions v1 → v7 et le formulaire « Ajouter la version » (inactif dans la maquette).
- **Acquisition** : par source, les visiteurs **et** ce qu'ils deviennent (éditeur, vidéo, essais, abonnés, encaissé) ; campagnes `utm` et pages d'entrée repliées ; pays, appareils, langues ; carte de chaleur heure × jour (remplace l'onglet Heures).
- **Rétention** : cohortes par semaine de 1re visite, actifs (jour / 7 j / 30 j), abonnés encore là après 1 et 2 mois (« solide en février »).
- **Exports et qualité** : réussite par appareil (3 lignes), raisons d'échec, le détail actuel replié, santé du serveur et marges.
- **Comportement** : seulement Clarity par page et appareil (clics morts, de rage, défilement, retours rapides, lien vers les enregistrements), marqué « cookies acceptés seulement » ; mots tapés sur Google (Search Console). Les sessions, canaux et appareils de Clarity et de GA ne sont plus montrés.
- **Accessibilité / lisibilité** : survol (infobulle) sur chaque point, barre et case ; « Voir le tableau » sous les courbes ; couleurs dans un ordre fixe, vérifiées pour les daltoniens ; mode sombre ; testé à 390 px et 1280 px, sans défilement horizontal ni erreur.

## À valider par le propriétaire (sur la maquette)
1. Le rangement en 9 onglets et « Où est passé quoi ? ».
2. Les versions passées v1 → v6 et leurs dates (proposées par le Chef) ; v7 = badges.
3. Retirer du tableau les copies de Google Analytics et de Clarity (sources, pays, appareils, sessions) : **nos chiffres comptent tout le monde**, eux seulement les cookies acceptés.
4. Les deux petits graphiques séparés (au lieu de deux lignes sur un seul graphique).

## La data à ajouter (après le « ok », étape 2)
- **Migration** : table `releases (version, released_at, title, notes)` remplie avec v1 → v6 ; table `version_counts (version, day, name, n)` à côté de `daily_counts` (rien de cassé). Avant la mesure par version, un jour est rangé dans la version en cours ce jour-là (`released_at`).
- **Personnes uniques** à chaque marche du parcours (étendre `step_visits` aux 10 marches, une fois par identifiant de visite).
- **Retours** : première visite et visites suivantes d'un même identifiant de visite, pour les cohortes (sans rien sur la personne).
- **Source jusqu'au paiement** : déjà en partie (`signup_source`, `payments.source`), à relier aux essais.
- **Contrôle de cohérence** quotidien : un compteur qui tombe à zéro d'un coup (mesure cassée) → une alerte au propriétaire.
- Compteurs déjà acceptés : accueil (`home_*`) et caméra (`cam_*`, `take_gallery`, branche `compte/spotify-lien`).

## Pour App : `APP_VERSION` (contrat de mesure)
**Proposition : Comptes fait presque tout.** Toutes les mesures passent déjà par `src/account.js` → `event()` → `POST /api/event`.
1. **Le numéro** : un fichier `VERSION` à la racine du dépôt (une ligne, ex. `v6`), changé par le Chef à chaque grosse mise en ligne (en même temps que la ligne de `releases`). `build_site.py` le met dans la page : `<meta name="stalak-version" content="v6">` (Comptes).
2. **L'envoi** : `account.js` lit cette balise et ajoute `av: "v6"` à **chaque** mesure (Comptes). Le serveur accepte seulement `^v[0-9]{1,3}$` et une version connue de `releases` ; sinon il range la mesure par la date (rien n'est perdu).
3. **Ce dont App a besoin** :
   - ne rien changer à ses appels `acctEvent(...)` : la version s'ajoute toute seule ;
   - me dire **s'il envoie des mesures sans passer par `acctEvent`** (un `fetch` direct, un `sendBeacon` au moment de quitter la page…) : il faudra y ajouter `av` ;
   - pour une page restée ouverte pendant une mise en ligne, la version est celle de la page chargée (c'est voulu : on mesure la version que la personne voit).
4. **Pas de donnée personnelle** : la version est un numéro, rien d'autre.

## Fichiers (maquette seulement)
`functions/_lib/admin-v2-demo.js` (nouveau), `functions/admin-demo/[[path]].js` (route `/admin-demo/v2/`). Le vrai tableau n'est pas touché.

## Tests
Maquette ouverte à 390 et 1280 px, en clair et en sombre, chaque onglet, et en changeant la période, l'appareil, « comparer à » une version, deux versions et le découpage : aucune erreur, pas de défilement horizontal. Serveur : inchangé.
