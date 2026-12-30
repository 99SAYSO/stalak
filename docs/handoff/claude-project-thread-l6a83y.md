# Retirer l'offre à 1 $ (30/12/2026)

Statut : **EN LIGNE le 30/12 vers minuit**, son oui sur la carte à 23 h 57 (« Mettre en ligne maintenant »). Branche `claude/project-thread-l6a83y`, partie de `main` `2868f453` (`v12`). `v13` (« v2.4 »). Pas de migration.
Maquette : https://claude-project-thread-l6a83y.stalak-site.pages.dev/fr/

Décision : 30/12, 23 h 23, « on abandonne l'offre à 1$ je pense je prefere sans parce que je me dis je perds des sous là avec le traffic que j'ai ».

## Ce qui change
1. Interrupteur `OFFER1_OFFER = "0"` (`wrangler.toml`, `trial.js`, `router.js`) : l'offre n'est plus proposée à personne. Revenir en arrière : `"1"` (les textes des pages, eux, reviennent par git).
2. V2 : avant l'export et sur l'écran de fin, « Passer Pro » / « Avoir la version Pro », avec dessous « 7,99 $ par mois » et « Ou 49,99 $ par an. Annulable à tout moment. » Le bouton ouvre la page des formules (avant : le paiement à 1 $ directement). Prix lus dans `/api/config`.
3. Ancienne version (`/v1/`) : elle retombe sur l'affichage déjà prévu sans offre.
4. Tarifs, conditions, remboursement, confidentialité, taux de drop, `llms.txt` et les guides, en français et en anglais.

## Ce qui ne change pas
- Les semaines à 1 $ en cours : Pro jusqu'au bout, e-mails, prélèvement normal, passage à Creator Plus. `PADDLE_PRICE_PRO_OFFER1` reste rempli pour ça.
- Quelqu'un qui paie 1 $ depuis une page ouverte avant la mise en ligne garde sa semaine. Rien n'a été touché dans Paddle.

## Essayé
Serveur 186/186 (un essai ajouté). V2 avec les réglages réels de `wrangler.toml` : 320 px, iPhone 13 simulé, 1280 px, français et anglais, sans erreur. Ancienne version : fin d'essai 53/53, offre partout 45/45, formules 137/137. `achat_ui.py` s'arrête au même endroit que sur `main` sans ce travail (6 vérifications passent, puis un bouton de l'essai n'est plus à l'écran). Jamais essayé sur un vrai iPhone, ni un vrai paiement.

## Pour publier, après son oui
1. Si `main` a bougé : fusionner, refabriquer (`python3 build_site.py --domain stalak.app --email contact@stalak.app`, puis `python3 build.py`). La branche des effets (`f0o8r9`) touche aussi `src/v2/app.js` et prendra sans doute `v13` : la deuxième publiée passe à `v14`.
2. Date de `releases.js` : 2026-12-30 (jour UTC).

## Mesurer
Comparer par la colonne `av` (`v13` contre `v11` et `v12`), sur l'argent encaissé par visite et pas sur le nombre de paiements. Repère : ventes web du 16 au 30/12, 3 abonnements au prix normal contre 20 semaines à environ 1 $.
