Statut : EN COURS (maquette à valider par le propriétaire)

# Branche `app/exports-par-visite` : les exports par visite (demande `docs/handoff/chef-exports-par-visite.md`)

Partie de main `af041dc` (2/12). Maquette : https://app-exports-par-visite.stalak-site.pages.dev (`/fr/` en français).

Deux corrections :
- **A. Les exports « temps réel » qui plantaient.** Changement invisible : seul le chemin de fabrication change.
- **B. « Exporter ma vidéo » sur téléphone lance vraiment l'export.** Changement visible, à valider sur la maquette.

## Ce que disent les chiffres (base D1, lecture seule, du 20/11 au 2/12)

### 1. Le chemin « temps réel » (`ev_xf_path_rt`)
- **Qui passe par là ?** Ce n'est pas un nouveau chemin. Ce sont les navigateurs **sans `AudioEncoder`** : les iPhone **avant iOS 26** et Safari avant la version 26 sur Mac (Safari n'a l'encodeur de son que depuis la version 26, sortie en septembre 2025). Ils ont l'encodeur d'images, mais pas celui du son. Ils passaient donc par `renderRealtime` : les prises sont jouées et l'écran est filmé.
- **Pourquoi ça rate ?** Toutes les prises sont rechargées en pleine qualité en même temps, et la vidéo s'enregistre au fur et à mesure. Rien ne passe par les réglages plus sûrs, même après un plantage (`lightNext` ne s'y applique pas). La personne relance, ça replante, et ainsi de suite.
- **Le 1/12** : 10 échecs, dont **8 plantages (`crash`) tous en `rt`, tous sur un passage de plus d'une minute** (6 iPhone, 2 ordinateurs, sans doute des Mac sous Safari 18). Le code n'a pas changé depuis le 18/11. Ce sont les visiteurs qui ont changé : plus d'iPhone américains, et des passages plus longs.
- Remarque : `ev_xf_kind_one` ne veut pas dire « une seule prise » mais « une vidéo, pas un pack ». Ce compteur suit donc simplement le nombre d'échecs.

### 2. Les plantages iPhone
- On ne garde ni la version d'iOS ni le nombre de prises. Les seules indications sont les cases du détail.
- 1/12 : 6 plantages iPhone, tous par le chemin temps réel, sur des passages de plus d'une minute. Le temps indiqué (`t10`) n'apporte rien : en temps réel, le moment est noté au départ.
- Les autres jours : 1 ou 2 plantages iPhone par jour, par le chemin normal (`wc`), pendant la fabrication des images. C'est le niveau d'avant le 23/11 : rien de nouveau de ce côté.

### 3. Où les gens s'arrêtent (`step_visits`, par visite, du 29/11 au 2/12, iPhone)
| Parcours de la visite | Visites |
|---|---|
| Son (et passage) seulement, aucune prise | 17 |
| 1re prise seulement | 5 |
| Montage vu, **export jamais lancé** | **22** (15 avec 3 prises ou plus, 7 avec 1 ou 2 prises) |
| Export lancé mais **raté** | **13** |
| Export réussi | 24 (dont 9 avec moins de 3 prises) |

- **Entre la 1re et la 3e prise**, ce n'est pas vraiment une perte : beaucoup arrivent au montage avec 1 ou 2 prises, et 9 exportent ainsi. La vraie perte du début, c'est **avant la 1re prise** (17 visites, surtout aux États-Unis) : piste pour une prochaine fois (caméra, « Où est ton son ? »).
- **Entre le montage et l'export : 22 visites.** C'est la plus grosse perte, et sa cause est ci-dessous (B).
- **Les exports ratés : 13 visites sur 37.** C'est la correction A.

## A. Les exports sans encodeur de son (fait, invisible)
**Avant** : pas d'`AudioEncoder`, donc export en temps réel.

**Maintenant** :
- les images passent par le **chemin habituel** (WebCodecs, découpage par prise, réglages plus sûrs après un plantage) ;
- **seul le son** est enregistré une fois, en temps réel, par l'enregistreur du navigateur (`audio/mp4`, AAC sur iPhone). C'est léger : aucune vidéo ne joue. Il est fabriqué pendant que les images se font ;
- ses morceaux sont recopiés tels quels dans le MP4.

