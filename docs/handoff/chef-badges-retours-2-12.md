# Badges : retours du propriétaire (2/12, 9 h 10)

Les quatre branches (`app/filigranes-formules`, `compte/badges`, `marketing/badges`, `legal/badges`) partent en ligne **ensemble**, quand App est PRÊT.

## Décisions
1. **Fin d'abonnement** : les badges restent sur le compte mais ne servent plus ; ils reviennent au réabonnement. Rien à changer.
2. **Creator Plus** : enlever « (le premier lot arrive) ». On écrit seulement « Badges exclusifs + collabs d'artistes en premier ».
3. **Drop en gratuit** : le badge tombé est **gardé si la personne passe Pro dans les 24 h** qui suivent le drop.
4. **Maquettes validées** : Tarifs (Marketing), page des taux (Juridique), tableau de bord des drops (Comptes).

## Pour chaque agent
- **Comptes** (`compte/badges`) : pour un compte gratuit, garder le drop « en attente » 24 h (sans valeur, pas de doublon). Au premier paiement Pro ou Creator Plus dans ce délai, l'ajouter à `user_badges`. Passé 24 h, l'effacer. Renvoyer `pendingUntil` dans la réponse de `dropBadge`. Ajouter au tableau de bord « drops récupérés en passant Pro ». Migration à ajuster si besoin (toujours sans rien effacer).
- **App** (`app/filigranes-formules`) : garder « passe Pro pour le garder », avec « (24 h) » ou un petit compte à rebours ; lien vers la page des taux (`/fr/taux-de-drop`, `/drop-rates`) depuis l'écran du drop. Sans compte : demander de créer un compte pour pouvoir le garder.
- **Marketing** (`marketing/badges`) : enlever « (le premier lot arrive) » (EN/FR, Tarifs et écran des formules). La phrase « passe Pro pour le garder » devient juste : préciser « dans les 24 h » dans la question fréquente.
- **Juridique** (`legal/badges`) : conditions et page des taux : un badge tombé en gratuit est gardé si l'abonnement est pris dans les 24 h ; sinon il est perdu. Vérifier que ça ne rend pas le tirage payant (le drop reste gratuit et les chances sont les mêmes pour tous).
