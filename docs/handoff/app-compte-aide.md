Statut : PRÊT

# Aide, pseudo du compte et code partenaire (App & montage, 3/12)

Retours du propriétaire sur iPhone (3/12, 18 h 50), points 1 et 2, et point 5 demandé par le Chef (code partenaire). Branche `app/compte-aide`, partie de main, avec main (`3e5c7838`, partenaires) fusionnée dedans. Peut partir seule, sans migration (la migration 0030 de Comptes est déjà lancée).

**Pas essayé sur un vrai iPhone** : tests dans Chromium, qui imite un iPhone 12.

## 1. Aide : la flèche retour
- **Cause** : sur téléphone, quand le compte est ouvert, tout ce qui est derrière lui est mis hors d'atteinte (`modalOn`), y compris le panneau d'Aide. La flèche de l'Aide ne recevait donc pas l'appui : il passait au bouton retour du compte, juste en dessous. L'adresse revenait en arrière et l'Aide restait affichée.
- **Correction** : l'Aide ouverte reste toujours touchable.
- **Retour comme l'iPhone** : sur téléphone, l'Aide est maintenant une étape de l'historique (`history.pushState`). La flèche, ✕, Échap et le geste retour de l'iPhone la ferment et ramènent à l'écran d'avant. Un retour de plus quitte le compte, comme avant.
- Code : `src/app.js` (`helpOpen`, `helpHist`).

## 2. Le pseudo en haut du compte
Le pseudo s'affiche en entier, contour compris (avant : coupé par `overflow: hidden` et des « … »).
- S'il est long, il passe sur deux lignes et rétrécit : 24 px au-delà de 12 caractères, 20 px au-delà de 20.
- Le badge de la formule passe dessous quand il n'y a pas la place à côté.
- Code : `src/mobile2.js`.

## 5. Le code partenaire sur l'écran de paiement
Comptes : `docs/handoff/compte-partenaires-discord.md`.

**Où** :
- sur téléphone, dans le paywall, sous le choix mensuel / annuel ;
- sur ordinateur, et sur la page complète des formules du téléphone, au-dessus des cartes.

C'est la même case partout (`#plCode`), avec le même état.

**Comment ça marche** :
- « J'ai un code partenaire » ouvre un champ. Un faux code donne « Ce code n'existe pas ». Un code pas encore prêt donne « pas encore actif ».
- Un bon code affiche « ✓ Code COA · COA Song Wars ». La personne choisit ensuite entre **−35 % sur ton 1er mois** (choisi d'office, mensuel seulement) et **7 jours gratuits** (Pro seulement, montré seulement si elle a droit à l'essai).
- Avec −35 % :
  - l'essai disparaît partout (`trialOn()` est faux) ;
  - sous le bouton : « −35 % sur ton 1er mois avec COA, puis 7,99 $ par mois » ;
  - les cartes affichent « −35 % le 1er mois ».
- Passer en annuel retire la réduction, puisqu'elle ne vaut que pour le mensuel. Re-choisir −35 % repasse en mensuel.
- **Venu par un lien `?ref=coa`** : le code est déjà mis et −35 % est choisi. La personne peut prendre l'essai à la place.

**Achat** :
- l'app appelle `StalakAccount.checkout(plan, 'month', { partner: code })` pour Pro ou Creator Plus ;
- la page n'envoie que le code : le prix et la réduction sont décidés par le serveur ;
- les refus du serveur sont affichés : « Tu as déjà utilisé un code partenaire » (`already_used`), « Les codes partenaires sont pour un premier abonnement » (`has_subscription`, `already_paid`), « pas encore actif » (`code_not_ready`).

**Code** :
- `src/app.js` : `plPart`, `plCodeOn`, `plCodeCheck`, `plCodeUse`, `plCodeLink`, `plCodeUi`, `plCodeRefused`, `StalakM.pw.code…`, et les textes `pl.code.*` en français et en anglais ;
- `src/markup.html` : `#plCode` ;
- `src/theme.css` ;
- `src/mobile4.js` : la case déplacée dans le paywall, `codeS` / `codeT`.

Rien ne change côté serveur.

**À vérifier en vrai avec un compte de test, une fois les réductions Paddle créées** : la fenêtre Paddle doit afficher 35 % de moins sur le 1er mois. C'est le point encore ouvert chez Comptes.

## Tests
Nouveaux :
- `compte_aide_ui` : 8/8 ;
- `code_partenaire_ui` : 14/14.

Voisins :
- `achat_ui` 26/26, `formules_ui` 137/137, `essai_pro_ui` 205/205, `refonte_mobile4_ui` (paywall) 81/81 ;
- `refonte_mobile2_ui` 65/65, `connexion_vivante_ui` 39/39 ;
- `accueil_ab_ui` 23/23, `compteurs_accueil_ui` 5/5 ;
- `paysage_telephone_ui` 14/14 ;
- serveur : 164/164 ;
- `public/index.html` : sous 400 000 octets.

## Maquettes à valider (points 3 et 4, rien de codé)
`docs/audit/maquettes/compte-accueil-2026-12-03/` : `reglages.png` (une page par sujet) et `accueil.png` (accueil d'un artiste qui a déjà un compte).
