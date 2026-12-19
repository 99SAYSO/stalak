# Mission App : 3 corrections mobiles (audit ChatGPT du 19/12)

Demandée par le propriétaire le 19/12 à 22 h 18 (« oui »). Chef de projet.
Branche à créer : `app/mobile-3-corrections`, partie de `main`. **Maquette seulement** : rien sur stalak.app sans le « publie » du propriétaire.

Source : audit fait par ChatGPT (6.3 Astra Élevé) le 19/12, sur stalak.app à 390 × 844 et 390 × 664, plus lecture du code. Conversation : https://chatgpt.com/c/6b268f72-7cc0-83ed-9d68-520a0050be42. Les numéros de ligne et noms de fonctions viennent de ChatGPT : **vérifie-les dans le code avant de t'y fier**.

On ne touche **pas** à la question « gratuit ou Pro » avant l'export : le propriétaire a décidé le 15/12 d'attendre le 21/12 avant tout changement visible de cet écran.

## 1. Après un paiement : ramener le client à SA vidéo, sans filigrane (priorité 1)

Constat de l'audit : après un achat, l'écran de remerciement mobile (`src/mobile4.js`, `thxOn()` / `thxOff()` / `sync()`, texte `thxGo: 'Make an edit'`) renvoie vers un nouveau montage. Le client qui vient de payer depuis un projet doit chercher comment récupérer sa vidéo propre. Dans `src/sprint.js`, la question avant export se ferme avec `askDone(null)` après l'activation de l'abonnement, et l'appelant dans `src/app.js` peut sortir sans lancer l'export. Le bouton `#dvNoWm` (qui rappelle `exportOne()`) existe déjà : réutilise-le.

À faire :
- Achat depuis un projet (question avant export, fin d'export avec filigrane, offre à 1 $, fenêtre après sauvegarde) : l'écran de remerciement propose en bouton principal **« Export without watermark »** (titre type « Your video. No watermark. »), qui relance le rendu sans filigrane du projet en cours ; bouton secondaire « Back to my edit ». Confettis courts, ne bloquent pas.
- Achat depuis la page Tarifs, sans projet ouvert : on garde l'écran actuel (« Make my first snippet » / « See my plan »).
- Si la question avant export était ouverte au moment du paiement : après l'activation, l'export part directement **sans filigrane**, sans que la personne reclique.
- Nouveau compteur invisible (nom au choix, dans `functions/_lib/metrics.js` si une liste blanche l'exige) : « achat depuis un projet suivi d'un export sans filigrane dans la même session ». But : ≥ 95 %.

## 2. Retirer la bulle de la mascotte qui cache les outils du montage

Constat : après 8 s sans toucher l'écran (`W.__stalakNudgeMs || 8000`), `nudgeShow()` dans `src/mobile3.js` affiche « Looks fire. Export it! » (`nudge`) par-dessus la barre Cuts / Filters / Lyrics / Remix / Format (mesuré : barre 665–734 px, bulle 687–734 px à 390 × 844 ; même chose à 664 px). On peut toucher un outil caché à travers la bulle ; la croix de fermeture du guide mesure ~16 × 21 px.

À faire :
- Supprimer cette bulle à cet endroit (le bouton Export jaune suffit). Si tu veux garder la mascotte, seulement à la place du texte au-dessus de la vidéo, sans jamais recouvrir une commande.
- Toute croix de fermeture d'un guide ou d'une bulle : zone tactile d'au moins 44 × 44 px.

## 3. Page Tarifs sur téléphone : Pro avant Creator Plus

Constat (stalak.app/pricing à 390 × 844) : le haut annonce « Pro from $4.17/mo » et la semaine à 1 $, l'interrupteur est sur « annuel », puis la **première carte est Creator Plus à 8,33 $/mois** avec un premier bouton à 99,99 $ par an. Note de l'audit : 3,5/10.

À faire (`site_src/pricing.html`, `site_src/fr/tarifs.html`, et le générateur s'il y en a un ; reconstruire avec `build_site.py`) :
- Sur téléphone, **Pro en premier**, Creator Plus ensuite. Le premier bouton d'achat visible est celui de Pro, au-dessus de 600 px de haut à 390 × 844.
- Même ordre dans la fenêtre des formules de l'appli sur téléphone, si elle met aussi Creator Plus en premier (à vérifier).
- Prix inchangés, textes juridiques inchangés.

## Contrôles avant « PRÊT »

- `node tests/backend/run.mjs` vert ; tests UI existants verts (dont `sprint_conversion_ui`, `place_pages_ui`).
- Captures à 390 × 844 et 390 × 664 : écran de remerciement après achat depuis un projet (mode test Paddle ou simulation), montage sans bulle, Tarifs EN et FR.
- Vérifier qu'aucun autre écran ne perd sa mascotte ou son guide par erreur.
- Compte rendu `docs/handoff/app-mobile-3-corrections.md` (Statut PRÊT seulement après validation de la maquette par le propriétaire), ligne datée dans `docs/STATUS.md`, ligne signée dans la fiche Obsidian, et un résumé de 5 lignes pour le Chef avec le lien de la maquette https://app-mobile-3-corrections.stalak-site.pages.dev.

## Hors mission (pour plus tard, déjà notés)

Statistiques à corriger (offre à 1 $ comptée comme « formules ouvertes », essais à 0 $ comptés comme 1er paiement, annulations comptées comme exports ratés) ; grille des prises qui passe sous « Film now / My gallery » à 664 px ; « Pick your best 15 seconds » sur un passage de 12 s ; accès à la démo depuis l'import ; comparatif Triller (MshUp a des paroles synchronisées, CUTZ a une appli iPhone).
