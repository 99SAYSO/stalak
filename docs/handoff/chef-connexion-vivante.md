# Écran de connexion / création de compte : le rendre vivant (2/12, 9 h 30)

Demande du propriétaire, d'après une capture sur iPhone (marketing-badges.stalak-site.pages.dev, « Sign in to keep your edits ») : « elle ne bouge pas, y'a rien qui se passe alors que c'est la page pour créer le compte, ça doit donner envie ».

Pour **App**. Nouvelle branche `app/connexion-vivante`, à partir de `app/filigranes-formules` (pour avoir les badges). Règles de « Mes goûts » : animations faites avec **HyperFrames**, rien n'apparaît ni ne se coupe d'un coup, mascotte qui fait toujours une action, un seul bouton principal, texte toujours lisible, **démo (vidéo iPhone) validée avant de coder**.

## Ce qui est choisi (les 5 idées)
1. **La scène vit tout le temps** : neige qui tombe vraiment, rayons de lumière qui tournent doucement derrière la mascotte, de temps en temps une goutte qui tombe d'un stalactite, la mascotte qui respire et fait coucou en boucle (pas figée).
2. **La mascotte réagit quand on écrit** : elle tourne les yeux vers le champ quand on tape l'e-mail ; pouce levé et bulle « Parfait ! » quand l'adresse est valide ; tête choquée et bulle douce s'il y a une faute (« Il manque le @ »). Bulle au départ : « Good to see you! » / « Content de te voir ! ». Expressions : images ChatGPT d'après la planche officielle, bien détourées.
3. **Montrer ce qu'on gagne** : les badges (glace, dollars, spirale, lunettes…) flottent autour de la mascotte comme des stickers. Titre : « Crée ton compte, **garde tes badges** » (EN : « Sign up, **keep your badges** ») ; sous le titre, 3 lignes courtes avec icône : tes montages sur tous tes appareils · les badges que tu drop, gardés · ton historique d'exports. Pour la connexion d'un compte existant, garder un titre adapté (« Content de te revoir »).
4. **Une récompense au clic** : le bouton « Continuer » brille de temps en temps ; à l'appui, la glace craque et éclate, la mascotte saute, et l'écran suivant (code reçu par e-mail) arrive sans coupure.
5. **Une ligne de confiance discrète** sous le bouton : « ★ 4,7/5 · déjà X vidéos faites » (vrais chiffres), avec les vrais avis (`site_src/avis.json`) qui défilent tout seuls.

## Garde-fous
- Rien ne doit gêner la saisie : le clavier iPhone ouvert, le champ et le bouton restent visibles ; les animations se calment pendant qu'on tape.
- Respecter « réduire les animations » (iPhone) : version calme.
- Page légère : pas de vidéo lourde, elle doit s'ouvrir vite sur un vieux téléphone.
- Les textes validés ailleurs ne changent pas sans demander ; Marketing relit les nouveaux textes EN/FR.
