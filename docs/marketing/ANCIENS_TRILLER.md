# Ramener les anciens de Triller vers Stalak

> 27/12/2026. Demande du propriétaire (26/12, 23 h 25) : ramener les anciens de Triller, surtout ceux des commentaires du compte @triller.
> **Décision du propriétaire, 27/12 à 1 h 09 : « Tout, sans vidéo de promo ».** Il valide chaque chose avant qu'elle sorte. Document complet, avec les 13 textes en anglais : https://claude.ai/artifact/Ug2DWxdJurgNrhmTfmbFnz

## Où on en est (27/12)
- **TikTok @stalak_app** : déjà passé en anglais par le propriétaire (bio, lien, une seule vidéo visible). Deux vidéos anglaises sont en brouillon dans Zernio, « In this town » puis « Create your snippet in 3 min » la nuit suivante ; il choisit l'heure. « Edit your takes on the beat » y est depuis le 06/11 : ne pas la reposter.
- **Site** : la version de test attend son « ok » (`docs/handoff/claude-project-thread-bcefyg.md`).
- **Script « What happened to Triller? »** : il attend sa validation dans Studio Stalak.
- **Veille quotidienne** : lancée le 27/12 (plus bas).
- **À lui** : répondre sous le snippet fait avec Stalak, mettre la page Triller dans la bio de @99sayso, faire l'essai sur son iPhone, poser le commentaire « panneau », écrire au créateur de rap news.
- **Mis de côté par sa décision** : un de ses snippets déjà filmés avec « triller died so i built my own ». Ne pas le relancer.

## Ce qu'on sait (26/12)
- Sous le dernier post Instagram de @triller : environ 75 personnes parlent de l'appli depuis août, 8 ces 30 derniers jours. L'endroit est chaud mais petit.
- TikTok : au moins 34 vidéos sur la fin de Triller depuis août, 450 000 vues, en forte baisse (310 000 en août, 16 000 en décembre).
- Google : 82 clics en 28 jours vers la page Triller.
- La page Triller, 28 jours : 219 visites, 27 vidéos finies (1 sur 8), 2 paiements. Environ 55 visites par semaine.
- Beaucoup ont encore l'appli sur leur téléphone : ils chercheront le jour où ils en changeront.
- Quand un rappeur montre son snippet, les commentaires demandent quelle appli c'est. Un utilisateur a déjà posté un snippet fait avec Stalak pour cette raison (TikTok, 14/12).
- Ce que les gens tapent (propositions de recherche réglées sur les États-Unis, 27/12) : « what happened to triller app » est la 1re proposition de Google, « what happened to triller » la 2e de YouTube. Aucune vidéo YouTube récente trouvée qui y répond.
- En juin 2026, l'entreprise disait vouloir ramener ses anciens utilisateurs vers un autre projet, « Project Eight ». Aucune annonce trouvée depuis (27/12), et elle a été retirée du Nasdaq le 07/10. À revérifier avant chaque publication qui dit que l'ancien Triller ne revient pas.

## La méthode
1. Le chemin d'abord : bio et lien vers la page Triller, puis un essai complet depuis Instagram sur un vrai iPhone.
2. Un seul commentaire « panneau » de @99sayso sous le dernier post de @triller, puis des réponses à la main, seulement à ceux qui demandent.
3. La vidéo pour tous les autres : reposter le vrai utilisateur avec son accord, un créateur de rap news à 30 % sans avance, « What happened to Triller? » au format Questions rap.
4. Répondre dans les 24 heures aux nouveaux qui cherchent.

