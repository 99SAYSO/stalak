# Compte rendu Comptes → Chef : essai gratuit de 7 jours sur Creator Plus (04/12/2026)

Statut : PRÊT (côté serveur, e-mails et conditions). **Il faut une action du propriétaire dans Paddle** (plus bas), puis coller l'identifiant du prix dans `wrangler.toml`.
Branche : `compte/essai-creator` (partie de main du 4/12). Sans migration.
Décision : propriétaire, 4/12 à 2 h 40. Elle remplace « Creator Plus payant dès le premier jour » (23/11).

## Ce que le propriétaire doit cliquer dans Paddle (une fois)
Dans Paddle, à gauche : **Catalog → Products → Stalak Creator Plus → Add price**. Réglages :
1. **Description** (pour toi) : `Creator Plus 14.99 USD / month, 7-day trial`
2. **Type** : Recurring. **Billing period** : Monthly (every 1 month).
3. **Base price** : `14.99` **USD**, exactement comme le prix mensuel actuel de Creator Plus. Si l'ancien prix a des prix par pays, mettre les mêmes.
4. **Trial period** : coché, **7 days**. Ne pas cocher « Trial without payment method » s'il existe : la carte doit être demandée au début, comme pour l'essai Pro.
5. **Tax** : comme le prix mensuel actuel.
6. Enregistrer, puis copier l'identifiant `pri_…` du nouveau prix et le donner au Chef.

C'est tout côté Paddle. Ne pas modifier le prix mensuel actuel de Creator Plus : il reste celui des personnes qui paient tout de suite (sans essai) et des abonnés en cours.

## Ce que le Chef fait à la mise en ligne
- Dans `wrangler.toml`, ajouter sous les prix d'essai Pro : `PADDLE_PRICE_CREATOR_MONTH_TRIAL = "pri_…"   # Stalak Creator Plus 14.99 USD / month, 7-day trial`. Ce n'est pas un secret.
- **Tant que cette ligne n'est pas là, rien ne change** : l'essai Creator Plus n'est pas proposé, et `config.trial.plans` reste `['pro']`.

## Ce qui est fait
- **Mêmes règles que l'essai Pro** :
  - la carte est demandée par Paddle ;
  - **un seul essai par personne, Pro ou Creator Plus** : un 2e essai, de l'une ou l'autre formule, est arrêté tout de suite par le serveur et rien n'est prélevé ;
  - annulation en ligne (le lien des e-mails, le compte, `POST /api/trial/cancel`).
- Creator Plus mensuel seulement (pas d'essai sur l'annuel, comme demandé).
- Pendant l'essai, le compte a tout Creator Plus (packs, sauvegarde en ligne, parler à un humain).
- **E-mails à ses mots** : bienvenue (« Ton essai Stalak Creator Plus a commencé », avec la liste de Creator Plus), e-mail du 3e jour, « Pourquoi tu arrêtes ? », rappel. Plus la page d'annulation (« Annuler ton essai Stalak Creator Plus »). Les e-mails de l'essai Pro ne changent pas.
- Le tableau de bord voit ces essais comme les autres. Les 3 nouveaux e-mails ont leur aperçu dans l'ancien tableau (`/admin/v1/`, carte des e-mails d'essai).
- **Conditions mises à jour** (EN et FR, datées du 4/12) :
  - « Stalak Creator Plus n'a pas d'essai gratuit » retiré ;
  - essai de 7 jours de Creator Plus mensuel ajouté ;
  - un essai par personne, l'un ou l'autre ;
  - prix du 1er prélèvement : 14,99 $.

  Titres des sections « essai » de la page Remboursements et de la page Confidentialité mis à jour. **Ces textes partent avec la branche** : ils ne seront justes qu'une fois le prix collé. À mettre en ligne le même jour.

## Pour App (noms exacts)
- `config.trial.plans` → `['pro', 'creator']` quand le prix est là.
- `config.paddle.prices.creatorTrial.month` → l'identifiant du prix d'essai.
- `entitlements.trialEligible` : inchangé (le droit à un essai, toutes formules).
- `entitlements.trialPlans` : les formules avec essai, pour ce compte (`[]` s'il paie déjà).
- `StalakAccount.checkout('creator', 'month', { trial: true })` (ou `{ kind: 'trial' }`) ouvre l'essai Creator Plus.
- Le texte de l'accueil (`trial.line`, « Stalak Pro : essai de 7 jours ») et les pages Tarifs sont à App / Marketing. Je n'y ai pas touché.

## Tests
- Serveur : 165/165, dont un nouveau test qui vérifie :
  - sans le prix, rien ne change ;
  - avec le prix : `config` et `entitlements` ;
  - l'essai qui démarre donne Creator Plus ;
  - l'e-mail de bienvenue en français avec 14,99 ;
  - la page d'annulation ;
  - un essai Pro après l'essai Creator refusé et arrêté ;
  - les aperçus du 3e jour et du rappel.
- UI : `essai_pro_ui` 205/205 (l’essai Pro marche comme avant).
