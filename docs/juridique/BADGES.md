# Badges à collectionner (drops) : partie Juridique (02/12/2026)

> Infos pour décider, pas un avis juridique. Demande : `docs/handoff/chef-badges-drops.md`.

## Mon avis sur la page « Drop rates » : oui, publique
Faite sur cette branche : `/drop-rates` et `/fr/taux-de-drop`. **Le tableau est calculé au build depuis
`docs/marque/filigranes/badges.json`** : si on change une chance dans le fichier, la page change toute seule, jamais
de chiffre qui diverge. Pourquoi la publier :
- c'est un tirage au hasard, avec une invitation à passer Pro juste après : afficher les vraies chances protège contre
  le reproche de « pratique trompeuse » (FTC aux États-Unis, DGCCRF en France) ;
- Apple et Google l'exigent pour les tirages dans les applis, la Chine aussi : c'est devenu la norme du secteur ;
- le public de Stalak peut compter des mineurs (pas d'âge minimum) : la transparence est la meilleure défense ;
- ça sert aussi le marketing (vidéo « drop rate »).
Elle est dans le plan du site, en anglais et en français. **À faire par App** : un lien « Drop rates » sur l'écran du drop
et dans la collection.

Petit écart de calcul : chaque rare fait **4,2 %** (1 sur 24), pas 4,1 % ; l'épique 2,7 %. La page affiche les bons chiffres.

## Pourquoi ce n'est pas un jeu d'argent (information)
En France, un jeu d'argent réunit 4 choses : offert au public, hasard, **sacrifice financier** et **espérance d'un gain**.
Aux États-Unis, une loterie : hasard, **contrepartie payée** et **prix ayant une valeur**. Ici, on ne paie jamais un drop,
les chances sont les mêmes en gratuit et en Pro, et les badges n'ont aucune valeur en argent et ne s'échangent pas.
**Les lignes rouges, à ne jamais franchir** (sinon il faut revoir la question avec un avocat) :
1. vendre un drop, une relance, une « chance en plus » ou un badge ;
2. donner de meilleures chances ou plus de drops aux abonnés payants ;
3. rendre les badges échangeables, vendables ou transférables entre comptes ;
4. une monnaie virtuelle qui s'achète et sert à tirer.

## Le badge gardé 24 h rend-il le tirage payant ? Non, à 3 conditions
Le tirage a lieu **avant** tout paiement, **gratuitement**, avec les **mêmes chances** pour tous ; quand la personne paie,
le résultat est **déjà connu** : elle ne paie pas pour tenter sa chance, elle paie un abonnement, **au même prix qu'un
badge soit tombé ou non**, qui garde de toute façon tous les badges. Il n'y a donc ni « sacrifice financier pour une
espérance de gain » (France), ni « contrepartie payée pour une chance » (États-Unis). Les 3 conditions :
1. le prix de Pro ne change jamais selon le badge tombé (pas de « 2,99 $ pour garder la couronne ») ;
2. on ne vend jamais le fait de garder **un** badge à l'unité, ni un « relancer le tirage » ;
3. le compte à rebours est vrai et sobre (règles contre les pratiques trompeuses : FTC, DGCCRF, et en Europe les
   interfaces truquées).
Le vrai risque n'est pas le jeu d'argent mais la **pression commerciale** : d'où le compte à rebours sobre.

## Conditions et confidentialité (faites, FR/EN)
- Conditions, section 4 « Filigrane et badges » (`#badges`) : badge de départ au hasard en gratuit, drop gratuit à chaque
  export, mêmes chances partout, page Taux de drop, limite par jour, en gratuit posé sur la vidéo seulement, en Pro / Creator
  Plus dans la collection, badges exclusifs Creator Plus, gratuits et sans valeur en argent, jamais achetables, non
  échangeables, usage sur les vidéos faites avec Stalak, ce qui se passe à la fin de l'abonnement, ajout / arrêt / changement
  des chances (page mise à jour avant), pas de retrait de la collection sauf raison légale. Formule Pro : « sans filigrane,
  ou un badge au choix, et chaque badge tombé gardé ».
- Confidentialité, « Ton compte » (`#badges`) : tirage côté serveur à l'export d'un compte connecté, collection (badge +
  date) gardée avec le compte et effacée avec lui, compteur anonyme par rareté.

## Ce que je demande à App et Comptes (sinon les textes deviennent faux)
1. **Badge gardé 24 h (décision du propriétaire du 2/12)** : un badge tombé en gratuit, sur un compte connecté, est gardé
   si la personne prend Pro ou Creator Plus dans les 24 h ; sinon il est perdu. Les conditions, la page des taux et la
   confidentialité le disent. Pour que ce soit vrai :
   - **Comptes (précision du 2/12, 9 h 22, textes alignés)** : le badge est gardé au **premier vrai paiement** ; l'offre
     à 1 € compte comme un paiement ; pendant un essai gratuit commencé dans les 24 h, le badge attend la fin de l'essai et
     il est perdu si l'essai est annulé ; le badge en attente est effacé à 24 h, ou à la fin de l'essai s'il n'y a pas eu de
     paiement (la confidentialité le dit). Ça ne change rien à l'analyse : le tirage reste gratuit et déjà connu au moment
     de payer, et le prix ne dépend pas du badge.
   - **App** : « Passe Pro dans les 24 h pour le garder » ; un compte à rebours seulement s'il est **exact** (calé sur
     `pendingUntil` du serveur) et sans effet d'alarme (pas de rouge clignotant, pas de « dernière chance ») ; sans compte :
     « Crée un compte pour pouvoir le garder la prochaine fois » (un drop tiré sans compte ne peut pas être gardé, puisque le
     tirage n'a pas eu lieu sur le serveur).
2. **Le serveur tire avec les valeurs de `badges.json`** (pas de chiffres recopiés ailleurs) : la page promet que ce sont
   les vraies chances. Un test qui compare serait idéal.
3. **La limite par jour** : l'écrire dans `badges.json` (`"dropDailyLimit": N`) ; la page l'affiche toute seule.
4. **Fin d'abonnement** : la collection reste sur le compte mais ne s'utilise plus sur de nouvelles vidéos, et revient au
   réabonnement (c'est ce que disent les conditions, comme la sauvegarde en ligne). Si le propriétaire veut autre chose,
   me le dire.
5. **Badges exclusifs Creator Plus** : la page les exclut des drops (`"plan"`). S'ils deviennent des drops réservés à
   Creator Plus, les chances ne sont plus les mêmes partout : prévenir Juridique avant (page et conditions à changer).
6. **Pas de fausse urgence** : pas de compte à rebours, pas de « dernière chance », pas de rareté inventée ; les silhouettes
   avec leur rareté sont très bien.
7. **Le « Faux gun »** : jamais au hasard en gratuit (déjà décidé), et **pas dans les pubs payantes** TikTok / Meta (règles
   sur les armes, même en dessin).
8. Collabs d'artistes (plus tard) : il faudra un accord écrit avec l'artiste (droits sur le dessin et son nom). Me prévenir.

## Publication
Les conditions décrivent une fonction pas encore en ligne : **fusionner cette branche en même temps que
`app/filigranes-formules`** et le code de Comptes, pas avant.
