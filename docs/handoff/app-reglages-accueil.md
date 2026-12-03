Statut : PRÊT

# Réglages du compte, une page par sujet, et accueil d'un artiste qui revient (App & montage, 3/12)

Maquettes validées par le propriétaire telles quelles (3/12, 20 h) : `docs/audit/maquettes/compte-accueil-2026-12-03/reglages.png` et `accueil.png`. Branche `app/reglages-accueil`, partie de main (`2548ea07`). Pas de migration.

**Mise en ligne** :
- **Réglages** : peuvent partir tout de suite.
- **Nouvel accueil** : **après la relecture du test A/B le 9/12** (décision du Chef). Il est dans la même branche, à la demande du Chef. Le test A/B porte sur l'accueil des visiteurs non connectés (`#heroPitch`, `HOME_AB`) et n'est pas touché. Le nouvel accueil ne concerne que les comptes connectés qui ont déjà fait quelque chose. Si le Chef veut séparer les deux, je peux couper la branche en deux.

**Pas essayé sur un vrai iPhone** : tests dans Chromium, qui imite un iPhone 12.

## 1. Réglages : une page par sujet (téléphone)
**Le profil** est une liste de groupes : une icône par ligne, et la valeur à droite quand elle existe vraiment.

| Groupe | Lignes et valeurs |
|---|---|
| Compte | Profil (« Photo, pseudo ») ; Connexion et sécurité (comptes liés, sinon « E-mail ») ; TikTok (le compte relié, sinon « Pas relié ») |
| Stalak | Ma formule (nom de la formule, et sous le nom la phrase de l'abonnement : essai, renouvellement, comme avant sur la carte) ; Langue (English / Français) ; Aide |
| Plus | Mes montages (nombre en ligne) ; Revoir le tutoriel ; Infos légales et guides |
| (à part) | Se déconnecter ; Supprimer mon compte, en rouge |

**L'ancienne page « Ton compte » a disparu sur téléphone** : plus de roue dentée, plus de ligne « Photo, pseudo, mot de passe ». Sur ordinateur, rien ne change.

**Chaque ligne ouvre sa propre page**, avec une flèche retour. La flèche, le bouton retour du compte et le geste retour de l'iPhone ramènent au profil, car chaque page est une étape de l'historique.

| Page | Contenu |
|---|---|
| Profil | Le bloc photo et pseudo de l'ancienne page, déplacé tel quel (mêmes boutons, mêmes appels à Comptes), plus « Affiché sur ton profil. Jamais sur tes vidéos. » |
| Connexion et sécurité | Le bloc e-mail, mot de passe et comptes liés, déplacé tel quel |
| TikTok | La carte TikTok, déplacée telle quelle |
| Ma formule | La formule et son prix (celui de Paddle, `StalakM.planPrice()`). Le bloc de l'abonnement de l'ancienne page (`#apSub` : renouvellement, essai et 1er prélèvement, annulation, « Gérer ou annuler »), déplacé tel quel et écrit en entier. Puis « Inclus » (la liste du serveur) et « Changer de formule ». La ligne « Paiement, factures, résiliation » n'apparaît que si le lien du compte manque |
| Langue | English / Français, avec la coche ; un choix ramène au profil, et l'adresse suit (`/` ou `/fr/`) |
| Supprimer mon compte | L'avertissement ; le bouton rouge passe par la question « sûr ? » de l'app, puis Comptes, comme avant ; « Garder mon compte » revient au profil |

**Comptes** : rien ne change, ce sont les mêmes appels qu'avant. Les blocs sont déplacés pendant que la page est ouverte, puis remis à leur place.

**Code** :
- `src/mobile2.js` : `pfBuild`, `spOpen`, `spClose`, `planPage`, `langPage`, `delPage`, `pfRender`, et les textes `sg.*` ;
- `src/app.js` : `StalakM.planPrice`.

Pas d'interrupteurs : aucun réglage actuel ne se règle par oui ou non.

## 2. Accueil d'un artiste qui revient (téléphone)
**Pour qui** : un compte connecté qui a déjà fait quelque chose (`hb2Back`) :
- une vidéo faite sur ce téléphone ;
- un montage gardé ici ou en ligne ;
- un badge gagné ou en attente ;
- au moins une vidéo cette semaine.

Un nouveau compte (rien fait) garde l'accueil d'avant.

**De haut en bas**, sous « Salut … / Prêt pour la vidéo du jour ? » :
- **La carte « Nouveau montage »** reste en haut. C'est celle d'aujourd'hui, avec la mascotte ; seule sa phrase change.
- **« Voir un exemple » disparaît.**
- **« Reprends où tu t'es arrêté »** :
  - le montage gardé sur ce téléphone, avec une image de chaque prise (5 au plus, lues dans la copie du téléphone), et « Continuer » qui le rouvre ;
  - sinon, le dernier montage en ligne (Creator Plus), avec sa couverture, et « Tout › » vers « Mes montages ».
- **« Cette semaine »** :
  - les vidéos faites, chiffre fourni par Comptes ;
  - les auditeurs Spotify et leur évolution sur 4 semaines, avec les mêmes chiffres que « Stats » (`GET /api/stats`, seulement si Spotify est relevé) ;
  - si aucun lien Spotify n'est enregistré : « Ajoute ton Spotify », qui ouvre l'étape des liens ;
  - une case sans vrai chiffre n'est pas affichée, et la carte disparaît si les deux cases sont vides.
- **« Tes badges »** :
  - la collection (« N sur 12 », images des badges) ;
  - celui qui attend 24 h, avec les heures qui restent ;
  - « Le garder », qui ouvre les formules.
- **« L'idée vidéo du jour »** :
  - une idée par jour, tirée de `HOME_IDEAS` dans `src/app.js`, et « Essayer cette idée » lance un nouveau montage ;
  - **la liste est vide pour l'instant, donc la carte est cachée** ;
  - Marketing écrit la liste, le propriétaire la relit, et je la colle (une ligne par idée, en français et en anglais).

## Pour Comptes : le nombre de vidéos de la semaine
L'app lit `stats.videosWeek` dans la réponse de `/api/me` : un nombre, les vidéos exportées par le compte cette semaine.

- Le nom exact est à confirmer : c'est une seule ligne à changer (`HOME_WEEK_FIELD` dans `src/app.js`).
- Tant que le champ est absent, la case n'est pas affichée.

**Code** :
- `src/app.js` : `hb2Ui`, `hb2Back`, `hb2Frames`, `hb2Spotify`, `HOME_IDEAS`, `HOME_WEEK_FIELD`, et les textes `hb2.*` ;
- `src/markup.html` : `#hb2` ;
- `src/mobile.css`.

## Tests
- `reglages_accueil_ui` : 17/17 (nouveau).
- Mis à jour pour les nouvelles pages :
  - `refonte_mobile2_ui` 65/65 ;
  - `compte_aide_ui` 8/8 (la ligne Aide est plus bas) ;
  - `tiktok_ui` 224/224 (TikTok a sa page) ;
  - `essai_pro_ui` 205/205 (le détail de l'essai est sur la page « Ma formule ») ;
  - `refonte_mobile_ui` 102/102 (un Creator Plus qui a des montages voit le nouvel accueil).
- Autres : `projet_local_ui` 76/76, `badges_ui` 27/27.
- `gallery_ui` bloque au même endroit sur main : ce n'est pas lié à cette branche.
- Voisins : `connexion_vivante_ui` 39/39, `refonte_mobile4_ui` 81/81, `achat_ui` 26/26, `code_partenaire_ui` 14/14, `accueil_ab_ui` 23/23, `compteurs_accueil_ui` 5/5, `ou_est_ton_son_ui` 23/23, `formules_ui` 137/137, `paysage_telephone_ui` 14/14, `badges_drops_ui` 32/32.
- `refonte_mobile3_ui` : 92/93, avec le même échec que sur main.
- Serveur : 164/164.
