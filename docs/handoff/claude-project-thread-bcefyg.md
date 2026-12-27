Statut : MAQUETTE, pas encore validée par le propriétaire (ne pas fusionner avant son « ok »)
Branche : claude/project-thread-bcefyg
Maquette : https://claude-project-thread-bcefyg.stalak-site.pages.dev/triller

Résumé : la partie « site » de la méthode pour ramener les anciens de Triller (demande du propriétaire du 26/12 à 23 h 25). Méthode complète, chiffres et textes en anglais prêts à copier : https://claude.ai/artifact/Ug2DWxdJurgNrhmTfmbFnz. Résumé pour les autres conversations : `docs/marketing/ANCIENS_TRILLER.md`.

Le 27/12 à 1 h 09, le propriétaire a choisi la méthode : « Tout, sans vidéo de promo ». **Ce choix ne vaut pas « ok » pour cette maquette** : il la regarde avant. Le statut passera à PRÊT dans ce fichier après son « ok ».

Ce qui change :
- **Adresse courte `stalak.app/triller`** (`site_src/_redirects`) : elle mène à `/triller-alternative?ref=anciens`. Elle sert dans une bio, une légende ou une réponse. 302, pour pouvoir changer de page plus tard.
- **Son propre compteur.** Un lien vers la page Triller qui porte son étiquette (`?ref=…`) la donne maintenant aux boutons de la page, à la place de `seo-triller`. Le tableau de bord compte donc `ref:anciens` (« lien anciens ») des visites jusqu'à l'export. Même effet pour un lien partenaire qui mène à la page Triller : `/triller-alternative?ref=<partenaire>` est compté pour le partenaire (avant, son étiquette se perdait au clic). Sans étiquette dans l'adresse (Google, liens du site), rien ne change.
- **Deux questions de plus dans la FAQ de la page Triller (EN et FR, et données structurées)**, posées pour de vrai sous les posts de Triller : « How do I get Triller back? » et « New phone, no Triller: what can I use instead? ».
- **Éditeur du téléphone en anglais : « Remix » devient « Shuffle »** (`src/mobile3.js`), comme sur ordinateur et dans les guides du site, et c'est le mot des anciens de Triller. Le français garde « Remixer ».

Tests : `refonte_mobile3_ui` 95/95, `sprint_conversion_ui` 438/438, `pied_de_page_ui` 1076/1076, `liens_cmp_ui` 58/58, serveur 176/176. Page Triller EN et FR à 390 et 1280 px : aucun débordement, aucune erreur, étiquette bien passée aux boutons (et refusée si elle contient autre chose que des lettres, chiffres, tirets).

Contrôlé sur la maquette en ligne le 27/12 : `/triller` et `/triller/` mènent à la page Triller avec l'étiquette `anciens`, tous les boutons la portent, les 2 questions sont là en anglais et en français, et l'éditeur du téléphone dit « Shuffle ». Les boutons vers l'appli n'ont pas été touchés, pour ne pas fausser le compteur.

Fichiers touchés : `site_drafts/make_triller.py`, `site_src/_redirects`, `site_src/triller-alternative.html`, `site_src/fr/alternative-triller.html`, `src/mobile3.js`, `tests/ui/refonte_mobile3_ui.py`, `tests/ui/sprint_conversion_ui.py`, `public/`.
Documents seulement : `docs/marketing/ANCIENS_TRILLER.md`, `docs/marketing/questions-rap-07-triller.json` (copie du script « What happened to Triller? », qui attend son « ok » dans Studio Stalak).
Migration SQL : aucune
À la fusion : reconstruire `public/`.
