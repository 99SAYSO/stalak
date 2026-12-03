Statut : PRÊT

# Aperçu plus grand, plein écran et prises en vignettes (App & montage, 3/12)

Points 3 et 5 des retours du propriétaire sur iPhone (3/12), après son « parfait » sur la maquette `docs/audit/maquettes/import-montage-ios-2026-12-03/plein-ecran-et-prises.png`. Branche `app/apercu-prises`, partie de main (`d61da07e`), peut partir seule, sans migration. Elle reprend le travail de `app/plein-ecran` (à ne pas intégrer : remplacée par celle-ci), sans la partie serveur.

**Pas essayé sur un vrai iPhone** : tests dans Chromium, qui imite un iPhone 12 et un iPhone SE.

## 1. L'aperçu plus grand (étape Montage, téléphone)
La hauteur de l'aperçu suit l'écran : il est aussi grand que possible, tant que la timeline reste visible au-dessus de « Exporter ma vidéo ».

| Téléphone | Avant | Maintenant |
|---|---|---|
| iPhone 12 dans Safari | 101 × 179 | **170 × 302** (environ 2,8 fois la surface) |
| iPhone SE | 86 × 153 | 116 × 206 |

Les marges autour de l'aperçu sont resserrées.

**Différence avec la maquette** : la maquette montrait 196 × 348. À cette taille, la timeline passerait sous « Exporter ». J'ai donc gardé la plus grande taille qui la laisse visible.

**Avec un message en haut** (ex. « Exemple chargé… ») : le message prend la place et l'aperçu garde à peu près sa taille d'avant. Sur iPhone SE, la timeline passe alors en partie sous « Exporter », comme avant.

## 2. Le plein écran
**Ouvrir** : un bouton dans le coin en bas à droite de l'aperçu. Un appui met la vidéo sur tout l'écran et lance la lecture.

**Commandes** :
- ✕ en haut, dans une bande noire, pour ne pas cacher l'étiquette « PRISE n » ;
- pause / lecture au centre, ou en touchant la vidéo ;
- en bas, « Plan X · Prise Y » ;
- une barre à glisser : la lecture s'arrête sous le doigt et repart de là ;
- le temps dans le passage (« 0:04,6 / 0:12,2 »).

**Sortir** : ✕, Échap, changement d'étape ou début d'un export.

C'est la même image que l'aperçu : elle est déplacée, pas dessinée deux fois.

Code :
- `src/mobile3.js` : `fsBuild`, `fsOpen`, `fsClose`, `fsUi`, `pvPos` ;
- `src/app.js` : `StalakM.ed.pv()`, `seek()`.

## 3. Les prises en grandes vignettes
**Ouvrir** : un appui court sur un plan. Un glissement ne fait que déplacer la lecture, et un appui pendant la lecture saute à cet endroit, comme avant.

**La feuille** : « Plan 4 · 3,1 – 4,6 s », une phrase d'aide, puis une grande vignette par prise.
- Chaque vignette montre la prise au moment de la chanson où on a appuyé.
- La prise utilisée est entourée en bleu, avec ✓ et « utilisée ».
- Une prise qui ne couvre pas ce passage est grisée, avec « Pas à ce moment ».
- Au-delà de 3 prises, la rangée défile.

**Choisir** : un appui sur une vignette met cette prise sur le plan tout de suite, et l'aperçu change. Le plan est gardé, et les plans voisins s'adaptent, comme avec « Changer de prise ».

**« Plus de réglages »** replie le reste : changer de prise, ajouter un plan, garder, effet, exclure.

Code :
- `src/app.js` : `cutThumbs`, `pickTake`, `StalakM.ed.cut()`, `cutThumbs()`, `takePick()` ;
- `src/mobile3.js` : `tkBuild`, `tkUi`.

La règle des 2 prises minimum ne change pas.

## 4. Compteurs (pour Comptes)
L'app envoie `/api/event` avec `{ name, vid }`, chaque nom **une seule fois par page** :
- `edit_fullscreen` : plein écran ouvert ;
- `cut_take_pick` : une prise mise sur un plan depuis les vignettes.

**Côté serveur, rien dans cette branche** : c'est Comptes qui ajoute ces deux noms exacts. Je propose de les compter comme les `home_*` : une fois par visite et par appareil (`step_visits`), plus chaque envoi.

Tant que ces noms ne sont pas en ligne, le serveur refuse ces deux événements (400). C'est sans effet pour l'utilisateur.

## Tests
- `apercu_prises_ui` 17/17 (nouveau, remplace `plein_ecran_ui`).
- Tests voisins : `import_timeline_ui` 6/6, `fluidite_ui` 30/30, `compteurs_accueil_ui` 5/5, `ou_est_ton_son_ui` 23/23.
- `refonte_mobile3_ui` : 92/93, avec le même échec que sur main (la carte du son sur iPhone SE en anglais).
- `public/index.html` : sous 400 000 octets.

**Avec `app/paysage-telephone`** : le plein écran est la seule chose qu'on peut regarder à l'horizontale (règle `html.m3fs .rot-ask` de cette branche-là). Les deux branches peuvent partir dans n'importe quel ordre.
