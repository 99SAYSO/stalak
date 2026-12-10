# Compte rendu : fin de l'essai gratuit, partie App (`app/fin-essai`)

Statut : PRÊT (maquette validée par le propriétaire le 10/12/2026 à 1 h 40 ; à fusionner par le Chef avec ou après la branche de Comptes, aucune migration)

Demande : `docs/handoff/chef-fin-essai.md` (branche `chef/fin-essai`), partie App. Branche partie de `chef/fin-essai` (`99ce069`).

Maquette : https://app-fin-essai.stalak-site.pages.dev/?sansessai (et `/fr/?sansessai`)

Rien ne part sur stalak.app avant le « ok » du propriétaire sur la maquette.

## Constat

La branche de Comptes (interrupteur `TRIAL_OFFER`, `/api/config` → `trial: null`) n'existait pas encore le 10/12 à 1 h 20. L'app lit déjà l'essai uniquement dans la réponse du serveur (`trialDays`, `trialFor`, `trialOn`, `P.trialFor` pour les écrans du Sprint). Avec `trial: null`, presque tout s'adaptait déjà tout seul.

## Ce qui est fait

1. **Vérification de tous les écrans de vente** avec un serveur qui dit « pas d'essai » : nouveau test `tests/ui/fin_essai_ui.py`, 53/53. Il couvre téléphone et ordinateur, anglais et français, connecté ou non :
   - page des formules ouverte pour Pro et pour Creator Plus : aucun mot d'essai ; bouton « Prendre Pro » / « Get Pro » (« Choose Pro » sur ordinateur) ; plus de phrase « 0 $ aujourd'hui » ni de date de 1er prélèvement ;
   - code partenaire : seulement « −35 % le 1er mois », plus de choix « essai ou −35 % » ;
   - écran 8 « Export your snippet » : bouton « Get Pro » / « Prendre Pro », puis la phrase « 7,99 $ par mois. Annulable à tout moment en ligne. » ;
   - « Get Pro » ouvre le paiement Pro directement (sans essai), sans l'écran 13 « How your free week works » ; non connecté, la connexion d'abord ;
   - un essai commencé avant le 10/12 garde sa ligne « Essai Pro : encore … » dans le compte.
2. **Seule correction nécessaire** : sur ordinateur, sous les avis, la ligne « Stalak Pro : essai de 7 jours, carte demandée… » (`build_site.py`, `.trial-line`) restait affichée. Elle se cache maintenant dès que le serveur ne propose plus d'essai (`trialUi`). Le texte reste dans la page pour Google jusqu'à ce que Marketing / Juridique le retirent le jour de la mise en ligne.
3. **Aperçu pour le propriétaire avant l'interrupteur de Comptes** : sur une maquette seulement (`*.pages.dev`, jamais stalak.app), `?sansessai` fait comme si le serveur répondait `trial: null`.

## Ce qui ne change pas

L'offre à 1 € de l'écran de fin d'export, les codes partenaires (−35 % le 1er mois) et l'écran des essais en cours.

## Fichiers

- `src/app.js` : `trialUi` cache `.trial-line` sans essai ; `?sansessai` sur maquette.
- `tests/ui/fin_essai_ui.py` : nouveau test.

## Tests

- fin_essai 53/53.
- Avec l'essai encore proposé (la version en ligne), rien ne bouge : essai_pro 205/205, code_partenaire 14/14, formules 137/137, paywall_duo 93/93, vente 63/63, plans 39/39. Serveur 171/171.

## Pour le Chef

À fusionner avec la branche de Comptes ou après elle. Sans l'interrupteur côté serveur, l'app continue de proposer l'essai comme aujourd'hui.
