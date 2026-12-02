Statut : EN COURS (maquette des badges à faire choisir par le propriétaire)

# Branche `app/filigranes-formules` : filigranes au choix selon la formule

Demande : idée du propriétaire du 29/11 (`docs/IDEES.md`), « filigranes différents par formule, au choix pour les abonnés : un badge stylé qu'on a envie de garder » ; liste du Chef, semaine du 30/11.

Partie de main `a1e77e3` (2/12). Rien n'est encore changé dans l'app.

## La proposition (maquette `docs/audit/maquettes/filigranes-2026-12-02/badges-fr.png`)
- **Gratuit** : inchangé. Le filigrane mascotte « stalak.app » qui change de coin toutes les 5 s (décision du 30/10 et maquette du 6/11).
- **Pro et Creator Plus** : toujours **sans filigrane par défaut** (l'offre le promet). Ils peuvent **ajouter un badge**, fixe, toujours au même endroit (en haut à gauche, dans la zone visible de TikTok et Instagram) :
  - Pro : « Logo glace » (le logo rond + « made with Stalak ») et « Ta signature » (le pseudo TikTok de l'artiste en Lilita One, « via Stalak » en petit dessous) ;
  - Creator Plus : en plus, « Signature or » et « Néon glace ».
- L'idée : un badge à son nom que l'artiste a envie de garder. Chaque vidéo repostée montre d'où elle vient et qu'elle a été faite avec Stalak.

## Questions au propriétaire (avant de coder)
1. Quels badges garder (et lesquels enlever) ?
2. Le pseudo : celui du compte TikTok relié, ou un nom qu'il tape lui-même ?
3. Où le choisir : dans la feuille « Format » de l'étape Montage (proposition), ou dans « Compte » une fois pour toutes ?

## Goûts appliqués (« Mes goûts », skill `stalak-da`)
- Couleurs et polices de Stalak (bleu, encre, glace, Lilita One, DM Sans) ;
- fond dégradé A avec flocons pour l'écran ;
- le logo rond validé le 9/11 ;
- rien d'imposé aux abonnés (Pro = sans filigrane).

## Suite
Après son choix : un aperçu sur une vraie vidéo exportée (planche contact), puis le code (`wmDraw`, réglage gardé dans le compte), avec les tests, sur cette branche.
