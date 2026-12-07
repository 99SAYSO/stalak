# Demande du Chef à App : « Sprint conversion » (7/12/2026)

Statut : À FAIRE (App). Branche à créer : `app/sprint-conversion`, partie de `main`.

## Pourquoi

Deux audits du 6/12 sur 30 jours de vrais chiffres (`docs/audit/2026-12-06-audit-parcours-et-maquettes.pdf` et `docs/audit/2026-12-06-synthese-growth-ux.pdf`) :
- 59 paiements ouverts, 15 payés ; sur 34 abandons, 20 disent qu'il manquait des détails, 10 parlent du prix ;
- 1 export sur 5 échoue, surtout sur iPhone (344 réussis sur 432 lancés) ;
- 5 min 30 avant le premier aperçu ; l'écran à deux prises se contredit (le haut dit « tu peux continuer », le bas demande une prise de plus).

## La cible visuelle

**`docs/audit/2026-12-07-maquettes-parcours-v2-reference.png`** : les 11 écrans, validés comme cible par le propriétaire le 7/12.
C'est une image générée par ChatGPT : **la mascotte y est déformée, ne la recopie pas**. Utilise les vrais fichiers de la mascotte, les vrais fonds (dégradé A + flocons), les vraies polices (Lilita One, DM Sans). Reprends la mise en page, les textes, les couleurs et le niveau de relief.
Si tu as besoin d'une image (une pose de la mascotte, un décor, un sticker), tu peux la faire générer par ChatGPT d'après la planche officielle de la mascotte. Ce n'est pas obligatoire : seulement si tu en as besoin.
Les maquettes « plan » du Chef, avec une note sous chaque écran : https://claude.ai/artifact/Qmi6GG1rji9Kxh9xzkNuq6 (13 écrans ; les écrans 12 « Offres » et 13 « Avant le paiement » n'existent que là).

## Décisions du propriétaire (7/12) : à appliquer telles quelles

- **Tout doit être simple : personne ne doit avoir à réfléchir.** Un seul bouton principal par écran.
- **Accueil : un seul écran pour tout le monde.** Le test A/B `homeAB2` s'arrête : retire le tirage, tout le monde voit le nouvel accueil (garde les compteurs). **Les vidéos d'exemple de l'accueil restent celles du propriétaire** (99Sayso, `public/demo/example/`, `public/demo/edit.mp4`).
- **Pas de « Try a demo »** (ni sur l'accueil, ni à l'étape du son).
- **Onglet Stats retiré de la barre du bas** : on le cache, on ne supprime pas son code. Barre : Home, Edits, gros « + » bleu, Account.
- **Prises : plus de petits + et − sous une prise enregistrée.** Une seule petite croix dans le coin pour la retirer.
- **Caméra et Galerie : deux boutons séparés**, côte à côte : « Film now » et « My gallery ».
- **Pro garde « MOST POPULAR » et « Higher quality »** sur l'écran d'export (décision du propriétaire, à reprendre mot pour mot).
- **« Post on TikTok » reste réservé à Pro et Creator Plus**, avec une petite étiquette « PRO ». En gratuit, le bouton ouvre l'offre Pro.
- **Paroles** : rien ne change (simples = gratuit ; mot par mot, karaoké, automatiques = Pro). Pas de cadenas sur « Lyrics ».
- **Deux écrans d'offres** : l'écran « Export your snippet » (gratuit / Pro) à chaque export gratuit ; l'écran « Offres » complet seulement via « See all plans » ou un outil à cadenas.
- Rappel : le haut du paywall (décor « Salle », mascotte, titre) ne change pas (règle du 4/12).

## Les écrans, dans l'ordre du parcours (textes en anglais ; FR dans `I18N_FR` / markup)

