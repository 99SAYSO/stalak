Statut : PRÊT
Branche : legal/passation-juridique
Ancienne conversation : https://claude.ai/chat/b950b772-ca1c-4fa6-a2cb-c5d26a399ffb
Titre : Juridique v2
Nouvelle conversation : https://claude.ai/chat/ace3382f-0da9-4b21-b807-dbeb5302bed5 (« Juridique v3 »)

# Passation de « 6. Juridique & business » (07/12/2026, 6 h 40, heure de Paris)

À lire après `STALAK_CONTEXTE.md` et le haut de `docs/STATUS.md` (section « Juridique & business »).

## Rôle et règles
- Des **infos pour décider, pas un avis juridique** ; dire quand il faut un vrai pro (avocat, expert-comptable, SIE).
- Domaine : micro-entreprise, Paddle, mentions légales, conditions, remboursement, confidentialité, cookies, conformité
  (RGPD/CNIL, consommation, lois US : FTC, CAN-SPAM, renouvellements automatiques ; règles TikTok/Meta, influenceurs).
- Travail sur une branche `legal/…`, **jamais de publication** (le Chef fusionne). Fin de tâche : STATUS (section Juridique
  seulement), `docs/handoff/<branche-avec-tirets>.md` avec `Statut : PRÊT`, push, `git ls-remote`, maquette vérifiée si visible.
- **Les pages ne disent que des choses vraies** : relire le code (`functions/_lib/*.js`, `src/`, `migrations/`) avant d'écrire.
- Dépôt **public** : jamais d'e-mail, de capture avec une adresse, de mot de passe ni de clé. Le propriétaire saisit les secrets.
- Français simple avec « tu ». Dire les skills utilisés (`built-in-browser` pour ouvrir le site ; sinon aucun).

## Outils et repères
- Remplacements par petits scripts Python avec `assert` (texte présent une seule fois). Pages : `site_src/{privacy,terms,refunds,
  legal-notice,drop-rates}.html` et `site_src/fr/{confidentialite,conditions,remboursement,mentions-legales,taux-de-drop}.html`.
- Build : `python3 build_site.py --domain stalak.app --email contact@stalak.app` puis `python3 build.py` ; tests
  `node tests/backend/run.mjs` (154/154 au 2/12) ; contrôle Playwright des pages à 390 et 1280 px (serveur
  `python3 -m http.server` dans `public/`). Conflit `public/sitemap.xml` : rebuild, jamais à la main.
- `build_site.py` contient un bloc « Juridique » : la table de `/drop-rates` est **calculée depuis
  `docs/marque/filigranes/badges.json`** (affiche `dropDailyLimit` s'il existe).
- Clone superficiel : récupérer les branches avec `git fetch --depth 200 origin 'refs/heads/legal/*:refs/remotes/origin/legal/*'`.
- Maquettes : `https://<branche-avec-tirets>.stalak-site.pages.dev`. Paiement Paddle : visible seulement connecté avec un compte
  sans essai (le propriétaire se connecte dans le navigateur intégré ; ne jamais payer ni taper de code postal sans accord).
- Docs de fond : `docs/juridique/` (ETATS_UNIS, PADDLE, ESSAI_GRATUIT, MESURE_ET_OFFRE_1_EURO, STATS_ANALYSE,
  INFLUENCEURS_ET_PIXEL, RELANCE_EMAIL, BADGES, `rappeurs-vues/README.md` + `AGREEMENT.md`).
- Aucune tâche planifiée ni rappel propre à cette conversation.

## Fait depuis la dernière passation (29/11 → 7/12), tout dans `main` sauf mention
- 2/12 `legal/compteurs-compte` : confidentialité « Activité de ton compte » (compteurs par compte, 120 jours).
- 2/12 `legal/rappeurs-vues` : règles FTC/TikTok (#ad + « Branded content », 18+, payé aux vues jamais pour l'avis), accord
  d'1 page en anglais, paiement PayPal/Wise, pas de SSN, **question TVA à poser au SIE avant le 1er paiement**.
- 2/12 `legal/badges` : conditions §4 « Filigrane et badges », confidentialité `#badges`, page publique Drop rates / Taux de drop.
  Badge gratuit gardé au **1er vrai paiement** dans les 24 h (offre à 1 € = paiement ; pendant un essai il attend, perdu si
  l'essai est annulé). Lignes rouges : jamais vendre un drop, une chance ou un badge ; mêmes chances pour tous.
- 2/12 phrase d'essai sur la création de compte : ajouter juste dessous carte demandée, prix après l'essai, annulation, un par personne.
- 5/12 `legal/ligne-essai` : ligne sous « Start my free week » **gardée mais raccourcie** (sur téléphone, Paddle cache prix, date
  et « Cancel anytime » derrière « Show order summary »). App l'a mise en place dans `src/mobile4.js`.

## En cours / à intégrer
- **`legal/relance-email`** (PRÊT, **pas dans main**, à jour avec main au 2/12) : section « Rappel d'un montage pas fini ».
  **Ne pas allumer `NUDGE_EMAIL`** tant que : (1) App n'a pas la case de consentement non cochée ; (2) Comptes n'a pas retiré
  le repli sur `email_optins` dans `projectNudges` ; (3) une adresse postale n'est pas en pied des e-mails de conseils et de
  relance (CAN-SPAM). Détail : `docs/juridique/RELANCE_EMAIL.md`.
- **`legal/coach-ia`** (PRÊT, pas dans main) : ne publier qu'avec le code du coach (activation, rien d'envoyé sans accord).
- Recommandation à Comptes (non bloquante) : ne compter les prises (`takes`) que si `email_tips = 1`, puis j'enlève « prises filmées ».
- Pas encore traité : texte sur la **caméra** (vérifier dans le code que rien n'est envoyé), relecture du partenariat
  **12Thousand** (`docs/handoff/chef-partenariat-12k.md`) ; la ligne « récapitulatif avant Paddle » du sprint conversion d'App
  doit garder la ligne Juridique (`chef-passation.md`).

## À faire par le propriétaire / décisions attendues
1. **Nom, adresse (domiciliation ou boîte postale, pas celle des parents), téléphone, médiateur** pour `vendeur.json` (encore
   vide) et pour le pied des e-mails. Il a dit le 2/12 qu'il répondrait directement.
2. **Question TVA au SIE d'Albi** (texte prêt dans `rappeurs-vues/README.md` § 4) avant de payer un rappeur ou des pubs TikTok/Meta.
3. **ACRE** avant le ~3/01/2027 ; **CFE** (1447-C-SD) avant le 1/01/2027 ; numéro URSSAF à surveiller.
4. Restent ouverts de la passation du 29/11 : cumul essai + offre à 1 € ; passage à Creator Plus pendant l'essai ; choix
   « Publicité (TikTok) » séparé dans le bandeau ; durées (empreinte d'e-mail 12 mois, coach 12 semaines) ; questions écrites à
   Paddle ; accords de traitement Anthropic et Apify ; relecture par un pro avant TikTok et Apify.

## Décisions à ne pas remettre en cause
- Micro-entreprise (SIREN 132 399 932), Paddle vendeur légal, prix en dollars, États-Unis d'abord, pas de pub, pas d'âge minimum.
- Fin d'abonnement : collection de badges gardée mais inutilisable, revient au réabonnement (OK du 2/12).
- Page publique des taux de drop validée (2/12) ; ligne d'essai courte obligatoire sous le bouton (5/12).
- Publication TikTok réservée à Pro et Creator Plus ; 30 avis réels ; jamais de chiffre inventé.
