# Compte rendu Comptes → Chef : « Mes versements » (05/12/2026)

Statut : PRÊT
Branche : `compte/versements` (partie de main du 5/12, `e1fa2b6`).
**Migration 0032 à lancer avant la mise en ligne** (n'efface rien) : `migrations/0032_payouts.sql`.
Démo : https://compte-versements.stalak-site.pages.dev/admin-demo/#money (fausses données)
Captures : `docs/handoff/compte-versements-ordinateur.png`, `docs/handoff/compte-versements-telephone.png`
Skills utilisés : `appsec-review` (données de clients et rapport Paddle), `dataviz` (case lisible sur téléphone, totaux).

## Ce que Paddle permet (vérifié dans sa documentation le 5/12)
- **Chaque transaction et chaque remboursement** ont des `payout_totals` : les montants dans la monnaie du solde Paddle, après taxes et frais Paddle, convertis par Paddle à son propre taux. C'est exactement « ce qui revient vraiment ».
- **Pas de liste des versements dans l'API.** La seule source est le rapport « payout reconciliation » : on le demande, il est prêt après quelques minutes, puis on télécharge un CSV. Chaque ligne donne la référence du versement, sa date de création et sa période, **mais pas de date d'arrivée sur le compte ni de statut payé**.
- **Calendrier Paddle** : le 1er du mois, le solde devient un versement s'il dépasse le seuil (100 $ / 100 € / 100 £ au minimum, réglable) ; Paddle l'envoie au plus tard le 15 ; l'argent peut mettre jusqu'à 3 jours ouvrés à arriver. En dessous du seuil, le montant est reporté au mois suivant.

## Ce que montre la case (onglet Argent, en haut)
- **En haut** : « Versé depuis le début » (versements lus chez Paddle) et « Prochain versement » (montant et date). La date est soit « au plus tard le 15 » pour un versement déjà créé par Paddle, soit « vers le 15/01 — estimé, d'après le calendrier de versement Paddle ».
- **Mois par mois** :
  - ce que les clients ont payé (taxes comprises) et dont taxes ;
  - ce qui revient au propriétaire ;
  - le versement de Paddle. Statuts : **versé** (créé par Paddle et passé le 15 + 3 jours ouvrés), **en route**, **prévu** (estimé), **sans doute versé — à confirmer** (rapport pas encore lu), **reporté** (seuil non atteint), **mois en cours** (gagné jusqu'ici).
- **Alerte** quand le mois en cours est sous le seuil : « le versement du 1er janvier est reporté au mois suivant » si le solde y reste.
- **Que des totaux** : le rapport Paddle contient les e-mails des clients, mais seules 8 colonnes de montants et de dates sont lues, et rien d'autre n'est gardé.

## Dollars et euros : ce qui est le plus juste
- **Ce que les clients ont payé** : dans la monnaie de chaque paiement, dollars et euros affichés séparément, jamais additionnés.
- **Ce qui revient et les versements** : dans la monnaie du solde Paddle (aujourd'hui des dollars), **converti par Paddle à son propre taux**, celui des `payout_totals`. C'est ce qui part vraiment vers la banque. Pas de conversion maison, qui serait fausse de quelques centimes à quelques euros.
- La banque peut encore convertir à l'arrivée : c'est écrit dans la case.

## Comment ça se met à jour
- Les nouveaux paiements et remboursements gardent leurs `payout_totals` dès le webhook.
- À l'ouverture de la case, si la dernière relecture date de plus de 12 h, Stalak relit Paddle une fois :
  - il complète les `payout_totals` des anciens paiements ;
  - il demande le rapport des versements, puis le lit quand il est prêt.

  Un bouton « Relire Paddle » existe aussi (20 fois par heure au plus).
- **Seuil** : 100 $ par défaut. Si le propriétaire a mis plus haut dans Paddle, ajouter `PADDLE_PAYOUT_THRESHOLD = "200"` (par exemple) dans `wrangler.toml`. Ce n'est pas un secret.

## Ce que le propriétaire doit peut-être régler dans Paddle
- La clé API de Stalak doit avoir le droit de **lire les transactions et les remboursements (ajustements)** et de **lire et créer les rapports**. Si Paddle refuse, la case l'écrit clairement : les montants des versements restent alors estimés, et le reste marche. À régler dans Paddle : réglages développeur, la clé API, ses permissions.
- Je ne connais pas les droits actuels de la clé : à vérifier après la mise en ligne, en ouvrant la case.

## Sécurité (appsec-review, bornée à cette branche)
- **Routes** `GET /api/admin/payouts` et `POST /api/admin/payouts/sync` : réservées à l'admin, testées sans jeton (403). Relecture limitée à 20 par heure.
- **Paddle** : appelé seulement avec la clé déjà posée. Le CSV n'est téléchargé que depuis l'adresse https donnée par Paddle.
- **Rapport** : seules les colonnes de montants, de dates et la référence sont lues ; les références sont vérifiées.
- **Sortie** : aucune adresse e-mail dans la réponse ni dans la base (vérifié par le test).

## Tests
- Serveur : 170/170. Nouveau test qui vérifie :
  - les gains après taxes et frais gardés au webhook ;
  - la relecture qui complète un ancien paiement ;
  - le rapport (en préparation puis prêt) lu en un versement de 120 $ ;
  - un mois sous le seuil reporté ;
  - le mois en cours (53 $, seuil non atteint) ;
  - un remboursement retiré ;
  - aucune donnée de client ;
  - le refus de Paddle (403) affiché sans rien casser.
- UI : `dashboard_v2_ui` 110/110 (la case dans la démo et le vrai tableau, ordinateur et téléphone).