1. **Accueil** : « Your song. Your takes. Your music video. » ; avant/après (Take 1, Take 2 → le snippet) ; mascotte qui montre le bouton avec la bulle « Tap here to make your first snippet! » ; bouton « Make my snippet → » ; « Free forever · No signup needed ».
2. **Son (STEP 1 OF 3, « Add your song »)** : « Upload my song », « Use audio from a video », « Can't find your song? » (AirDrop, WhatsApp, Voice Memos passent dedans).
3. **Passage (« Pick your best 15 seconds »)** : 15 s / 30 s / 60 s, 15 s choisi d'office ; **plus de ligne « Tempo detected »** ; gros bouton lecture « Listen to this part » ; « Change song » ; bouton « Use this part ».
4. **Prises (STEP 2 OF 3, « Add your takes »)** : 3 cases (2 nécessaires, la 3e « Optional ») ; « Film now » et « My gallery » ; bouton grisé tant qu'il n'y a pas 2 prises.
5. **Deux prises prêtes** : bandeau vert « 2 takes ready. You're good to go! » ; la 3e case « Optional » ; bouton « Make my snippet → ». **Distinguer « 2 prises importées » de « 2 prises prêtes »** : le bandeau vert n'apparaît que quand les deux sont synchronisées.
6. **Synchro (nouveau)** : « Syncing your takes to the beat », la vraie progression de chaque prise (« Take 1 · Ready », « Take 2 · 62% »), bulle « Nothing to do. Your preview opens by itself in a few seconds. » ; **l'aperçu s'ouvre tout seul** quand les deux prises sont prêtes.
7. **Aperçu** : la vidéo en grand, la frise de couleurs, les 5 outils visibles **sans défiler** ; on retire « Version 1 », « 39 shots » et « Zoom + » de la vue principale ; bouton « Export my video ».
8. **Export your snippet** : carte Free ($0, « Unlimited exports », « With Stalak watermark », vrai bouton « Export for free ») et carte Pro (« MOST POPULAR », $7.99/mo, « Unlimited exports », « No watermark », « Higher quality », « Start my free week → », « 7 days free then $7.99/month. Auto-renews until canceled. »). La ligne légale de Juridique sous le bouton reste.
9. **Export en cours** : l'igloo actuel ; sous la barre « About 12 s left · Keep Stalak open » ; les 4 étapes cochées au fil du vrai travail.
10. **Secours iPhone (nouveau)** : « Your iPhone ran out of memory » ; « Your takes are safe », « Same cuts, same lip sync », « Lighter file: 720p instead of 1080p » ; boutons « Export in 720p » et « Try again in full quality ». **Les prises restent chargées.** Vérifier que le MP4 720p s'ouvre, reste synchro et garde le filigrane prévu. Si le moteur ne sait pas encore produire du 720p, livrer d'abord le diagnostic et la reprise du projet, et le dire.
11. **Vidéo prête** : « Your video is ready » ; « Save video » ; « Post on TikTok » + étiquette PRO ; « Same song, new version » (garde le son et le passage, repart aux prises).
12. **Offres** (maquette du Chef) : on garde le haut ; on ajoute sous les offres un petit récapitulatif « Today $0.00 / <date>, then every year $49.99 » et un lien « Keep the free version ».
13. **Avant Paddle (nouveau)** : « How your free week works », 5 lignes : « Today: $0.00 », « Before <date>: a reminder email » (c'est Paddle qui l'envoie, notre e-mail est éteint depuis le 23/11), « <date>: $49.99 for 1 year » (ou le prix du mois choisi), « Card needed, not charged today », « Cancel in 2 taps » ; bouton « Continue to payment » ; lien « Back to my video ». **Date et montant calculés à partir de l'offre choisie**, jamais en dur. Si l'utilisateur ferme Paddle, il retrouve son montage.

## Mesures (à livrer avec)

- Suivi **par projet** : un identifiant de projet sur les compteurs de chaque étape (son lu, passage, prise 1, prise 2, synchro finie, aperçu vu, export lancé, export réussi), pour avoir de vraies cohortes.
- Compteurs nouveaux : `sync_done`, `preview_auto`, `export_light_offer`, `export_light_ok`, `recap_open`, `recap_continue`, `recap_back`. Les ajouter côté serveur dans la liste des noms acceptés (bloc App, ou le signaler au Chef pour Comptes).

## Ordre de travail

Une seule branche, `app/sprint-conversion`, poussée **après chaque lot** :
1. Offres et paiement : écrans 8, 12, 13.
2. Prises, synchro, aperçu : écrans 4 à 7.
3. Export : écrans 9 et 10 (secours 720p).
4. Accueil, son, passage, fin : écrans 1 à 3 et 11, barre du bas sans Stats, fin du test A/B.

## La maquette : le site entier, pour le propriétaire seul (décision du 7/12)

Le propriétaire veut **toute la nouvelle version de Stalak**, comme si le site était à jour, mais visible seulement par lui, pour tout vérifier avant la mise en ligne. C'est le lien de maquette de la branche, que Cloudflare met à jour à chaque `git push` : **https://app-sprint-conversion.stalak-site.pages.dev**.
- Toujours reconstruire `public/` avant de pousser, pour que la maquette soit complète.
- Vérifier que le lien s'ouvre et donner ce lien au propriétaire à chaque lot.
- Rappel : la maquette utilise la même base que le vrai site, et le serveur y bloque les paiements. Le propriétaire peut tout parcourir sauf payer pour de vrai.
- Rien ne part sur stalak.app avant son « ok » sur la maquette : c'est le Chef qui fusionne.

## À la fin

Tests : serveur (`node tests/backend/run.mjs`), un test UI du nouveau parcours (390 px et 1280 px, FR et EN, sans défilement horizontal), `build.py`. Compte rendu `docs/handoff/app-sprint-conversion.md` (`Statut : PRÊT`, maquette, fichiers, tests, ce qu'il reste au propriétaire). Skills : `stalak-da` (lire « Mes goûts » avant), `motion-design` pour les animations, `webapp-testing`.
