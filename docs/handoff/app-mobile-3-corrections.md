# App — 3 corrections mobiles (audit ChatGPT, mission du Chef du 19/12)

Branche : `app/mobile-3-corrections` (partie de main 15c3b38)
Maquette : https://app-mobile-3-corrections.stalak-site.pages.dev
Statut : EN COURS — en attente de l'ok du propriétaire (rien en ligne sans « publie »)

## Ce qui change (téléphone)

1. **Après un paiement depuis un projet** : l'écran merci affiche « Ta vidéo. Sans filigrane. » et un seul bouton principal
   « Exporter sans filigrane » (EN « Export without watermark »), qui refait le rendu du projet en cours sans le logo
   (réutilise `#dvNoWm` après un export, sinon `exportOne`). Lien en dessous : « Retour à mon montage ».
   - Si la personne paie pendant la question avant l'export (écran 8), l'export part tout seul sans filigrane ;
     l'écran merci attend la fin de cet export et propose alors « Enregistrer ma vidéo ».
   - Sans projet ouvert : l'écran merci habituel, inchangé.
   - Compteurs : `paid_proj` (achat fait depuis un projet) et `paid_proj_clean` (suivi d'un export sans filigrane).
     Taux suivi = paid_proj_clean / paid_proj, objectif ≥ 95 %. Ajoutés à la liste du serveur (`functions/_lib/metrics.js`).
2. **Bulle « Looks fire. Export it! » retirée** : le bouton « Exporter ma vidéo » bat toujours, la barre d'outils reste libre.
   Croix du guide : zone de toucher 48 × 48 px. Les autres écrans gardent la mascotte et les bulles du guide (tests verts).
3. **Page Tarifs (EN et FR) sur téléphone** : Pro passe avant Creator Plus, prix inchangés. Ordinateur inchangé.

## Ce qu'il faut savoir

- Le point 3 remplace la décision du 22/11 (formule la plus chère en premier sur téléphone) : mission validée par le propriétaire.
- Le bouton « Prendre Pro » est à 709 px du haut à 390 × 844 (avant : 819 px) : il est entier dans le premier écran, mais
  pas au-dessus de 600 px comme demandé. Pour y arriver, il faudrait raccourcir les textes du haut de la page : question
  au propriétaire. Sur la carte Pro du téléphone, la pastille « 5 mois offerts » est cachée pour gagner de la place.
- La fenêtre des formules de l'app (écran 12) montre encore Creator Plus en premier, mais Pro est déjà présélectionné et
  son bouton est « Prendre Pro ». Pas touché : règle du 10/12 « aucun autre changement sur le paywall ». Question au propriétaire.
- La question « gratuit ou Pro » avant l'export n'est pas modifiée (on attend le 21/12).

## Tests

- `tests/ui/mobile_3_corrections_ui.py` : 17/17 (captures 390 × 844 et 390 × 664).
- Backend 174/174 ; exports_ab 29/29 ; parcours_guide 64/64 ; place_pages 27/27.
- sprint_conversion 431/431.
- refonte_mobile4 57/59 : les mêmes 2 échecs sur main (pas liés à cette branche).
- `guide_tous_ui.py` adapté (plus de bulle) ; il demande WebKit, absent ici.
