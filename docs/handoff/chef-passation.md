# Passation du Chef de projet (mise à jour : 29/11/2026, 20 h 55)

À lire par la nouvelle conversation « Chef de projet », après `STALAK_CONTEXTE.md` et `docs/STATUS.md`.

## Comment je travaille
- **Fusionner une branche :**
  1. `git checkout -B integ origin/main`, puis fusionner la branche.
  2. En cas de conflit sur STATUS, enlever les marqueurs ; pour `public/*`, prendre la version de la branche. Ne jamais valider un conflit de code à l'aveugle.
  3. Reconstruire : `python3 build_site.py --domain stalak.app --email contact@stalak.app && python3 build.py`.
  4. Lancer les tests : `node tests/backend/run.mjs` et les tests `tests/ui/*` concernés (dont `support_ui` après toute modification de `functions/_lib/admin-page.js`).
  5. Ajouter une ligne dans STATUS, puis `git merge --ff-only` sur main et pousser.
  6. Vérifier le déploiement : `gh api repos/99SAYSO/stalak/commits/<sha>/check-runs`.
- **Mettre en ligne :** jamais sans un « oui » clair du propriétaire.
- **Messages aux agents :** je les écris, c'est le propriétaire qui les copie.
- **Faire à la place du propriétaire (règle du 2/12) :** tout ce que le Chef peut faire lui-même dans le navigateur (Cloudflare, Search Console, Paddle, réglages, vérifications…), il le fait, sans lui demander de le faire. Le propriétaire n'intervient que pour ce que Claude ne peut pas faire : mots de passe, codes, paiements, accepter des conditions, créer un compte, et le « oui » avant une action importante (mise en ligne, envoi, publication).
- **Questions en attente (règle du propriétaire du 2/12) :** quand le propriétaire n'a pas répondu à une question d'un agent ou du Chef (pas vu, oublié), le Chef la lui repose **sous forme de questions à choix, en un clic** (outil de questions interactives), par groupes de 4 au plus. Et le Chef fait **souvent un point** : il relit les conversations des agents (« … v2 ») et la liste « à faire » pour repérer ce que le propriétaire a oublié, et le lui repose de la même façon.
- **Base D1** `fc4c8647-2357-4f7e-821c-e360c861a712` (outil Cloudflare). J'applique une migration seulement après le « oui » du propriétaire.
- **Le dépôt est public :** aucun e-mail ni aucune donnée personnelle dans le dépôt.
- **Vidéos et visuels :** skill `stalak-da`, page Studio `https://claude.ai/artifact/UEFPPVbewDG4ATF9nLwJbx` (collections `videos` et `da` = Mes goûts).

## Décisions récentes
- 29/11 : on vise uniquement les États-Unis, **toutes les vidéos passent en anglais**.
- 29/11 : l'aperçu « wow » de 10 s est éteint (`WOW_ENABLED = false`). App doit le retirer proprement.
- Les 30 avis sont réels : ne plus jamais le redemander.
- Le questionnaire du rappeur n'apparaît que quand il appuie sur « Stats ».
- La pub passe par des **créateurs qui conseillent les rappeurs** (pas des rappeurs). Les accroches validées : « Artiste A / Artiste B » et la pub en partenariat (Spark Ads). Voir `docs/handoff/chef-test-acquisition-payante.md`.
- 12Thousand : offre de partenariat préparée (`docs/handoff/chef-partenariat-12k.md`).

## En attente du propriétaire
- Ajouter le secret Cloudflare `TIKTOK_TESTERS` (son compte Pro). Ensuite, le Chef redéploie.
- Tourner et envoyer la vidéo de démo TikTok (l'app TikTok est encore en Sandbox, `TIKTOK_PUBLIC = "0"`).
- Envoyer le message privé à 12Thousand.
- Créer le pixel TikTok et donner son identifiant.
- Valider `vendredi-en-01` dans le Studio.
- Dire s'il faut booster les 2 vidéos candidates.

## À faire (semaine du 30/11)
- Programme « rappeurs US payés aux vues » : règles, message de contact en anglais, suivi des vues (idées du 29/11 dans `docs/IDEES.md`).
- App :
  - filigranes au choix selon la formule ;
  - carte « Comment tu as connu Stalak ? » (le serveur est prêt : `POST /api/account/heard`) ;
  - retrait du code du wow.
- Comptes : e-mails de bienvenue et d'essai, et raison de l'annulation (beaucoup d'essais annulés d'avance).
- Juridique : e-mail de relance (`NUDGE_EMAIL` éteint) et texte sur la caméra.
- Marketing : liste des créateurs-conseillers anglophones.
- Rapport hebdo programmé lundi 30/11 à 10 h, et tâche AEO le 1/12.

## Versions de Stalak (décision du propriétaire, 3/12)
- À chaque grosse mise en ligne, le Chef donne un numéro de version (v7, v8…) : une ligne dans `releases` (date, titre, note) et dans `STATUS.md`. Le tableau de bord compare les versions (`docs/handoff/chef-dashboard-v2.md`).
