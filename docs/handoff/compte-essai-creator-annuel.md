# Compte rendu Comptes → Chef : essai de 7 jours sur Creator Plus à l'année (04/12/2026)

Statut : PRÊT
Branche : `compte/essai-creator-annuel` (partie de main du 4/12, `bc89187`). Sans migration.
Décision : propriétaire, 4/12 à 5 h 30. Prix Paddle déjà créé : `pri_01m8zn37h45zjw5mkgcxdxaeqs` (99,99 $/an, essai 7 jours, carte demandée).

## Ce que le Chef fait à l'intégration
Dans `wrangler.toml`, sous `PADDLE_PRICE_CREATOR_MONTH_TRIAL`, ajouter :
`PADDLE_PRICE_CREATOR_YEAR_TRIAL = "pri_01m8zn37h45zjw5mkgcxdxaeqs"   # Stalak Creator Plus 99.99 USD / year, 7-day trial`
Sans cette ligne, rien ne change : l'essai Creator Plus reste au mois seulement.

## Ce qui est fait
- **Serveur** : le prix annuel d'essai de Creator Plus est reconnu partout où le mensuel l'est.
  - Formule Creator Plus, intervalle « an », pendant l'essai.
  - Un essai par personne, **toutes formules confondues** : après un essai Creator annuel, un essai Pro ou Creator mensuel est arrêté tout de suite par le serveur, rien n'est prélevé, et inversement.
  - Paiements abandonnés rangés en « essai », e-mails et page d'annulation de Creator Plus.
- **`/api/config`** : `paddle.prices.creatorTrial` = `{ month, year }`. `trial.plans` contient `creator` dès que l'un des deux prix existe.
- **App** : `StalakAccount.checkout('creator', 'year', { trial: true })` ouvre l'essai annuel (et `'month'` le mensuel, comme avant).
- **E-mails** : la bienvenue d'un essai annuel dit « puis 99,99 $ par an » / « then $99.99 a year » (déjà calculé à partir du prix). Nouvel aperçu « Bienvenue · essai Creator Plus annuel » dans l'ancien tableau (carte des e-mails d'essai).
- **Conditions EN/FR** :
  - « mensuel seulement » retiré : Creator Plus s'essaie 7 jours « en mensuel ou en annuel » ;
  - prix du 1er prélèvement « 14,99 $ en mensuel, 99,99 $ en annuel » ;
  - encadré du haut (EN) sans « (monthly) ».

  Les pages Remboursements et Confidentialité étaient déjà justes. Date de mise à jour : 4/12, inchangée.

## Tests
- Serveur : 168/168. Le test de l'essai Creator attend maintenant `{ month, year }`, et un nouveau test vérifie :
  - le prix annuel seul suffit à ouvrir l'essai ;
  - l'essai annuel donne Creator Plus à l'année ;
  - l'e-mail de bienvenue dit « $99.99 a year » ;
  - un essai Pro puis un essai Creator mensuel sont refusés et arrêtés après lui ;
  - l'aperçu FR.
- UI : `essai_pro_ui` 205/205 (l’essai Pro marche comme avant).
