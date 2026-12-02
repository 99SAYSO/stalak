Statut : PRÊT

# Compteurs de l'écran d'accueil (App & montage, 2/12 20 h)

Demande du propriétaire (2/12, 19 h 38 : « mets en place le B, ça fait plus de data »). Branche `app/compteurs-accueil`, partie de `main` (`a9dce3a`). **Peut partir seule. Rien ne change à l'écran. Pas de migration** (la table `step_visits` sert déjà).

## Pourquoi
770 visites en 8 jours, 97 éditeurs ouverts, et rien de compté entre les deux : on ne sait pas si les gens n'appuient pas sur « Choisir mon son » ou s'ils ne trouvent pas leur son.

## Ce qui est compté (une fois par visite, par appareil ; rien sur la personne, le son ou le fichier)
| Nom | Quand |
|---|---|
| `home_song` | appui sur « Choisir mon son » (accueil, « + », carré d'import sur ordinateur) |
| `home_demo` | appui sur « Voir un exemple » |
| `home_src_files` / `home_src_gallery` / `home_src_msg` / `home_src_voice` / `home_src_demo` | le choix dans « Où est ton son ? » (Fichiers, vidéo de la galerie, AirDrop / WhatsApp, note vocale, son d'exemple) |
| `home_pick_none` | le sélecteur de fichiers fermé sans rien prendre (quand le navigateur le dit) |

Seulement tant qu'aucun son à soi n'est chargé. Compteurs : `ev_home_*` (chaque appui) et `st:home_*:<ios|android|desktop>` (une fois par visite).

## Pour Comptes
J'ai ajouté ces 8 noms à `EVENTS` et une liste `HOME_STEPS` dans `functions/_lib/metrics.js` (même mécanique que les `step_*`, sans toucher à `STEPS` ni au tableau de bord). **À toi de voir si tu veux une carte « Accueil » dans le tableau de bord** : visites → `home_song` → `step_song`.

## Tests
Serveur 156/156 (1 test ajouté). `compteurs_accueil_ui` 5/5 (nouveau), `ou_est_ton_son_ui` 23/23, `activation_rapide_ui` 16/18, pareil sur main (2 vérifications « Reprendre » qui dépendent du fichier de son du test, pas de cette branche). `public/index.html` : 373 353 octets.
