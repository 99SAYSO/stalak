Statut : EN LIGNE le 23/12 (accord du propriétaire, choix « A »)
Branche : claude/project-thread-vver9d
Maquette : https://claude-project-thread-vver9d.stalak-site.pages.dev

Résumé : « un montage qui voit » (point 1 du tour du 22/12 ; essayé par le propriétaire sur son iPhone le 23/12, « C'est bon »).
- **Décision du propriétaire (23/12) : la « Meilleure prise auto » ne s'active jamais toute seule, c'est toujours à la personne de l'activer.** Le montage qui voit EST ce que fait cet interrupteur une fois allumé. Éteint (par défaut) : montage inchangé, rien de regardé ni de téléchargé. Un projet enregistré sans ce réglage s'ouvre éteint (avant : allumé).
- Allumé, en Snippet, coupes « Auto », 2 prises ou plus : chaque prise est regardée 5 fois par seconde dans l'appareil (visage, bouche, netteté), sans couleur de peau. Même nombre de coupes que le tirage habituel, prises équilibrées, bouche cachée évitée quand c'est possible. Environ 8 Mo la première fois.
- Clip, « Sur les mots », « Par mesure » : l'interrupteur fait comme avant. Packs : pas de montage qui voit. Si le moteur ne marche pas : comme avant.
- Le bouton « Test » de la maquette du 22/12 est retiré : ce qu'on voit est ce qui sera publié.
- Corrigé au passage : la case reprend au chargement le réglage gardé (ligne tombée dans un commentaire) ; `site_src/_headers` contient maintenant la règle noindex de `/emoji/*`, que chaque build effaçait.

Chiffres (exemple « neva die », 60 graines, bouche cachée selon mes repères à l'œil) : Normal 27 → 19 %, Posé 27 → 21 %, Nerveux 27 → 22 %. Meilleur sur 53, 53 et 40 graines ; moins bien sur 4, 1 et 15.

Fichiers touchés : `src/app.js` (bloc `VOIT`, `generate`), `site_src/vendor/voit-1/` (MediaPipe 1.5.0, Apache 2.0), `site_src/_headers`, `public/`, `tools/essais/montage-qui-voit/`.
Migration SQL : aucune
Tests : serveur 174/174, refonte_mobile3_ui 95/95, prises_ui 24/24, apercu_prises_ui 17/17, qualite_export_ui 12/12. `retours_26_11_ui` 0/3, pareil sur main (le test ne trouve plus le bouton de l'exemple).
Texte de l'interrupteur : « (choisit les moments où on voit bien ton visage ; à toi de l’activer) » / « (picks the moments where your face is easy to see; up to you to turn it on) ».
Refait après la fusion avec main (c58c9b5) : mêmes tests, plus export_retrouve_ui 50/50.
