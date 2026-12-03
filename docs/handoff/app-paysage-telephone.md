Statut : PRÊT

# Téléphone à l'horizontale (App & montage, 3/12)

Bug signalé par le propriétaire : sur un téléphone tourné à l'horizontale, le site affichait la version ordinateur, avec des morceaux de la version téléphone en dessous.

- **Branche** : `app/paysage-telephone`, partie de main (`d61da07e`).
- **Intégration** : peut partir seule, sans migration.
- **Pas essayé sur un vrai iPhone** : je n'en ai pas ici. Les tests tournent dans Chromium, qui imite un iPhone tourné (932 × 398), une tablette iPad mini et un ordinateur.

## 1. La cause, corrigée
Le site choisissait la version téléphone seulement d'après la largeur (« moins de 900 px »). Un grand iPhone tourné fait environ 930 px de large : il passait donc en version ordinateur.

Un téléphone se reconnaît maintenant aussi à son écran : tactile, sans souris (`hover:none`, `pointer:coarse`), et pas plus de 500 px de haut. Les téléphones tournés font environ 430 px de haut au plus, et la plus petite tablette tournée fait 744 px.

- **Pendant la construction du site**, toutes les règles d'écran sont réécrites par `tools/phone_mq.py`. Ça vaut pour toutes les feuilles de style (app, `site.css`, `pricing.css`), y compris celles écrites dans les scripts téléphone `mobile2` à `mobile5`. Une règle « téléphone » (largeur maximale de 430 px ou plus) vaut aussi pour un téléphone tourné. Une règle « grand écran » (largeur minimale de 431 px ou plus) ne vaut jamais pour un téléphone tourné.
- **Côté scripts**, la même question est posée partout avec `PHONE_MQ` dans `src/app.js` (`MOB` et le test A/B de l'accueil) et dans le script de démarrage de `build_site.py`.

Résultat : un téléphone tourné garde la version téléphone, jamais les deux à la fois. Vérifié sur l'accueil, l'éditeur, le compte et les tarifs.

## 2. L'écran « Tourne ton téléphone »
Safari ne permet pas de bloquer la rotation. Sur un téléphone à l'horizontale, un écran couvre donc toute la page :
- le fond de l'app « A », avec des flocons qui tombent ;
- la mascotte qui se balance ;
- un téléphone qui se redresse ;
- « Tourne ton téléphone » / « Turn your phone upright ».

Ce qui était en cours continue derrière : une prise en train d'être filmée, un montage ou un export. L'écran disparaît dès qu'on revient à la verticale, et rien n'est perdu.

Il n'y a aucun script : seule la feuille de style l'affiche ou le cache.
- `src/rotate.css` : son style. Il est ajouté au style de l'app et à `site.css`, avec l'image de la mascotte pour les pages simples.
- `ROT_HTML` dans `build_site.py` : l'écran lui-même, sur les deux pages de l'app et sur toutes les pages simples qui chargent `site.css`.

**Exception** : le plein écran de l'aperçu (`html.m3fs`, branche `app/apercu-prises`). On peut le regarder à l'horizontale.

**Appli installée sur l'écran d'accueil** : `"orientation": "portrait"` était déjà dans les deux manifests. Le test le vérifie.

## 3. Ce qui ne change pas
- Tablette et ordinateur : rien ne change.
- Une petite fenêtre d'ordinateur (souris) garde la version téléphone comme avant, sans l'écran « Tourne ton téléphone ».

## Animation
L'écran est animé en CSS (mascotte qui se balance, téléphone qui se redresse, flocons). La règle « animations faites avec HyperFrames » vise les vraies animations de l'app (ouverture, transitions, confettis). Si le propriétaire la veut aussi ici, c'est à refaire.

## Tests
- `paysage_telephone_ui` : 14/14 (nouveau).
- Tests voisins : `import_timeline_ui` 6/6, `compteurs_accueil_ui` 5/5, `ou_est_ton_son_ui` 23/23, `accueil_ab_ui` 23/23, `refonte_mobile2_ui` 65/65.
- `refonte_mobile3_ui` : 92/93, avec le même échec que sur main.
- `public/index.html` : sous 400 000 octets.
