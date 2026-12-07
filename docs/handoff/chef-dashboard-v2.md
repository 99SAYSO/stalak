# Tableau de bord v2 : versions de Stalak et refonte (demande du Chef, 3/12, 4 h)

Pour **Comptes** (tableau de bord, serveur, base) avec une petite partie **App** (le numéro de version envoyé avec chaque mesure). Branche `compte/dashboard-v2` (+ `app/version-stamp`). Skills conseillés : `dataviz` (graphiques), `growth-engineering` (contrat de mesures).

Demande du propriétaire, mot pour mot sur l'essentiel : « des v1, v2, v3 de Stalak à chaque grosse mise à jour, pour séparer les stats du dashboard par version » ; « revois tout le dashboard, pas pour donner moins d'infos mais pour éviter les infos répétitives, mieux rangé, plus propre, qu'on puisse comparer les versions » ; « Clarity et nos stats se marchent dessus ? » ; « des graphiques faciles à comprendre pour les visites, l'argent » ; « prends exemple sur les outils de stats connus » ; « ne néglige surtout pas la data, c'est IMPORTANT ».

**Règle : maquette d'abord** (sur `admin-demo`, fausses données), validée par le propriétaire avant de toucher au vrai tableau. Rien n'est enlevé sans qu'il le voie : on range, on ne coupe pas d'information utile.

## 1. Les versions de Stalak

### Ce qu'on veut
- Chaque grosse mise à jour = un numéro : v1, v2, v3… Le Chef décide du numéro au moment de la mise en ligne (règle ajoutée à `chef-passation.md`) et l'écrit dans `STATUS.md`.
- Sur chaque graphique dans le temps : une ligne verticale fine à la date de chaque version, avec son nom (« v6 · exports corrigés »). C'est ce que font Amplitude et Mixpanel (« annotations »).
- Un onglet **Versions** pour comparer deux versions côte à côte (voir 3.7).

