# Compte rendu Comptes → Chef : tableau de bord v2 — le vrai tableau (03/12/2026)

Statut : PRÊT
Branche : `compte/dashboard-v2`
Demande : `docs/handoff/chef-dashboard-v2.md` ; maquette validée par le propriétaire le 3/12 à 5 h 15 (4 points).
**Démo (le vrai code, fausses données) : https://compte-dashboard-v2.stalak-site.pages.dev/admin-demo/** · ancien tableau en démo : `/admin-demo/v1/` · maquette validée : `/admin-demo/v2/`
Skills utilisés : `dataviz`, `growth-engineering` (contrat de la version), `appsec-review` (plus bas).

## À faire par le Chef, dans cet ordre
1. **Migration 0029** (annoncée au propriétaire avant le code) : `migrations/0029_visit_version.sql`, une ligne, n'efface rien : `ALTER TABLE visits ADD COLUMN av TEXT;`. Le code marche avec ou sans elle (sans elle, chaque visite est rangée dans la version en ligne ce jour-là). La lancer **avant** la mise en ligne pour avoir la version de chaque visite dès le premier jour.
2. Mettre en ligne. Aucun secret, aucun réglage Cloudflare.
3. **À chaque grosse mise en ligne** : ajouter la ligne de la version dans `functions/_lib/releases.js` (nom, date, titre, ce qui a changé) et écrire le même nom dans le fichier `VERSION` (aujourd'hui `v6` ; `v7` quand les badges partent, avec sa date). Elle apparaît dans l'onglet Versions et sur les courbes.
4. **« Où est passé quoi ? »** : reste 2 semaines après la mise en ligne. Dis-moi la date de mise en ligne : je préparerai la petite branche qui le retire.

## Ce qui est fait
- **Version de Stalak sur chaque mesure** : fichier `VERSION` → `build_site.py` met `<meta name="stalak-version">` dans les pages → `account.js` (`event()`) et `app.js` (visites) envoient `av`. Le serveur garde seulement une version connue (`releases.js`), sinon la date décide. Visites : colonne `visits.av`. Étapes qui comptent (exports, formules, paiement) : compteurs `av:<version>:<étape>`.
- **`GET /api/admin/v2`** (`functions/_lib/dash2.js`, admin seulement, comme les autres routes) : un jour par ligne depuis le 31/10, découpages par source, pays, appareil, langue, version, carte heure × jour (Paris / New York), test A/B, temps jusqu'au « wow ». **Les filtres** (pays, appareil, langue, source) s'appliquent à tout ce qui touche aux visites (visites, étapes, vidéos). Les comptes, essais, paiements ne sont pas liés à une visite (rien sur la personne avec la visite) : avec un filtre, ils s'affichent « non filtrable ».
- **La page v2 à `/admin/`** : les 9 onglets + « Où est passé quoi ? », la barre commune, les versions en pointillés sur les courbes, la comparaison de deux versions, les avertissements « pas assez de données ». Argent, essais, arrêts, Clarity, inscrits et messages lisent les routes du premier tableau (mêmes chiffres).
- **L'ancien tableau reste entier à `/admin/v1/`** (rien n'est perdu). Les détails non refaits ont un lien « ↗ » vers la bonne page de l'ancien : offre à 1 €, paiements abandonnés, test payant, détail des exports ratés, enregistrements Clarity, réponse aux messages, réglages (Telegram, e-mails de test, « disponible »).

