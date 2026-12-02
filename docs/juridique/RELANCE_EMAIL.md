# E-mail de relance « Tes 3 prises t'attendent » : vérification Juridique (02/12/2026)

Des informations pour décider, pas un avis juridique. Code relu : `functions/_lib/activation.js`, `functions/_lib/metrics.js`,
`functions/_lib/optin.js`, `functions/_lib/mail-layout.js`, `migrations/0017` et `0025`, `src/`.

## Verdict : PAS ENCORE. Ne pas mettre `NUDGE_EMAIL = "1"` tant que les 4 points ci-dessous ne sont pas faits.

Le principe est bon (case non cochée, preuve de l'accord, un seul e-mail, lien de désinscription signé, désinscription en un
clic par l'application de messagerie). Mais aujourd'hui, si on l'allumait, **il partirait seulement vers des personnes qui
n'ont pas accepté ce rappel**.

### 1. La case n'existe pas encore dans l'app (App)
Le serveur sait enregistrer le choix (`PUT /api/account/emails`, texte `TIPS_TEXT`, version `v1-2026-11-26`), mais aucun
écran ne l'appelle : la case « M'envoyer un rappel si je laisse un montage pas fini… » n'est ni sous les prises ni dans le
compte. Donc personne n'a `email_tips = 1`.
→ **App** : ajouter la case, **jamais cochée d'avance**, avec le texte exact de `TIPS_TEXT` (FR/EN), sous les prises (compte
connecté) et dans le compte (pour cocher / décocher).

### 2. Le « repli » sur la liste des conseils du 7/11 est à retirer (Comptes)
La requête de `projectNudges` envoie aussi le rappel aux comptes dont l'adresse est dans `email_optins` (formulaire de fin
de vidéo). Problèmes :
- ces personnes ont accepté « des conseils pour mes vidéos et des nouvelles de Stalak », **pas un rappel déclenché par ce
  qu'elles font dans l'app** ;
- la confidentialité leur promet que cette adresse « n'est pas rattachée à un compte Stalak » : faire la jointure par
  l'adresse e-mail, c'est justement la rattacher ;
- le pied de l'e-mail leur dirait « Tu as accepté de recevoir un rappel… », ce qui serait faux.
→ **Comptes** : ne garder que `u.email_tips = 1` dans la requête (retirer la branche `email_optins`), et adapter le test.

### 3. Une adresse postale dans le pied des e-mails de conseils et de relance (Comptes + propriétaire)
La loi américaine CAN-SPAM (le site vise les États-Unis) demande, dans chaque e-mail commercial, une **adresse postale
valable** de l'expéditeur, un moyen de se désinscrire, et l'arrêt des envois **sous 10 jours ouvrés** après une
désinscription. Une boîte postale ou une adresse de domiciliation suffit : **pas besoin de l'adresse des parents**.
Je range la relance dans « commercial » (elle pousse à utiliser Stalak) : c'est le choix prudent.
→ **Propriétaire** : choisir l'adresse (celle qu'il me donnera pour `vendeur.json` / domiciliation).
→ **Comptes** : l'afficher dans le pied de `mail-layout.js` pour les e-mails de conseils et de relance (lecture de
`vendeur.json` ou variable non secrète). Les e-mails de service (codes, paiements) peuvent l'avoir aussi, sans problème.

### 4. La confidentialité (Juridique, fait)
- Branche `legal/compteurs-compte` : la confidentialité disait que les compteurs ne contiennent « ni compte ». C'est faux
  depuis le 26/11 (`user_day_counts` : app ouverte, prises, vidéo finie, filigrane, par compte et par jour, 120 jours).
  Nouveau paragraphe « Activité de ton compte » (FR/EN). **Vrai dès aujourd'hui : à publier sans attendre.**
- Branche `legal/relance-email` (construite sur la précédente) : nouvelle section « Rappel d'un montage pas fini »
  (FR/EN) + Resend. **À publier seulement en même temps que les points 1 et 2.**

## Ce qui est déjà bien (rien à changer)
- Case jamais cochée d'avance, texte gardé avec la version (preuve du consentement, RGPD art. 7).
- Lien de désinscription dans chaque e-mail, signé (personne ne peut désinscrire quelqu'un d'autre), page à un seul bouton
  (un scanner d'e-mails qui ouvre le lien ne désinscrit pas), en-têtes `List-Unsubscribe` + `List-Unsubscribe-Post`
  (exigés par Gmail et Yahoo pour les envois en nombre), sans connexion.
- Un seul rappel par compte (`nudged_at`), jamais pour des prises de plus de 3 jours, 20 au plus par passage.
- Objet et texte vrais (« rien n'a été envoyé » : les prises restent sur le téléphone, d'après App).
- La désinscription n'arrête pas les e-mails de service (codes, paiements) : c'est correct, et la page le dit.

## Recommandation de plus (pas bloquante)
- **Moins de données** : `metrics.js` compte les prises (`takes`, `takes3`) pour **tous** les comptes connectés, alors que
  le commentaire dit « seulement avec son accord e-mail ». Il serait plus simple et plus propre de ne les compter que si
  `email_tips = 1`. Si Comptes le fait, prévenez-moi : je retire « des prises filmées » du paragraphe « Activité de ton
  compte ».

## Sources
- FTC, CAN-SPAM Act: A Compliance Guide for Business : https://www.ftc.gov/business-guidance/resources/can-spam-act-compliance-guide-business
- CNIL, prospection commerciale par e-mail (consentement préalable pour les particuliers) : https://www.cnil.fr/fr/la-prospection-commerciale-par-courrier-electronique