## La veille quotidienne
- Tâche programmée « Veille des anciens de Triller », chaque jour à 11 h 43 (heure de Paris), dans la conversation « Ramener les anciens de Triller ». Elle lit seulement : elle ne poste rien, ne like rien, n'écrit à personne.
- Elle cherche ceux qui ont perdu Triller ou qui demandent par quoi le remplacer, et les snippets faits avec Stalak. Elle n'écrit au propriétaire que s'il y a quelqu'un : 3 personnes au plus, avec le lien et la réponse prête. C'est lui qui poste.
- Outil : Monid, fournisseur gratuit `sft`, toujours `maxCost: 0`, 30 appels au plus par jour (la limite gratuite est partagée avec les autres conversations).
- À l'essai du 27/12, TikTok donne environ 5 personnes utiles par semaine. Recherches qui marchent : « #triller app snippet », « what happened to triller app », « rip triller », « triller gone what app yall using now », « app like triller for rappers », « mshup triller rapper ». Que du bruit : « stalak rapper snippet » et Reddit.
- Numéros déjà regardés, sans aucun nom : `/mnt/project-files/anciens-triller/veille-vus.json`.

## Le script « What happened to Triller? »
- Écrit le 27/12, 49 s : la vie de Triller en trois rounds de boxe, Stalak 6 s vers la fin. **Il attend la validation du propriétaire** dans Studio Stalak, onglet « À faire » (fiche `rap-07-what-happened-to-triller`, série « Questions rap », n° 7).
- La version qui compte est celle du Studio. Copie du texte et des sources : `docs/marketing/questions-rap-07-triller.json`. Rien à fabriquer avant sa validation. Après, l'ajouter à `promo/questions-rap/scripts.py` (branche `claude/project-thread-fb2xi5`), comme les autres.
- La veille de la publication : revérifier qu'aucun nouveau Triller n'a été annoncé.

## À ne pas faire
- Messages privés ou réponses en masse, liste de commentateurs, lien collé dans un commentaire Instagram.
- Dire « le nouveau Triller » : on dit « alternative ». Promettre de récupérer leurs vidéos ou leurs brouillons.
- Écrire « Stalak » seul sur TikTok : la recherche y montre des applis d'espionnage. Toujours « stalak.app ».
- Une vidéo de promo sans son accord (décision du 24/12, redite le 27/12).
- Écrire « free » seul : la version gratuite met un filigrane, on dit « free to start » (`docs/social/PASSAGE_ANGLAIS.md`).
- Coller deux fois le même texte : TikTok et Instagram freinent les comptes qui se répètent. Une réponse TikTok tient en 150 caractères.

## Mesure
Point le dimanche 10/01/2027 à 18 h (dans l'agenda du propriétaire). Repère : 110 visites par semaine sur la page Triller, le double d'aujourd'hui. L'adresse courte `stalak.app/triller` a son propre compteur, `ref:anciens`.

Même calcul avant et après, dans la base D1 du site (lecture seule) :

```sql
SELECT date(v.day, 'weekday 6') AS semaine_finie_le,
       COUNT(*) AS visites,
       SUM(EXISTS (SELECT 1 FROM video_counts k
                   WHERE k.day = v.day AND k.vid = v.vid AND k.name = 'export_ok')) AS finissent_une_video
FROM visits v
WHERE v.source IN ('seo-triller', 'anciens')
  AND v.day BETWEEN '2026-12-27' AND '2027-01-09'
GROUP BY 1 ORDER BY 1
```

Avant (mesuré le 27/12) :

| Semaine finie le | Visites | Finissent une vidéo |
|---|---|---|
| 05/12 | 43 | 7 |
| 12/12 | 57 | 6 |
| 19/12 | 76 | 11 |
| 26/12 | 44 | 5 |

Les lignes de `visits` sont effacées après 90 jours : le tableau ci-dessus reste la référence.

Visites venues d'Instagram (`v.source = 'ig'`, même calcul), mesurées le 29/12 à midi : 99 visites et 0 vidéo finie du 01/12 au 26/12, puis 31 visites et 2 vidéos finies depuis le 27/12 (États-Unis, une sur iPhone, une sur Android). Le chemin depuis Instagram marche donc : le commentaire « panneau » n'attend plus l'essai sur iPhone.
