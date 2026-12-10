Statut : PRÊT
Branche : legal/fin-essai
Maquette : https://legal-fin-essai.stalak-site.pages.dev

# Fin de l'essai gratuit : pages légales, tarifs et llms.txt (Juridique, 10/12/2026)

Suite de `docs/handoff/chef-fin-essai.md` (branche `chef/fin-essai`). **À mettre en ligne le même jour que Comptes
(`TRIAL_OFFER = "0"`) et App (écrans sans essai), jamais avant** : tant que l'essai est proposé dans l'app, les conditions
doivent le décrire.

## Ce qui change (EN et FR)
- **Conditions** (`terms` / `conditions`) : plus d'essai dans l'encadré du haut, dans l'inscription ni à côté des prix de
  Pro et Creator Plus. § 5 renommé « Automatic renewal, reminders, price and trials already started » /
  « Renouvellement, arrêt, prix et essais déjà commencés ». Le paragraphe `#trial` / `#essai` devient « Essai gratuit
  (plus proposé) » : Stalak ne propose plus d'essai aux nouveaux abonnés, **un essai déjà commencé est respecté** aux
  conditions acceptées (prélèvement automatique à la fin des 7 jours sauf annulation, prix, annulation en ligne,
  une fois par personne, empreinte d'e-mail). Annulation (§ 6) et remboursement (§ 7) parlent d'« un essai déjà commencé ».
  Badges : la phrase « si tu commences un essai dans les 24 h » devient « pendant un essai déjà commencé ».
- **Confidentialité** : compte nécessaire « pour t'abonner » seulement ; `#trial` / `#essai` gardé (les données des
  essais existants et l'empreinte d'e-mail, toujours effacée 12 mois après suppression du compte) ; offre à 1 € :
  « comme pour tout paiement » ; badges et « Activité de ton compte » sans essai pour les nouveaux.
- **Remboursements** : section « Essai gratuit déjà commencé » (rien à rembourser si annulé, 14 jours après le 1er paiement).
- **Taux de drop** : même phrase que les conditions.
- **Tarifs** : bouton Pro « Get Pro » / « Prendre Pro » (au lieu de « Try 7 days free ») ; sous le bouton, la ligne
  devient le rappel du renouvellement automatique (« $7.99 a month, renews automatically until you cancel. Cancel online
  anytime, full refund within 14 days. »), utile pour la loi américaine sur les renouvellements ; FAQ `#trial` / `#essai`
  remplacée par « Is there a free trial? » / « Il y a un essai gratuit ? » (non, le Gratuit est sans limite de durée,
  payant dès le 1er jour, annulation en ligne, remboursement 14 jours).
- **llms.txt** : la ligne « 7-day free trial » remplacée par « No free trial… ».
- **Accueil** (`build_site.py`) : la petite ligne « Stalak Pro : essai de 7 jours… » sous « Stalak, c'est quoi ? »
  (ligne Juridique du 2/12) est retirée, EN et FR (la clé `trial.line` disparaît). La classe `.trial-line` reste dans
  `src/theme.css`, sans effet (à enlever par App si elle veut).
- Dates « Dernière mise à jour » passées au 10/12 : **à changer pour le jour réel de la mise en ligne** (Chef).

## Fichiers
`site_src/{terms,privacy,refunds,drop-rates,pricing}.html`, `site_src/fr/{conditions,confidentialite,remboursement,taux-de-drop,tarifs}.html`,
`site_src/llms.txt`, `build_site.py` (2 lignes), `public/` reconstruit, `docs/STATUS.md` (section Juridique).
Aucune migration.

## Pas touché (à d'autres)
- Les 2 articles FR et l'article Instagram EN cités par le Chef : leurs « essai » sont le verbe « essayer » ou les « trial
  reels » d'Instagram, rien sur l'essai de Stalak (vérifié). Rien à faire.
- Les écrans de l'app (paywall, code partenaire, écrans 8 et 12) : App. Les e-mails d'essai : Comptes (ils restent pour les essais en cours).
- Creator Plus n'a pas de ligne de renouvellement sous son bouton sur Tarifs (il n'en avait pas avant) : Paddle l'affiche au paiement.

## Contrôles
Build site + `build.py` OK ; serveur 171/171 ; 12 pages (tarifs, conditions, confidentialité, remboursements, taux de drop,
accueil, EN et FR) chargées à 390 et 1280 px : 200, pas de défilement horizontal, pas d'erreur. Plus aucune mention
de l'essai pour les nouveaux dans ces pages ni dans le code JS de l'app généré par le build du site.

Ce texte donne des infos, pas un avis juridique.
