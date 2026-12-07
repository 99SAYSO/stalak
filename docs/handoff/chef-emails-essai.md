# Demande du Chef → Comptes : e-mails d'essai et raison de l'annulation

Statut : À FAIRE (Comptes) — 02/12/2026
Branche à créer : `compte/emails-essai` (à partir de `main`)
Compte rendu attendu : `docs/handoff/compte-emails-essai.md`

## Pourquoi
Beaucoup d'essais Pro sont annulés tout de suite, et on ne sait pas pourquoi. Base de production au 02/12 (lecture seule) :
- 7 essais commencés, 2 annulés, **les 2 dans les 24 premières heures** (dont 1 dans la première heure) ;
- 0 essai devenu payant pour l'instant, 0 rappel d'essai envoyé (`trial_reminded_at` toujours vide).

C'est peu de monde : le but n'est pas de tirer des conclusions, mais de **commencer à savoir pourquoi** et de **mieux accueillir** ceux qui essaient.

## Ce qu'on demande

### 1. E-mail de bienvenue dans l'essai (au début de l'essai)
- Envoyé une seule fois, quand l'essai commence pour de vrai (webhook Paddle, `env = 'production'` ; jamais en sandbox ni sur une maquette).
- Langue du compte (EN par défaut, FR si le compte est en français), modèle `mail-layout.js`, signé « 99sayso de Stalak », réponses vers contact@stalak.app.
- Contenu court, sur la promesse (« Make your snippet look like a music video ») :
  - ce que l'essai débloque (sans filigrane, mode Clip, effets et filtres Pro, paroles auto…, d'après `FEAT_PLAN`) ;
  - **3 choses à essayer tout de suite**, avec un bouton vers l'app ;
  - **en toute honnêteté** : la date de fin de l'essai, le prix qui sera prélevé ensuite (montant réel du pays si Paddle le donne, sinon sans montant), et comment l'arrêter en 2 gestes. Pas de promesse fausse, jamais « 24 h/24 ».

### 2. E-mail en cours d'essai (vers le 3e jour), seulement si utile
- Seulement si la personne **n'a fait aucun export sans filigrane** depuis le début de l'essai (compteurs par compte déjà en place, `user_day_counts`).
- Une seule idée : « Fais ta première vidéo sans filigrane » + bouton. Jamais à quelqu'un qui a déjà annulé.

### 3. Rappel avant le prélèvement : NE PAS l'allumer sans décision
- Le champ `trial_reminded_at` existe, mais le rappel par e-mail avait été retiré (relecture Juridique des phrases sur l'essai). **Ne rien envoyer** : prépare seulement le texte, et indique dans le compte rendu ce que disent aujourd'hui les conditions (EN et FR) sur ce rappel. Le propriétaire décidera, avec Juridique.

### 4. La raison de l'annulation
- Quand un essai ou un abonnement est annulé (bouton « Gérer mon abonnement » dans Stalak, ou webhook Paddle avec `cancel_at`), demander **une seule question, facultative** :
  - dans l'app, si l'annulation part de Stalak : une petite carte juste après (« Pourquoi tu arrêtes ? ») ;
  - sinon, un seul e-mail court avec la même question, avec des choix en un clic.
- Choix proposés (EN/FR) : trop cher · je voulais juste essayer / pas besoin maintenant · ça ne marche pas bien sur mon téléphone · il manque quelque chose · j'ai trouvé autre chose · autre (texte libre court, facultatif).
- Enregistrer la réponse **sans e-mail ni texte personnel dans les chiffres** : un compteur par raison et par jour, et à part le texte libre (supprimé au bout de 90 jours, à faire valider par Juridique).
- Carte au tableau de bord : « Pourquoi ils annulent » (7 / 30 j), avec le délai entre le début de l'essai et l'annulation (moins d'1 h, moins de 24 h, plus).

## Règles
- Les deux e-mails et la question restent **éteints** derrière un réglage dans `wrangler.toml` (par exemple `TRIAL_EMAILS = "0"`), tant que le propriétaire n'a pas dit « oui » sur la maquette.
- Montre au propriétaire **les textes EN et FR** et des captures des e-mails (téléphone et ordinateur) sur `/admin-demo/` de la maquette, avant de passer PRÊT.
- `appsec-review` obligatoire (lien en un clic pour la raison : signé, à usage unique, ne révèle pas d'e-mail).
- Dis clairement s'il faut une migration (numéro 0027, SQL dans le compte rendu). Le Chef l'appliquera seulement après le « oui » du propriétaire.
- Signale à Juridique ce qui doit être ajouté dans la confidentialité (nouvel e-mail, nouvelle donnée, durée).
- Signale à App s'il faut une carte dans l'app (la question après l'annulation) : soit tu la fais dans le bloc compte, soit App la fait.