## Différences avec la maquette (à dire au propriétaire)
Ce que nos données ne permettent pas, remplacé par le plus proche qui est vrai :
1. **Rétention : pas de cohortes semaine par semaine.** Le numéro de visite change à chaque page ouverte (pas de cookie, c'est voulu) : on ne peut pas suivre une même personne d'une semaine à l'autre. À la place : « Ceux qui reviennent » (part des visiteurs déjà venus un autre jour, par jour), les abonnés encore là après 1 mois et l'activité pendant l'essai. Les vraies cohortes demanderaient un identifiant durable (un cookie) : décision du propriétaire.
2. **Argent : pas de « mouvements du MRR » semaine par semaine ni de LTV.** L'historique du MRR n'est pas gardé. À la place : « Encaissé par jour ». Les mouvements pourront venir plus tard (une photo du MRR chaque jour).
3. **Pas encore** : campagnes `utm` et pages d'entrée, actifs jour / 7 j / 30 j, mots tapés sur Google (Search Console n'est pas branché), contrôle quotidien « un compteur tombe à zéro ».
4. **« Ajouter la version »** : pas de formulaire. Les versions sont dans le code (`releases.js` + `VERSION`), ce qui évite une table et une migration.
5. **Parcours** : « Choisir mon son » (compté depuis le 2/12) et les étapes de l'éditeur (depuis le 26/11) s'affichent seulement quand toute la période est après ces dates. Sinon elles ressembleraient à une perte. Formules, essais et paiements sont écrits à part sous l'entonnoir : ce ne sont pas des personnes uniques.

## Pour App
Rien à faire. La version part toute seule avec `acctEvent(...)` et avec les visites. Seule exception : si App envoie une mesure par un autre chemin (un `fetch` direct, `sendBeacon`), il faut y ajouter `av`.

## Sécurité (appsec-review, bornée à cette branche)
- Route admin : même contrôle Cloudflare Access que les autres, GET seulement. Testée sans jeton (403).
- Filtres de l'adresse : listes fermées ou formats stricts, valeurs passées à la base comme paramètres. Le test essaie `ios' OR 1=1 --` : il est ignoré. Le SQL des versions vient seulement des constantes du code.
- `av` : seulement une version connue. Le test envoie `v6'; DROP TABLE…` et `v99` : ils ne sont pas gardés, et aucun nom de compteur n'est créé.
- Page : tout ce qui vient de la base est échappé, y compris dans les infobulles. CSP stricte avec nonce (`connect-src 'self'`). La démo ne demande rien au serveur (`connect-src 'none'`), avec des adresses inventées `@demo.stalak`.
- Données personnelles : la version est un numéro, rien de plus. Aucune nouvelle donnée sur la personne.
- Non vérifié : aucun paquet ajouté, rien à auditer côté dépendances.

## Fichiers
Nouveaux :
- `VERSION`
- `functions/_lib/releases.js`
- `functions/_lib/dash2.js`
- `functions/_lib/admin-v2-page.js`
- `migrations/0029_visit_version.sql`
- `tests/ui/dashboard_v2_ui.py`

Modifiés :
- `functions/_lib/metrics.js` (`av` pour les visites et les étapes)
- `functions/_lib/admin.js` (route `v2`)
- `functions/admin/[[path]].js` (`/admin/` = v2, `/admin/v1/` = l'ancien)
- `functions/admin-demo/[[path]].js`
- `build_site.py` (balise version)
- `src/account.js`, `src/app.js` (envoi de `av`)
- `tools/admin_demo_data.mjs`, `functions/_lib/admin-demo-data.js` (démo v2)
- les tests, et `tests/ui/server.mjs` (`/__test/admin-login` ouvre `/admin/v1/`, ou la v2 avec `?to=v2`)

## Tests
- Serveur : 158/158 (nouveau test : version des visites et des étapes, jours, filtres, découpages, versions, filtres piégés, et marche sans la migration).
- `tests/ui/dashboard_v2_ui.py` : 88/88, le vrai tableau (fausse base) et la démo, à 1280 et 390 px, chaque onglet. Il vérifie :
  - pas d'erreur ;
  - rien de plus large que l'écran ;
  - un filtre redemande le serveur et s'affiche ;
  - « non filtrable » apparaît ;
  - `/admin/v1/` s'ouvre.
- Anciens tests UI du tableau : `analytics_ui` 76/76, `support_ui` 64/64.

---
## Historique : étape 1, la maquette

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
