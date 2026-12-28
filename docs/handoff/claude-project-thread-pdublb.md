# Refonte proposée : la caméra devient l'accueil (maquette du 28/12/2026)

Statut : EN COURS. 1er avis du propriétaire le 28/12 à 23 h 46 : il aime beaucoup la version, les animations et le montage, mais doute de l'accueil. Accueil refait le 29/12, son avis est attendu. Rien n'est changé sur stalak.app.
Maquette : https://claude-project-thread-pdublb.stalak-site.pages.dev/maquette/ (sans filmer : `?m=demo` ; anglais : `?l=en` ; pour la montrer à quelqu'un qui ne connaît pas Stalak, sans l'onglet « Maquette » : `?test`)
Planche avant / après : https://claude.ai/artifact/UG8MLfzX1PD9TNdHcRPn2Y
Migration : aucune.

**Ne pas fusionner `site_src/maquette/` ni `public/maquette/` dans main** : c'est une page d'essai, à part de l'app, non indexée.

## Demande (28/12, 22 h 35)
Refaire Stalak en entier d'après nos données et montrer une maquette. À la place de l'accueil et de « Créer mon snippet », on filme directement : en arrivant, la personne comprend qu'elle peut tourner ses vidéos. Raccourcir encore.

## Son avis du 28/12, 23 h 46, et ce qui a été refait
« Est-ce qu'un mec qui vient avec zéro connaissance, il va comprendre comment ça marche ? » **Règle retenue : l'accueil doit être compris par quelqu'un qui ne connaît rien à Stalak.**
Ce qu'un inconnu ne pouvait pas deviner avant : la vidéo finie n'arrivait qu'après 4,6 s, le son n'était jamais cité, rien ne disait que c'est le même passage 3 fois, les cases numérotées étaient vides, « Exemple » avec un point rouge ressemblait à un enregistrement en cours.
Maintenant : dès la première image, trois vidéos nommées Prise 1, Prise 2, Prise 3, la phrase « Rappe ton son 3 fois. On fait le montage. » et un seul bouton rouge « Filmer ». Au bout de 3 s, les prises se rangent et deviennent la vidéo montée, « Fait avec Stalak ». Les cases et le bouton du son ont quitté l'accueil. « Comment ça marche » : 3 étapes pour qui hésite. « J'ai déjà filmé » pour les vidéos déjà prêtes. Même logique que l'accueil actuel validé (deux prises → le résultat), mais en mouvement.
Vérifier avec de vraies personnes : montrer la page `?test` 5 secondes, la cacher, demander « ça sert à quoi ? tu fais quoi en premier ? ».

## Les chiffres qui la justifient (compteurs D1, 14 au 28/12, par visite)
- Accueil vu 1 229 → « Créer mon snippet » 719 → son mis 569 → 1re prise 465 → montage vu 389 → export lancé 172 → vidéo récupérée 149.
- 4 visites sur 10 partent de l'accueil sans rien toucher. Depuis Instagram : 74 arrivées, 18 touchent le bouton, 2 vidéos.
- Filmer dans Stalak finit plus souvent : 97 vidéos sur 284 (34 %), contre 31 sur 153 (20 %) avec des vidéos importées. C'est un lien, pas une preuve de cause.
- Arrivée → premier montage : 3 min 01 (médiane).

## Le parcours proposé
Deux écrans, l'accueil puis la caméra, et la neige qui monte pour donner un choix puis redescend.
1. Arrivée : les 3 prises, puis la vidéo montée, gros bouton rouge « Filmer ». La caméra n'est demandée qu'après ce geste (d'après Google, une demande sans geste est acceptée 12 % du temps, 30 % après un geste).
2. « Tu rappes sur quel son ? » : fichier, son d'une vidéo, ou le faire écouter. Stalak propose le passage (15 s), on le déplace du doigt.
3. Un appui : 3 prises à la suite, comptées sur le beat, 5 s entre deux (refaire, pause).
4. Le montage arrive tout seul. Outils à droite, « Effets » pour les abonnés (place prête pour la branche `claude/project-thread-f0o8r9`).
5. Question d'export simple (deux offres), écran de fin inchangé.
Cas prévus : caméra refusée, ouverture dans Instagram, vidéos de la galerie, pas de fichier.

Environ 11 touchers et 6 écrans aujourd'hui avant de voir son snippet, 5 touchers et 2 écrans dans la maquette.

## Décisions passées que ça changerait (à faire valider)
- Accueil actuel (deux prises → résultat, « Créer mon snippet ») remplacé par la caméra.
- Écrans « son » et « passage » remplacés par une fiche et une bande.
- Barre du bas et « + » supprimés : « Mes snippets », compte, aide et pack derrière le logo.
- Outils de l'aperçu à droite de la vidéo.
Inchangés : prix, offre à 1 €, filigrane, gratuit, question d'export simple.

## Ce qui est vrai, ce qui est simulé
Vrai : caméra, enregistrement, calage, recherche du beat, passage proposé, montage, aperçu (fonctions copiées de `src/app.js` dans `engine.js`). Simulé : export, compte, paiement, paroles automatiques, filtres avancés.

## Tests
Parcours complet joué au doigt sous Chromium, avec les prises d'exemple et avec une caméra simulée ; vidéos de la galerie, caméra refusée, son à l'oreille ; 375 × 553 à 412 × 785, 390 × 844, ordinateur ; FR et EN. Aucune erreur. Adresse de test ouverte dans son Chrome : elle n'envoie pas de morceaux de fichier (réponse 200 à une demande partielle), donc une vidéo lue directement ne peut pas avancer ni reculer ; les vidéos d'exemple sont téléchargées en entier puis jouées depuis la mémoire. **Pas testé sur un vrai iPhone.**

## Si le propriétaire dit oui
Le faire dans `src/`, puis comparer avec l'accueil actuel : la moitié des visites sur chaque version, et on regarde la part qui arrive à la première prise et à la vidéo récupérée.
