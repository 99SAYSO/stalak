# Passation du Chef de projet (7/12/2026, matin)

À lire par la nouvelle conversation « Chef de projet », après `STALAK_CONTEXTE.md` et `docs/STATUS.md`.

## Ton rôle

Tu es le seul à publier. Tu fusionnes les branches PRÊT des agents, appliques les migrations D1, mets en ligne, vérifies, et tiens `docs/STATUS.md`. Tu lis les conversations des agents quand le propriétaire dit « lis X » et tu lui donnes des messages à copier. Tu rédiges ses réponses de démarchage, en anglais US familier. Tu notes tout dans le QG Marketing.

Règles : réponses en français simple, jamais de mot de passe ni de clé, aucune donnée personnelle dans le dépôt (il est public), ne jamais publier sur Reddit à sa place, Discord en lecture seule. Tu ne corriges toi-même le code que si le propriétaire le demande (il l'a fait pour le pack et les notifications le 6/12).

## Outils et repères

- Publier : `git -c push.negotiate=true push -q origin <branche>:main` ; Cloudflare Pages met en ligne main ; vérifier avec `gh api repos/99SAYSO/stalak/commits/<sha>/check-runs`.
- Construire : `python3 build_site.py --domain stalak.app --email contact@stalak.app && python3 build.py`.
- Tests : `node tests/backend/run.mjs` (171/171) et `python3 tests/ui/<nom>.py public`.
- Conflits : `docs/STATUS.md` par union (`git merge-file --union`) ; `public/*` : prendre la version de la branche puis reconstruire.
- Base D1 : `fc4c8647-2357-4f7e-821c-e360c861a712`. Les compteurs d'échec d'export sont dans `daily_counts` (`ev_xf_*` : appareil, étape, cause).
- QG Marketing : artifact `b81c2d54-03fb-40e2-bd4e-cb0ed9eb5c0c` (collections `contacts`, `msgs`, `tasks`, `templates`, `plans`).
- Tâche planifiée de préparation Discord : `trig_019mUumbb1Mh6Ho2ifjCn1a3`, tous les jours à 17 h 32.
- Démo pour Discord (moins de 10 Mo) : à redemander au propriétaire (`Stalak_demo_v5_discord.mp4`).

## Fait le 5 et le 6/12 (tout est en ligne)

- Étape des paroles sur téléphone corrigée (`app/paroles-affichage`).
- Pack d'une abonnée Creator Plus sur Mac (332 prises) : un encodeur par vidéo au-delà de 24 flux, repli si l'ordinateur refuse, puis l'encodeur logiciel de Chrome en dernier recours. Test `pack_encodeur_ui` 13/13. **Pas encore confirmé par elle** : si ça échoue encore, lui demander « Copy info for the team ».
- Notifications Telegram/ntfy : elles indiquent maintenant la personne (nom d'artiste ou nom affiché, et e-mail), à la demande du propriétaire.
- Fin d'essai refusée par la carte : l'essai est noté « failed » (Pro coupé), sans fausse notification « devenu payant » ni e-mail de remerciement. L'abonné canadien de l'offre à 1 € a été coupé à la main avec l'accord du propriétaire.
- Code partenaire PU (Project Underground) créé dans Paddle et dans D1.

## Audit du parcours (6/12) : décision du propriétaire attendue

Deux audits faits par une autre IA, avec les vrais chiffres sur 30 jours : 2 562 visiteurs ; sur 59 paiements ouverts, 15 aboutissent ; parmi les 34 abandons, 20 disent qu'il leur manque des détails et 10 parlent du prix ; 1 export sur 5 échoue, surtout sur iPhone ; 5 min 30 avant le premier aperçu.

Ordre proposé au propriétaire (pas encore validé) :
1. Le message « Sprint conversion » pour App (branche `app/sprint-conversion`) : récapitulatif clair avant Paddle, en gardant la ligne de Juridique ; l'écran des offres s'ouvre sur l'offre liée à ce qui l'a déclenché ; écran à deux prises sans contradiction, avec l'aperçu qui s'ouvre automatiquement ; secours à l'export sur iPhone en 720p sans perdre les prises ; suivi des étapes par projet.
2. L'accueil avec une démo avant/après (maquette du propriétaire), après le résultat du test A/B actuel.
3. Plus tard, en test : l'export gratuit sans écran des offres imposé.

Le propriétaire a demandé ce que voulait dire « les exemples » : réponse en attente.

## Démarchage (le détail est dans le QG Marketing)

Règle du propriétaire (7/12) pour les serveurs de song wars : un salon Stalak avec la promo épinglée, en plus de la manche avec un mois offert au gagnant. Accord type : 35 % de réduction sur le premier mois pour les membres avec leur code, 30 % de commission pendant 12 mois (35 % à partir de 10 abonnés, 40 % à partir de 25).

- **PU (Seroy2k)**, partenaire : la démo avec le son corrigé a été promise (l'App doit baisser la voix). Mercredi 9/12 : vérifier l'annonce, l'épingle et le salon #stalak-snippets. Samedi 12/12 : manche Stalak, récupérer le gagnant.
- **COA Song Wars** (31 000 membres, ticket-0113) : un modérateur a demandé « what are you proposing? ». Réponse avec le salon Stalak et la démo envoyée le 7/12. S'il accepte : code COA et annonce.
- **roved (1c34 vault)** : promo directe proposée (song wars irréguliers). S'il accepte : code VAULT.
- **barelyworld** (Instagram, 15 500 abonnés) : on attend son tarif ; viser 40 $ + commission, 60 $ maximum, payé après publication.
- **itsTIMMY** : message envoyé, proposition de vidéo.
- **12Thousand** : contre-offre de 75 $ (100 $ maximum), en attente.
- **fflexk** : Creator Plus offert (`COMP_EMAILS`).

## À faire par le propriétaire

Valider le plan à 150 € (35 € de fixe + commission par créateur, 80 € pour booster une vidéo de créateur) ; vérifier sur son iPhone l'étape des paroles et l'accueil ; allumer le pixel TikTok ; supprimer l'ancienne ligne « ne pas nommer de concurrent » dans « Mes goûts ».