### Comment (proposition, à ajuster par Comptes)
- Table `releases` (migration) : `version` (« v6 »), `released_at` (date et heure), `title` (5 mots), `notes` (1 ligne). Remplie par le Chef à chaque mise en ligne (une ligne SQL, ou un petit formulaire dans l'onglet Versions).
- **App** : une constante `APP_VERSION` mise dans le build, envoyée avec chaque mesure (`/api/ev`, visites, étapes). Côté serveur, les compteurs gardent la version : nouvelle table `version_counts (version, day, name, n)` à côté de `daily_counts` (ne rien casser de l'existant).
- **Avant la mise en place**, on attribue la version par la date (la période entre deux `released_at`). Versions passées proposées par le Chef (à valider par le propriétaire) :

| Version | Date | Ce qui a changé |
| --- | --- | --- |
| v1 | 31/10 | Lancement (offre hybride, premiers exports) |
| v2 | 1/11 | Site en anglais à l'adresse principale, paiements Paddle |
| v3 | 24/11 | Refonte mobile (lot 1) et offre à 1 € |
| v4 | 26/11 | Essai Pro de 7 jours |
| v5 | 29/11 | Activation rapide (le « wow » plus tôt) |
| v6 | 2/12 | Exports corrigés (iPhone, Android), test A/B de l'accueil, e-mails d'essai |
| v7 | à venir | Badges à collectionner |

- Comparer deux versions = comparer des **taux** (par visiteur, par éditeur ouvert, par export lancé), jamais des totaux, car les versions ne durent pas le même nombre de jours. Afficher aussi le nombre de jours et de visiteurs de chaque version, et prévenir quand il y en a trop peu pour conclure (moins de 100 visiteurs ou moins de 7 jours).

## 2. Ce qui se répète aujourd'hui (constat du Chef, 3/12)

Le tableau a 10 onglets : Accueil, Aujourd'hui, Heures, Inscrits, Visiteurs, Argent, Entonnoir, Analytics (Google + Clarity), Messages, Santé.

- **Oui, Clarity et nos stats se marchent dessus.** Les sources, pays, appareils et langues existent trois fois : dans « Visiteurs » (nos chiffres), dans Google Analytics et dans Clarity. Les sessions par jour de Clarity refont nos visites par jour, avec d'autres chiffres (Clarity et GA ne voient que les gens qui acceptent les cookies, nous voyons tout le monde). Résultat : trois chiffres différents pour la même chose.
- « Accueil », « Aujourd'hui » et « Heures » montrent le même trafic découpé autrement.
- La carte « Vidéos exportées » apparaît deux fois (Entonnoir et Pourquoi les exports ratent).

**Règle proposée :** **nos chiffres (base D1) sont la seule source pour compter** (visites, sources, pays, appareils, langues, étapes, argent). **Clarity sert seulement à comprendre le comportement** (clics morts, clics de rage, défilement, et le lien vers les enregistrements des pages qui posent problème). **Google Analytics** ne sert plus que pour Google Ads / la Search Console : on retire ses copies (sources, pays, appareils, langues) du tableau, et on garde seulement ce que nous n'avons pas (les mots tapés sur Google, si la Search Console est branchée). Si un chiffre de Clarity ou GA est montré, il est marqué « (cookies acceptés seulement) ».

## 3. Le nouveau rangement

En haut de chaque onglet, la même barre : **période** (aujourd'hui, 7 j, 30 j, 90 j, tout), **comparer à** (période d'avant, ou une version), **filtres** (pays, appareil, langue, source, version). Plus de « 🇫🇷 Paris / 🇺🇸 New York » éparpillé : un réglage unique de fuseau.

Modèles : GA4 et Plausible (trafic), Amplitude et Mixpanel (parcours, rétention, versions), ChartMogul et Baremetrics (argent d'un abonnement). Graphiques simples : une ligne dans le temps pour une évolution, des barres pour comparer, un entonnoir pour un parcours, un tableau en couleurs pour la rétention. Chaque graphique a un titre qui dit ce qu'il faut retenir et l'unité.

### 3.1 Vue d'ensemble (remplace Accueil + Aujourd'hui)
- 6 grands chiffres avec une petite courbe et la variation par rapport à la période d'avant : **visiteurs**, **éditeur ouvert (% des visiteurs)**, **vidéos exportées**, **essais démarrés**, **revenu mensuel récurrent (MRR)**, **abonnés payants**.
- Un graphique « visiteurs et vidéos par jour » (deux lignes), avec les versions marquées.
- Les alertes (erreur serveur, export qui casse, paiement refusé) en bandeau en haut, seulement s'il y en a.

### 3.2 Acquisition (remplace Visiteurs + Heures + la moitié d'Analytics)
- D'où ils viennent (source, page d'entrée, campagne `utm`, `ref=producthunt`), pays (carte ou globe), appareil, langue.
- Une carte de chaleur heure × jour (remplace l'onglet Heures).
- Pour chaque source : visiteurs, % qui ouvrent l'éditeur, % qui exportent, essais, abonnés. C'est la vraie question : quelle source ramène des gens qui paient.

### 3.3 Parcours (l'entonnoir, remplace Entonnoir)
- Un entonnoir clair, en personnes uniques : visite → « Choisir mon son » → son chargé → 1re prise → 2 prises → montage vu → export lancé → vidéo faite → formules ouvertes → paiement ou essai.
- Le % perdu à chaque marche, en gros, et la marche qui perd le plus en couleur.
- Découpage par appareil, source, langue et version (un clic).
- Les tests A/B (accueil v5…) avec leurs résultats par version de l'écran et un avertissement tant qu'il y a trop peu de monde.

### 3.4 Exports et qualité (remplace « Pourquoi les exports ratent » + Santé)
- Taux de réussite des exports par jour et par appareil (ligne), raisons d'échec (barres), le reste du détail actuel replié en dessous.
- Santé du serveur, marges (D1, R2, quotas) et coûts.

### 3.5 Argent (remplace Argent)
- **MRR** dans le temps, découpé façon ChartMogul : nouveaux, réactivations, passages à une formule plus chère, arrêts. Chaque barre = ce qui a fait bouger le revenu ce mois-là.
- **Revenu encaissé** et **net après Paddle et taxes**, par mois.
- **Essais** : démarrés, en cours, convertis en payant, annulés ; taux de conversion essai → payant.
- **Arrêts (churn)** : nombre et % par mois, raisons (« Pourquoi tu arrêtes ? »).
- **Revenu moyen par abonné (ARPU)** et **valeur estimée d'un client (LTV)**, avec un avertissement tant qu'il y a peu d'abonnés.
- Offre à 1 €, formules, devises et pays, refus de paiement : gardés, repliés en dessous.

### 3.6 Rétention (nouveau)
- Tableau de cohortes par semaine de première visite (ou de création de compte) : % qui reviennent en semaine 1, 2, 3, 4 ; et % qui refont une vidéo.
- Utilisateurs actifs par jour, par semaine, par mois (DAU, WAU, MAU).
- Pour les abonnés : % encore abonnés après 1, 2, 3 mois.

### 3.7 Versions (nouveau)
- Choisir deux versions (par défaut : la dernière et celle d'avant). Pour chacune : jours, visiteurs, et les mêmes taux que la vue d'ensemble (éditeur ouvert, vidéo faite, export réussi, essai, paiement, revenu par visiteur). Écart en couleur, et « pas assez de données » quand c'est le cas.
- La liste des versions (`releases`) avec date, titre et notes ; formulaire pour en ajouter une.

### 3.8 Comportement (Clarity, remplace l'autre moitié d'Analytics)
- Seulement ce que nous n'avons pas : clics morts, clics de rage, défilement, retours rapides, par page et appareil, avec le lien vers les enregistrements Clarity de cette page. Plus de sessions, canaux ni appareils Clarity.

### 3.9 Utilisateurs et messages (Inscrits + Messages)
- Derniers inscrits, fiche d'un compte, messages des abonnés, réglages (notifications, e-mail de remerciement).

## 4. La data à ajouter (ce qui manque aujourd'hui pour être « intouchables »)
1. **Version** sur chaque mesure (partie 1).
2. **Personnes uniques** à chaque étape du parcours (pas seulement des événements) : `step_visits` le fait déjà en partie, à étendre à toutes les marches.
3. **Compteurs manquants** déjà repérés par App : appui sur « Choisir mon son », choix dans « Où est ton son ? », sélecteur fermé sans fichier, « Voir un exemple » ; caméra ouverte / refusée / fermée sans prise / prise importée (P3).
4. **Retours** : première visite et retours de la même personne (identifiant de visite déjà gardé), pour la rétention.
5. **Source gardée jusqu'au paiement** pour chaque compte et chaque essai (déjà en partie : `signup_source`, `payments.source`) : afficher le revenu par source.
6. **Contrôle de cohérence** quotidien : si un compteur tombe à zéro d'un coup (mesure cassée), alerte.

## 5. Ordre de travail proposé
1. Maquette complète sur `admin-demo` (fausses données), montrée au propriétaire. Pas de vrai changement avant son « ok ».
2. Versions : table `releases`, `APP_VERSION` (App), `version_counts`, versions passées par la date.
3. Onglets dans cet ordre : Vue d'ensemble, Parcours, Argent, Versions, Acquisition, Rétention, Exports et qualité, Comportement, Utilisateurs.
4. Tests, `appsec-review` (le tableau montre des données privées), compte rendu `docs/handoff/compte-dashboard-v2.md`, PRÊT.