**Le calage** : un court son repère (balayage de 300 à 3 000 Hz, 60 ms) est joué avant le passage, puis retrouvé dans l'enregistrement. Les morceaux sont comptés d'après le son qu'ils contiennent (AAC : 1 024 échantillons ; Opus : premier octet), pas d'après les heures notées par l'enregistreur, qui varient. Écart mesuré : **7 ms, le même que le chemin normal**.

Le reste :
- **Packs** : marchent aussi (avant, ils étaient refusés sans encodeur de son), et le son n'est enregistré qu'une fois par export.
- **Si l'enregistrement du son est impossible** sur un appareil (fichier illisible, repère introuvable) : nouvel essai automatique par l'ancien chemin temps réel, la personne a quand même sa vidéo.
- **Le détail des échecs** compte ce nouveau chemin à part : `path` = `wr`.

Fichiers :
- `src/app.js` : `pickAudioConfig`, `recAudioMime`, `recMark`, `recFindMark`, `recordAudio*`, `opusLen`, `recWait`, `encodeAudio`, `renderMp4` (mode `late`), `muxEdit` (nombre de canaux), `exportOne` (`path` `wr`).
- **Comptes, à prévenir** : un mot ajouté à la liste fermée `EXPORT_X.path` dans `functions/_lib/metrics.js` (`'wr'`). Rien d'autre côté serveur, pas de migration.
- Tests :
  - nouveau test `tests/ui/son_enregistre_ui.py` (26/26) ;
  - `tests/ui/exports_rates_ui.py` accepte `wr`.

À savoir : Chromium (les tests) n'enregistre pas en AAC. Le test passe donc par Opus dans un MP4, un iPhone par AAC. C'est le même code ; seuls les réglages du codec diffèrent (lus dans le fichier). **À vérifier sur un vrai iPhone sous iOS 18** avant la mise en ligne, si quelqu'un en a un. Sinon, le relevé du lundi le dira (`ev_xf_path_rt` doit tomber à presque 0, `ev_xf_st_realtime` aussi).

## B. « Exporter ma vidéo » lance l'export sur téléphone (maquette à valider)
**Avant** (depuis l'éditeur en 4 étapes du 24/11) :
- le gros bouton bleu ne faisait que **descendre la page** jusqu'à la carte « Exporter » de l'ordinateur ;
- cette carte était sous la carte d'analyse (« Je regarde tes prises · 0 % ») et à moitié cachée par le bas de l'écran ;
- il fallait y trouver un 2e bouton, noir.

Le 24/11 (jour de cette mise en ligne) : 182 visites, 9 exports lancés.

**Maintenant** :
- un seul appui sur « Exporter ma vidéo » lance l'export : l'igloo s'affiche tout de suite ;
- c'est exactement le bouton de la carte (`#exportBtn`) : la question du mode Clip, les filtres Pro, le filigrane et l'offre à 1 € ne changent pas ;
- sous le bouton, pour une vidéo gratuite : « 9:16 · 0:12 3 prises **· avec filigrane** » (« with watermark » en anglais) ; rien de plus pour un abonné ;
- ordinateur : inchangé.

Captures : `docs/audit/maquettes/exports-par-visite-2026-12-02/`
- `avant-main-fr.png` : main aujourd'hui, avant et après l'appui ;
- `apres-fr.png` et `apres-en.png` : la branche ;
- `direct-*.png` : captures du test.

Fichier : `src/mobile3.js` (fichier du téléphone : le bouton, le mot sous le bouton). Test : nouveau `tests/ui/export_direct_ui.py` (14/14).

## Tests
- `son_enregistre_ui` 26/26 ;
- `export_direct_ui` 14/14 ;
- voisins : `exports_rates_ui` 80/80, `fin_export_ui` 98/98, `refonte_mobile3_ui` 93/93, `refonte_mobile4_ui` 81/81, `export_igloo_ui` 21/21, `fin_export_belle_ui` 49/49, `vente_ui` 63/63 ;
- serveur : 149/149.

## Ce qu'il reste au propriétaire
- Ouvrir la maquette sur son iPhone : faire un montage, puis toucher « Exporter ma vidéo ». L'export doit partir tout de suite. Dire « ok » ou ce qu'il faut changer.
- Pour la partie A, rien à faire.

## Skills utilisés
- `webapp-testing` (tests Playwright) ;
- `planche-contact` : non utilisé, aucune vidéo faite pour le propriétaire ;
- `stalak-da` : pas de nouveau visuel, la maquette reprend le bouton existant.
