# Chef → App : qualité maximale à l'export (11/12)

Statut : À FAIRE (App). Décision du propriétaire du 11/12 : **« quand on exporte, la qualité doit être maximale ; s'il y a des pertes, les gens ne réutiliseront pas Stalak. »**

## Pourquoi
- Flexx (rappeur, Creator Plus) a fait un snippet avec Stalak : « the quality kinda fucked up ». Le propriétaire a regardé : c'est vrai.
- Le fichier reçu par Instagram est en 536×954, 1,2 Mbit/s, son HE-AAC 48 kbit/s : c'est la recompression d'Instagram, on ne peut pas juger l'export de Stalak dessus. Mais il faut s'assurer que **ce qui sort de Stalak est toujours au maximum**.

## Ce que fait le code aujourd'hui (main 3b04064)
- Export normal : 1080×1920, H.264, 10 Mbit/s (`pickVideoConfig`).
- Baisses possibles, souvent sans que l'utilisateur le sache :
  1. iPhone/iPad : budget mémoire 380 Mo → débit réduit (`memPlan`, jusqu'à 3 Mbit/s) ;
  2. après un onglet fermé / un plantage : export suivant à 60 % du débit (`S.lightNext`, min 3 Mbit/s) ;
  3. vidéo longue sur téléphone : 720p à 5 Mbit/s proposé (`exp720`, retours v1 du 10/12) ;
  4. prises filmées dans l'appli : MediaRecorder 10 Mbit/s en 1080p, **6 Mbit/s si la caméra donne moins** (`recOptions`) — à vérifier : quelle résolution l'iPhone donne réellement.

## Demandé
1. **Mesurer d'abord** : enregistrer pour chaque export la résolution, le débit réel, la voie (wc/wr/rt), la raison d'une baisse (mémoire, après plantage, 720p) et la résolution des prises. Compteurs du type `exq:1080:10`, `exq:low:mem`, `take_res:720`.
2. **Ne jamais baisser la qualité en silence.** Si une baisse est inévitable (mémoire iPhone), le dire à l'utilisateur et lui proposer de raccourcir le passage plutôt que de dégrader.
3. **Monter le plafond** quand c'est possible : 1080p, 12–16 Mbit/s pour un passage court (< 30 s), profil High ; son AAC 256–320 kbit/s.
4. **Prises filmées dans l'appli** : demander 1080p (voire 4K si dispo) à la caméra, débit ≥ 12 Mbit/s.
5. **Le réglage 720p** proposé avant un long export sur iPhone : garder seulement si nécessaire pour éviter les plantages, et dire clairement que c'est plus léger.
6. Tests : export d'un passage de 12 s → fichier en 1080×1920, ≥ 10 Mbit/s mesuré (ffprobe), sur Chrome desktop et Safari iOS (simulateur).

Montrer d'abord sur l'aperçu de branche ; le propriétaire valide ; puis le Chef publie.
