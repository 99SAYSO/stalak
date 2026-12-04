Statut : PRÊT

# Paywall Pro « façon Duolingo » sur téléphone (App & montage, 4/12 6 h 30)

Décision du propriétaire (4/12, 5 h 30), démo vidéo validée le 4/12 à 6 h 09 avec une retouche : **le haut décoratif du paywall ne change pas** (salle, mascotte, faisceaux, titre). Branche `app/paywall-duo`, partie de main `bc891874`. Pas de migration. Pages : `index.html` 356,6 Ko, `fr/index.html` 358,7 Ko (inchangées, tout est dans `mobile4.js` et `app.js`).

## Ce qui change (téléphone seulement, `src/mobile4.js`)
1. Deux offres à l'année : Creator Plus en haut (« $8.33/mo », « 12 mo • $99.99 »), Pro en dessous, déjà choisi, étiquette « Most popular » (« $4.17/mo », « 12 mo • $49.99 »). Les prix viennent des réglages du serveur (`/api/config`).
2. Un seul gros bouton « Start my free week ».
3. Juste au-dessus du bouton, la ligne légale de l'offre choisie, avec le montant exact et le jour du prélèvement : « Card required. Then $49.99/year plus tax on Dec 11, unless you cancel before. Cancel anytime online. One trial per person. » Un compte qui a déjà eu un essai ne voit rien sur l'essai : « Get Pro » et « $49.99 a year. Cancel anytime online. »
4. « View all plans » ouvre une feuille par le bas avec les 4 offres (2 à l'année, 2 au mois : Creator Plus $14.99, Pro $7.99), sa ligne légale et son bouton.
5. Ouvert pour un pack : Creator Plus est choisi d'office. Ouvert pour le filigrane, un filtre ou depuis le menu : Pro. L'écran après une vidéo gratuite ne change pas.
6. Ni faux compte à rebours ni prix barré ; rien de coupé sur les côtés, les éléments ne se touchent pas (testé).
- Le code partenaire reste dans le paywall, sous « View all plans » (même boîte, même fonctionnement : −35 % sur le 1er mois de Pro au mois).
- L'ancien lien « See Creator Plus (packs, online saving) » et la pastille « or » disparaissent.
- Français : « Le plus choisi », « Ma semaine gratuite », « Voir toutes les formules », « Prendre Pro », « Prendre Creator Plus », ligne légale calquée sur celle déjà validée par Juridique (« Carte bancaire demandée. Ensuite 49,99 $/an TTC le 11 déc., … »). **À faire relire par Juridique / le propriétaire** (seul l'anglais était dans la démo).

## À transmettre à Comptes
- Quelle offre a l'essai : l'app lit `config.trial.offers`, une liste du type `['pro:year', 'pro:month', 'creator:year']`. **Tant que cette liste n'existe pas** : Pro a l'essai comme avant, Creator Plus au mois seulement si `trial.plans` contient `creator`, Creator Plus à l'année jamais → le bouton dit « Get Creator Plus ». Dès que Comptes ajoute `creator:year` à `trial.offers`, le bouton « Start my free week » vaut pour les deux offres, sans rien republier côté app.
- Au paiement, l'app envoie maintenant `trial: true` pour toute offre qui a l'essai (avant : Pro seulement). Le serveur reste juge du droit à l'essai.

## Tests
- Nouveau : `tests/ui/paywall_duo_ui.py <public>` : **93/93** (iPhone 12 et iPhone SE, anglais et français ; essai ouvert ou non sur Creator Plus ; compte qui a déjà eu un essai ; ordinateur : rien).
- Mis à jour : `refonte_mobile4_ui` 77/77, `code_partenaire_ui` 14/14.
- Relancés : `essai_pro_ui` 205/205, `parcours_guide_ui` 63/63.

## Maquette
`docs/audit/maquettes/paywall-duo-2026-12-04/` : la démo validée (`paywall-duo.mp4`) et une capture de l'app réelle (`app-reelle.png`).
