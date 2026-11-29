Statut : PRÊT
Branche : legal/passation

# Passation de « 6. Juridique & business » (mise à jour : 29/11/2026)

À lire par la nouvelle conversation Juridique, après `STALAK_CONTEXTE.md` et `docs/STATUS.md` (section Juridique & business).

## Mon rôle
- Donner au propriétaire des **informations pour décider, pas un avis juridique** ; dire quand il faut un vrai professionnel (avocat, expert-comptable).
- Mon domaine : statut (micro-entreprise), Paddle en réel, mentions légales, conditions de vente, remboursement, confidentialité et cookies, conformité (RGPD/CNIL, consommation, lois américaines, règles des plateformes et des influenceurs).
- Les pages légales se changent sur une branche `legal/…`. **Je ne publie jamais** : seul le Chef de projet fusionne et publie.
- Règles du projet : répondre en français, simplement (le propriétaire n'est pas développeur) ; ne pas remettre en cause une décision sans le dire ; dire quels skills j'utilise (je n'en utilise presque pas : lecture du code, recherche web, scripts Playwright) ; **jamais de mot de passe ni de clé secrète** dans le code ou la conversation.
- Règle 3 en fin de tâche : mettre à jour `docs/STATUS.md` (section Juridique & business seulement), écrire `docs/handoff/<branche-avec-tirets>.md` avec `Statut : PRÊT`, pousser, vérifier avec `git ls-remote --heads origin <branche>`, puis dire « c'est prêt, le Chef de projet va l'intégrer ».

## Ma façon de travailler
1. `git fetch`, puis une branche neuve sur `origin/main` (ou sur la branche d'une demande encore non fusionnée si le texte en dépend, comme `legal/coach-ia`). Lire le `docs/handoff/chef-….md` de la demande.
2. Modifier **site_src/** seulement : `privacy.html`, `terms.html`, `refunds.html`, `legal-notice.html` et les versions `fr/` (`confidentialite`, `conditions`, `remboursement`, `mentions-legales`). Je fais les remplacements par de petits scripts Python avec contrôle (`assert` : le texte à remplacer doit exister une seule fois). Anglais d'abord à la racine, français dans `/fr/`, tutoiement en français.
3. Gabarits : `{{EMAIL}}`, `{{URL}}`, `{{SELLER}}` ; blocs de build `<!--PRO-->…`, `<!--PARTICULIER-->…`, `<!--MED-->…`, `<!--NOMED-->…`. `vendeur.json` (racine) : encore **vide** sur main (nom, siret, adresse, téléphone, médiateur).
4. Reconstruire : `python3 build_site.py --domain stalak.app --email contact@stalak.app` (écrit `public/`, à pousser) puis `python3 build.py`. Tests : `node tests/backend/run.mjs` (dernier : 137/137). Contrôle des 8 pages légales à 390 et 1280 px (pas de défilement horizontal, aucune erreur, aucun `{{…}}`) : script Playwright `check.js` du dossier de travail (à recréer si besoin : serveur `python3 -m http.server 8765` dans `public/`, ouvrir les 8 pages). `LC_ALL=C.UTF-8 sh docs/handoff/check.sh` montre les branches « PRÊT » (sans le réglage, l'accent de « PRÊT » n'est pas reconnu).
5. Date « dernière mise à jour » à changer dans les 4 pages modifiées. Conflit sur `public/sitemap.xml` : le régénérer avec le build, jamais à la main.
6. Documents de fond : `docs/juridique/` (`ETATS_UNIS.md`, `PADDLE.md`, `EMAIL_CONSEILS.md`, `TIKTOK.md`, `ESSAI_GRATUIT.md`, `MESURE_ET_OFFRE_1_EURO.md`, `STATS_ANALYSE.md`, `INFLUENCEURS_ET_PIXEL.md`, et `COACH_IA.md` sur la branche `legal/coach-ia`). Ne pas modifier `STALAK_CONTEXTE.md` (c'est au Chef).
7. Principe : **les pages ne doivent dire que des choses vraies**. Quand une page annonce un comportement du code (durées, suppressions, ce qui part chez un tiers), je le note dans STATUS et dans le compte rendu pour Comptes, App ou Réseaux sociaux, et je demande de me prévenir si le code diffère (je change la page, pas l'inverse).

## Ce qui est fait (état du texte dans `main` au 29/11)
- Offre : Gratuit (filigrane toujours présent), Pro 7,99 $/mois ou 49,99 $/an, Creator Plus 14,99 $/mois ou 99,99 $/an ; prix gardé, montée immédiate au prorata, descente au renouvellement, annuel → mensuel en deux temps, remboursement intégral sous 14 jours après **chaque** paiement. Pas de pub, pas d'âge minimum (accord d'un parent pour un mineur qui s'abonne).
- Conditions et remboursement FR/EN : essai gratuit de Stalak Pro 7 jours (carte, prélèvement automatique, rappel 2 jours avant, une fois par personne, `#trial`) ; offre « retirer le filigrane » à 1 € (7 jours de Pro puis Pro mensuel, `#intro-offer`) ; renouvellement automatique (règles californiennes appliquées à tous) ; publication TikTok réservée à Pro et Creator Plus, sans filigrane ; chiffres de « Stats » = pas de promesse de résultats.
- Confidentialité FR/EN (dans `main`) : comptes et durées, pays/appareil/provenance (totaux anonymes), conseils par e-mail (double opt-in), e-mail de remerciement, TikTok (liaison, durées, délier = tout effacer), cookies (nécessaires / facultatifs après « Accepter » : Clarity, GA4, pixel TikTok + API de conversion), « Your Privacy Choices » et section États-Unis (EN), essai et offre 1 €, profil d'artiste et analyse Stats (Apify, API Spotify, liens, champ libre), prestataires et transferts.
- Mentions légales : mécanisme `vendeur.json` prêt (éditeur « particulier » tant qu'il est vide).
- Documents : audit des adresses pour Paddle (`PADDLE.md`), bouton « Renoncer au contrat ici » (analyse), médiateur de la consommation, ACRE, règles de renouvellement (Californie), CCPA/COPPA, pixel et #ad pour les influenceurs.

## En cours : branche à intégrer
- **`legal/coach-ia`** (poussée, compte rendu PRÊT `docs/handoff/legal-coach-ia.md`, **pas encore dans `main`** : `id="coach"` absent de la confidentialité de main). Construite sur `legal/stats-analyse` : confidentialité `#coach` (coach IA Pro/Creator Plus, Anthropic, ce qui part ou non, 12 semaines), section TikTok corrigée (« jamais partagées » remplacé par l'exception Anthropic), conditions section 10 « suggestions, pas promesses ». Conflit attendu seulement sur `public/sitemap.xml` (régénérer). **Ne pas publier les pages `#coach` avant que Comptes et App aient fait ce qui est annoncé** (activation explicite, rien d'envoyé sans accord, étiquette « écrit par une IA »).
- Les anciennes branches `legal/…` (adresses-vendeur, audit-6-11, essai-gratuit, etat-des-lieux, etats-unis, mesure-et-offre-1-euro, nouvelle-offre, provenance, sans-pub, tiktok, video-offerte, video-par-email) peuvent apparaître « pas dans main » à cause des fusions par la branche `integ` : **vérifier par le contenu** (`git show origin/main:site_src/privacy.html | grep -c 'id="…"'`) avant de croire qu'une branche manque. `legal/video-offerte` est **annulée** (ne jamais la fusionner) ; `legal/provenance` est périmée (ne pas la fusionner telle quelle).

## Demandes du Chef reçues dans sa passation, pas encore faites
- **E-mail de relance** (`NUDGE_EMAIL`, éteint) : règles de consentement et de désabonnement (e-mail de service ou marketing ? lien de désabonnement en un clic, `List-Unsubscribe`, adresse postale, base légale), puis texte dans la confidentialité si besoin.
- **Texte sur la caméra** (accès à la caméra pour filmer les prises) : information claire (rien n'est envoyé, le montage reste dans le navigateur), permission du navigateur ; à écrire dans la confidentialité FR/EN si le code le confirme.
- À venir : règles du **programme « rappeurs US payés aux vues »** (contrat écrit, mention de partenariat #ad, paiement, âge, impôt/formulaire W-8/W-9 pour des Américains, Spark Ads), à partir de `docs/IDEES.md` et du message de contact en anglais ; offre de partenariat **12Thousand** (`docs/handoff/chef-partenariat-12k.md`) : relire côté droit (contrat, #ad, exclusivité, paiement).

## Ce qui attend une réponse du propriétaire
1. **Cumul** de l'essai gratuit de 7 jours et de l'offre à 1 € : la même personne peut-elle prendre les deux ? (les pages disent seulement « une fois par personne » pour l'essai et « une fois par compte » pour l'offre).
2. **Passer à Creator Plus pendant l'essai** : l'essai s'arrête-t-il avec prélèvement immédiat ? (pas écrit).
3. **Choix « Publicité (TikTok) » séparé** dans le bandeau (recommandé par la CNIL) : oui ou non ? Et le **retargeting** TikTok est-il prévu un jour (alors je l'écris avant) ?
4. **`vendeur.json`** : donner nom, SIRET (SIREN 132 399 932, micro-entreprise immatriculée le 4/11/2026), adresse (ou domiciliation, jamais celle des parents si non voulue), téléphone, puis **médiateur** de la consommation (adhésion ≈ 25 à 50 €/an).
5. **ACRE** : à demander dans les **60 jours** après le début d'activité (≈ **3 janvier 2027** si début le 4/11/2026).
6. **Durées proposées** à confirmer : empreinte d'e-mail de l'essai **12 mois après la suppression du compte** ; analyses du coach **12 semaines** ; pas de suppression automatique des comptes inactifs (en vouloir une ? ex. 24 mois).
7. **Écrire à Paddle** (support vendeur) : (a) la fonction de rétractation de l'UE est-elle fournie ou à ajouter ? (b) positionnement « aide au marketing pour rappeurs » compatible avec leurs règles du 13/04/2026 (pas de pub vendue ni de marketing automatisé sur les réseaux) ? (c) essai avec carte et rappel réglés comme annoncé. Garder les réponses écrites.
8. **TikTok** : accord écrit avant d'envoyer des données de son API à Anthropic (coach) ; vérifier les noms et durées des cookies du pixel à la mise en ligne.
9. **Anthropic** : accepter l'accord de traitement des données dans la console, vérifier « pas d'entraînement » et la durée de conservation (les pages le disent) ; **Apify** : accepter son accord de traitement ; secrets `ANTHROPIC_API_KEY`, `APIFY_TOKEN`, `TIKTOK_EVENTS_TOKEN` saisis par lui dans Cloudflare.
10. **Relecture par un professionnel** (avocat ou expert-comptable) avant les vrais paiements, avant d'activer TikTok (transferts) et avant le relevé Apify.

## Décisions à ne pas remettre en cause
- **Micro-entreprise** (pas de LLC) ; Paddle vendeur légal (Merchant of Record) ; prix en dollars ; on vise les **États-Unis d'abord** (pages anglaises de référence) ; vidéos et pages en anglais (29/11).
- **Aucune pub** sur Stalak (6/11) ; gratuit = filigrane toujours présent, sauf pendant l'essai ou l'offre à 1 € ; **pas d'âge minimum** (30/10).
- **Publication TikTok réservée à Pro et Creator Plus** (21/11, filigrane interdit par TikTok).
- La « vidéo offerte » est **annulée** (23/11) ; la remplace l'essai Pro 7 jours (carte demandée) et l'offre à 1 € (7 jours de Pro puis 7,99 $/mois).
- Mesure : bandeau avec « Refuser » aussi simple qu'« Accepter », rien avant le choix, choix gardé 6 mois, GPC = refus ; Clarity (champs et paroles masqués) et GA4 ; pixel TikTok seulement après accord ; jamais de données du questionnaire envoyées à GA4, Clarity ou TikTok.
- Les liens de plateformes du profil sont seulement **gardés**, sauf Spotify (relevé hebdomadaire public par Apify, décision du Chef, risque contractuel signalé : Spotify peut bloquer) ; **jamais de chiffre inventé** ; aucune connexion à des comptes autres que TikTok (liaison OAuth).
- Les **30 avis sont réels** (ne plus le redemander) ; le paywall et l'offre doivent dire : carte demandée, prix, date du 1er prélèvement, annulation, en clair.
- Le coach IA : facultatif (activation), jamais d'e-mail, de nom ni de média envoyés à Anthropic, conseils sans promesse.

## Pièges rencontrés
- Une annonce de la page sur un comportement du code qui n'existe pas encore = page fausse : toujours relire le code (`functions/_lib/*.js`, `src/consent.js`, `migrations/`).
- « Anonyme » est faux pour une empreinte d'e-mail : écrire « forme brouillée (empreinte) ».
- Le bandeau doit **nommer** chaque outil (Clarity, GA4, TikTok) ; un nouvel outil = nouvelle version du consentement.
- WebFetch refuse certaines pages de TikTok (robots) : ne pas contourner ; citer le lien seulement.
- `pkill` dans la même commande qu'un serveur de test peut tuer la commande : le faire dans un appel séparé.
