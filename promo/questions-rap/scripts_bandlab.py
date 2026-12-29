"""Les 6 reels BandLab choisis par le propriétaire le 28/12/2026 (ordre de publication : 6, 2, 4, 3, 1, 5).
Écrit les fiches de Studio Stalak dans fiches/. Usage : python3 scripts_bandlab.py"""
import json, os
from scripts import mots, minutages, ICI

MAJ = "2026-12-28T19:00:00Z"
OFFICIEL = "BandLab, page officielle (relue le 28/12/2026) : le Studio passe en formule payante le 22/01/2027, déjà actif dans certaines régions, projets gardés et téléchargeables https://help.bandlab.com/hc/en-us/articles/63415042774553-An-update-to-BandLab-s-Free-Plan"
PRIX = "Prix, 14,99 $ par mois : Bedroom Producers Blog (25/12/2026) https://bedroomproducersblog.com/2026/12/25/bandlab-studio-no-longer-free/"
STALAK = "Stalak : prises calées et coupées sur le rythme (src/app.js et site_src/llms.txt)."

V = [
 dict(cle="rap-10-january-22", n=10, titre="You have until January 22 to blow up (Lil Puddle gelé)",
  fil="trois choses à faire, et la dernière est la plus importante : Lil Puddle l'a ratée, il gèle",
  preuve="@4evadalt, « Never thought I'd have a deadline to make it out », 58 597 vues https://www.tiktok.com/@4evadalt/video/7722907076506258702 (relevé le 28/12). C'est la preuve la plus faible des six.",
  garde="l'idée d'avoir une date limite pour percer. Je n'ai pas pu lire ce qu'il dit dans la vidéo, seulement son titre.",
  lecon="enregistrer beaucoup ne sert à rien si on ne poste pas. Un son choisi, filmé et posté aujourd'hui vaut mieux que « demain ».",
  plans=[
  ("Igloo. Les mots du titre tombent un par un ; sur « JANUARY 22 », le réveil géant s'écrase à côté de la mascotte.", "You have until January twenty-second to blow up.", "T'as jusqu'au 22 janvier pour percer."),
  ("« 3 THINGS » en énorme. Puis trois cases « ? » : la dernière grossit et vire au rouge, la mascotte la pointe.", "THREE things to do. And the LAST one's the most important.", "TROIS choses à faire. Et la DERNIÈRE est la plus importante."),
  ("« THING 1 » en énorme. Il hurle dans son micro. Le réveil tire la langue : un ticket à payer.", "Thing ONE. Record EVERYTHING. After that day, BandLab makes you pay for it.", "Première chose. Enregistre TOUT. Après ce jour-là, BandLab te fait payer."),
  ("Le réveil lui court après, onze sons sautent de son micro. Puis il pose, fier, sur la pile.", "So Puddle made eleven songs in one night. Smart, right?", "Alors Puddle a fait onze sons en une nuit. Malin, non ?"),
  ("« THING 2 ». Un seul son reste, les dix autres s'envolent.", "Thing TWO. Pick ONE. Nobody's got time for eleven.", "Deuxième chose. Choisis-en UN. Personne n'a le temps pour onze."),
  ("Trois vraies prises, clac : un vrai montage Stalak. Petit texte : « free to start ».", "Film three takes. stalak.app cuts them on the beat.", "Filme trois prises. stalak.app les coupe sur le rythme."),
  ("Silence. Le bloc de glace revient, on s'approche de ses yeux.", "He did all that. So why's he FROZEN?", "Il a fait tout ça. Alors pourquoi il est GELÉ ?"),
  ("« THING 3 » en rouge. Le bouton POST. Il retire son doigt : « TOMORROW ».", "Thing THREE… POST it. He said “tomorrow.”", "Troisième chose… POSTE-le. Il a dit « demain »."),
  ("La page du calendrier s'arrache : 23. Le rideau de fer tombe, il gèle sur place.", "“Tomorrow” was January twenty-THIRD.", "« Demain », c'était le VINGT-TROIS janvier."),
  ("La mascotte te pointe du doigt. Le réveil recule : c'est la première image, la vidéo boucle.", "You still got time. So, one more time…", "Toi, t'as encore le temps. Allez, encore une fois…"),
  ],
  hooks=[("YOU HAVE UNTIL JANUARY 22 TO BLOW UP", "JANUARY 22", "You have until January twenty-second to blow up.", "Une date précise et une menace : on veut savoir pourquoi."),
         ("A DEADLINE TO BLOW UP?!", "DEADLINE", "Since when do rappers have a DEADLINE to blow up?!", "Plus près de la vidéo d'origine. « Depuis quand les rappeurs ont une date limite pour percer ?! »")],
  legende="Tag the friend with 200 songs on his hard drive. #bandlab #bandlabrapper #undergroundrap #rapper #independentartist",
  mots=["bandlab january 22","bandlab not free anymore","how to blow up as a rapper","bandlab rapper"],
  savoir="la voix dit la date et jamais « dans trois semaines » : la vidéo reste juste quel que soit le jour où tu la postes, jusqu'au 21 janvier. Après, elle est périmée.",
  nouveau="Lil Puddle dans son bloc de glace, la page du 23 janvier",
  sources=[OFFICIEL, PRIX, STALAK]),

 dict(cle="rap-11-zero-dollar-setup", n=11, titre="The $0 setup to blow up in 2027 (Steve Lacy et son iPhone)",
  # Version 3 (28/12 au soir, son avis de 22 h 29) : le setup en 4 étapes dites à voix haute, sa phrase « ne saute pas la dernière », aucune source à l'écran.
  fil="4 étapes, avec un ticket de caisse : les trois premières sont à $0, la dernière reste cachée jusqu'à la fin",
  preuve="@themakingofsongs, Steve Lacy et « Dark Red » sur iPhone, 2 133 003 vues https://www.tiktok.com/@themakingofsongs/video/7673262348844518678 ; @bars, Steve Lacy et Kendrick Lamar, 1 884 805 vues https://www.tiktok.com/@bars/video/7673616239012351262 ; @studiogro, le studio sur iPhone, 123 042 vues https://www.tiktok.com/@studiogro/video/7687738535171984653 (relevé le 28/12).",
  garde="les faits qui ont marché : l'iPhone, GarageBand, les deux milliards d'écoutes, puis Kendrick Lamar. Avec de vraies photos des deux artistes.",
  lecon="avec le téléphone qu'il a déjà, il peut enregistrer, filmer et poster. La seule chose qui coûte, c'est d'oser poster.",
  plans=[
  ("Igloo. La mascotte et une caisse géante. Les mots du titre tombent un par un ; sur « BLOW UP », la caisse gonfle et explose en pièces.", "The zero-dollar setup to blow up in twenty twenty-seven.", "Le setup à zéro dollar pour percer en 2027."),
  ("« 4 STEPS ». Le ticket sort : trois étapes à $0, la quatrième est cachée et devient rouge.", "Four steps. Whatever you do, don't skip the LAST one.", "Quatre étapes. Quoi que tu fasses, ne saute pas la DERNIÈRE."),
  ("« STEP 1 » en énorme. Studio, ordi et micro barrés un par un. Vraie photo de Steve Lacy, le visage caché par un « ? », et le compteur s'affole.", "Step ONE. No studio. No laptop. No mic. This kid did TWO BILLION streams…", "Étape UNE. Pas de studio. Pas d'ordi. Pas de micro. Ce gamin a fait DEUX MILLIARDS d'écoutes…"),
  ("Un énorme téléphone tombe sur le comptoir, tout casse.", "with THIS.", "avec ÇA."),
  ("Le « ? » saute : son visage, son nom. « PHONE $0 ».", "That's Steve Lacy.", "C'est Steve Lacy."),
  ("« STEP 2 ». Le téléphone de Steve, l'appli cachée, puis GarageBand. « APP $0 ».", "Step TWO. The app he used. GarageBand. Free.", "Étape DEUX. L'appli qu'il a utilisée. GarageBand. Gratuite."),
  ("Lil Puddle n'y croit pas. Puis la vraie photo de Kendrick Lamar en concert.", "But a phone beat can't hang with the pros… Tell that to KENDRICK. He put one on his ALBUM.", "Mais un beat fait au téléphone, ça tient pas face aux pros… Va dire ça à KENDRICK. Il en a mis un sur son ALBUM."),
  ("La mascotte te pointe du doigt. « 0 VIEWS ». Puis « STEP 3 ».", "So why are you still at ZERO views? Step THREE. Nobody's SEEN your song.", "Alors pourquoi t'es encore à ZÉRO vue ? Étape TROIS. Personne a VU ton son."),
  ("Trois vraies prises, clac : un vrai montage Stalak. Petit texte : « free to start ».", "Film yourself three times. stalak.app cuts it on the beat.", "Filme-toi trois fois. stalak.app coupe tout sur le rythme."),
  ("Le ticket revient, la ligne cachée tremble. « STEP 4 ».", "Now, the one that costs you. Step FOUR…", "Maintenant, celle qui te coûte. Étape QUATRE…"),
  ("Le cache s'arrache : « HITTING POST ». Le doigt de Lil Puddle tremble au-dessus du bouton.", "Hitting POST. When you're scared nobody cares.", "Appuyer sur PUBLIER. Quand t'as peur que tout le monde s'en fiche."),
  ("Steve Lacy, en vrai. Lil Puddle appuie. La caisse revient : c'est la première image, la vidéo boucle.", "Steve Lacy paid it. Your turn. So, one more time…", "Steve Lacy l'a payé. À ton tour. Allez, encore une fois…"),
  ],
  hooks=[("THE $0 SETUP TO BLOW UP IN 2027", "$0", "The zero-dollar setup to blow up in twenty twenty-seven.", "Ton idée, avec un prix qui surprend. Ça s'enregistre."),
         ("2 BILLION STREAMS… MADE ON A PHONE?!", "ON A PHONE", "Two BILLION streams… and he made it on his PHONE?!", "Le plus choc, tout près des vidéos à 2 millions. « Deux MILLIARDS d'écoutes… et il l'a fait sur son TÉLÉPHONE ?! »")],
  legende="Which step are you stuck on? #bandlab #garageband #homestudio #stevelacy #rapper\n\nPhotos: Moyopoyo (CC BY-SA 4.0), Kenny Sun (CC BY 2.0), cut out",
  mots=["best setup for rappers","free bandlab alternative iphone","how to record music on iphone","steve lacy iphone garageband"],
  savoir="GarageBand n'existe que sur iPhone, iPad et Mac, d'où la question aux gens sur Android dans la légende. Steve Lacy chante : on ne dit pas « rapper ». Les crédits des photos sont seulement dans la légende (obligatoires). Stalak est « free to start », pas « free ». Le nom BandLab est seulement dans les hashtags.",
  nouveau="les vraies photos de Steve Lacy et de Kendrick Lamar, la ligne cachée du ticket, le bouton POST",
  sources=["« Dark Red » écrit et enregistré sur iPhone avec GarageBand, sorti le 20/02/2017, plus de deux milliards d'écoutes sur Spotify : https://en.wikipedia.org/wiki/Dark_Red_(song)", "Voix devant le micro de l'iPhone, guitare par un adaptateur iRig, 18 ans : MusicRadar https://musicradar.com/news/steve-lacy-garageband-iphone", "Le beat de « PRIDE. » de Kendrick Lamar fait sur iPhone : Cult of Mac https://www.cultofmac.com/news/one-kendrick-lamars-new-songs-created-iphone", "GarageBand gratuit sur l'App Store : https://apps.apple.com/us/app/-/id408709785", STALAK]),

 dict(cle="rap-12-glad-bandlab-charging", n=12, titre="I'm glad BandLab is charging (la phrase qui énerve)",
  fil="les boules de neige figées en l'air : la mascotte a trois raisons pour les arrêter, et la dernière c'est toi",
  preuve="@valentinbeatz, « I'm glad BandLab is charging », 102 386 vues et 1 316 commentaires https://www.tiktok.com/@valentinbeatz/video/7722287755149020430 (relevé le 28/12).",
  garde="sa phrase d'ouverture mot pour mot, puis « je sais que ça va énerver ». Lui dit que tout le monde ne devrait pas faire de musique : nous, jamais, et sans ses gros mots.",
  lecon="ce n'est pas l'argent qui le bloque, c'est qu'il ne finit jamais ses sons.",
  plans=[
  ("Banquise. Seule sur une estrade, la mascotte tient tête à toute une foule de bonshommes de neige qui se retourne. Les mots tombent un par un. Au fond, le pingouin lève une énorme boule de neige.", "I'm GLAD BandLab is charging.", "Je suis CONTENT que BandLab fasse payer."),
  ("Une pluie de boules de neige part… et se fige en l'air, à un doigt de son nez. « 3 REASONS ». Puis son doigt sort de l'écran : « YOU ».", "THREE reasons. And the last one is YOU.", "TROIS raisons. Et la dernière, c'est TOI."),
  ("« REASON 1 » en énorme. BandLab barré en rouge. Une silhouette, un « ? » à la place du visage. Un disque de platine tombe.", "Reason ONE. The app was never the problem. This kid had the same one. He's got a PLATINUM plaque.", "Première raison. L'appli n'a jamais été le problème. Ce gamin avait la même. Il a un disque de PLATINE."),
  ("Le « ? » saute : « 310BABII ». « STUDIO » se fait barrer. Une petite chambre. Le chronomètre s'arrête sur 15:00.", "That's 310babii. Big studio? No. His BEDROOM. Fifteen MINUTES.", "C'est 310babii. Un gros studio ? Non. Sa CHAMBRE. Quinze MINUTES."),
  ("« REASON 2 » en énorme. Lil Puddle commence des sons à toute vitesse : le compteur « STARTED » monte, « FINISHED » descend.", "Reason TWO. When it's free, the more songs you START… the fewer you FINISH.", "Deuxième raison. Quand c'est gratuit, plus tu COMMENCES de sons… moins tu en FINIS."),
  ("Un téléphone bourré de sons. Puis tout devient noir : un énorme « 0 ».", "How many songs on your phone? Now… how many are OUT?", "T'as combien de sons dans ton téléphone ? Et… combien sont SORTIS ?"),
  ("La mascotte en attrape un. Trois prises, clac : un vrai montage Stalak.", "So pick ONE. Three takes, stalak.app cuts them on the beat.", "Alors choisis-en UN. Trois prises, stalak.app les coupe sur le rythme."),
  ("Retour sur les boules de neige figées : elles tremblent. « REASON 3 », rouge.", "Now, the one about you. Reason THREE…", "Maintenant, celle qui parle de toi. Troisième raison…"),
  ("La mascotte se penche et pointe la caméra. « OUT OF EXCUSES ».", "After January twenty-second, you're out of EXCUSES.", "Après le 22 janvier, t'as plus d'EXCUSES."),
  ("Elle ouvre les bras. Les boules repartent toutes d'un coup, l'énorme en dernier. Blanc : on est revenu à la première image.", "Okay. NOW you can throw it. I said…", "Ok. MAINTENANT tu peux la lancer. J'ai dit…"),
  ],
  hooks=[("I'M GLAD BANDLAB IS CHARGING", "GLAD", "I'm GLAD BandLab is charging.", "Sa phrase exacte, celle qui a fait 1 316 commentaires."),
         ("FREE BANDLAB WAS HOLDING YOU BACK", "HOLDING YOU BACK", "Free BandLab was HOLDING you back!", "Vise directement celui qui regarde. « Le BandLab gratuit te FREINAIT ! »")],
  legende="Am I wrong? Tell me in the comments. #bandlab #bandlabrapper #undergroundrap #rapper #musicproducer",
  mots=["bandlab charging","bandlab not free","bandlab pro price","is bandlab pro worth it"],
  savoir="j'ai remplacé « I'm glad BandLab isn't free anymore » par sa phrase à lui. D'abord parce que c'est celle qui a marché, ensuite parce que BandLab est encore gratuit pour beaucoup de monde jusqu'au 22 janvier. Prépare-toi à des commentaires énervés : c'est le but, et réponds aux premiers.",
  nouveau="les boules de neige figées en l'air, les trois raisons, le double compteur",
  sources=[OFFICIEL, PRIX, STALAK]),

 dict(cle="rap-13-rip-bandlab", n=13, titre="R.I.P. BandLab (l'enterrement de Lil Puddle)",
  fil="une enquête : qui est dans le cercueil, et qui l'a tué ? Trois indices, le dernier est dans ta poche",
  preuve="@findariies, l'enterrement de BandLab, 182 551 vues https://www.tiktok.com/@findariies/video/7722522610478730529 ; dans le même ton, @tsaintlivesagain, 304 050 vues https://www.tiktok.com/@tsaintlivesagain/video/7722167709340880158 (relevé le 28/12).",
  garde="« R.I.P. BandLab », la cérémonie, « quelques mots », et la blague de l'appli de remplacement ridicule. Le cercueil plein de sons et la fin sont à nous.",
  lecon="ce n'est pas BandLab qu'il enterre, ce sont ses propres sons s'il ne les sort pas.",
  plans=[
  ("Banquise, la nuit, sous la neige. Un cercueil en glace, des bonshommes de neige en deuil. « R.I.P. BANDLAB », mot par mot.", "R.I.P. BandLab.", "Repose en paix, BandLab."),
  ("Le cercueil bouge tout seul. Tout le monde recule. « NOT BANDLAB ».", "But wait… that's not BandLab in the casket.", "Mais attends… c'est pas BandLab dans le cercueil."),
  ("La mascotte sort une loupe. « 3 CLUES », trois cases vides. La troisième tremble : « YOUR POCKET ».", "THREE clues. The last one's in your POCKET.", "TROIS indices. Le dernier est dans ta POCHE."),
  ("« CLUE 1 » en énorme. Une main sort de la neige et tend une facture : « $14.99 / MONTH ».", "Clue ONE. BandLab's alive. It just starts sending bills.", "Premier indice. BandLab est vivant. Il commence juste à envoyer des factures."),
  ("« CLUE 2 » en énorme. La mascotte colle son oreille au cercueil. « KNOCK KNOCK ».", "Clue TWO. Listen… something's MOVING in there.", "Deuxième indice. Écoute… y a un truc qui BOUGE là-dedans."),
  ("Le couvercle s'ouvre, une lumière bleue : des sons, tous avec la tête de Lil Puddle. Compteur : 112.", "It's SONGS. A hundred and twelve. And they all have Puddle's face.", "C'est des SONS. Cent douze. Et ils ont tous la tête de Puddle."),
  ("La mascotte charge deux téléphones comme un défibrillateur : trois prises, clac, un vrai montage Stalak. « IT'S ALIVE! »", "Can we save ONE? Three takes. stalak.app cuts them on the beat… It's ALIVE!", "On peut en sauver UN ? Trois prises. stalak.app les coupe sur le rythme… Il est VIVANT !"),
  ("« WHO KILLED THE REST? » Des silhouettes de suspects, un « ? » rouge. Puis « CLUE 3 », rouge.", "So who killed the rest? You know what's CRAZY? The killer doesn't even KNOW. Clue THREE…", "Alors qui a tué les autres ? Tu sais ce qui est FOU ? Le tueur le SAIT même pas. Troisième indice…"),
  ("Un téléphone s'allume dans le noir, plein à craquer de sons.", "Check your PHONE. How many are in there?", "Regarde ton TÉLÉPHONE. Y en a combien, dedans ?"),
  ("La mascotte pointe la caméra : « YOU ». Un autre cercueil arrive : on est revenu à la première image.", "Yeah. It was YOU. Okay… who's next?", "Ouais. C'était TOI. Bon… à qui le tour ?"),
  ],
  hooks=[("R.I.P. BANDLAB", "R.I.P.", "R.I.P. BandLab.", "Les premiers mots de la vidéo d'origine. Court, et l'image fait le reste."),
         ("WHO DIED? BANDLAB.", "WHO DIED", "Who DIED? …BandLab.", "Une question d'abord. « Qui est MORT ? …BandLab. »")],
  legende="How many songs are in your casket? #bandlab #ripbandlab #bandlabrapper #undergroundrap #rapper",
  mots=["rip bandlab","bandlab not free anymore","bandlab january 22","unreleased songs"],
  savoir="la voix dit que BandLab est vivant : seul le studio (enregistrer, monter) devient payant. Les 112 sons sont inventés, ceux de Lil Puddle.",
  nouveau="l'enquête, la loupe, les coups dans le cercueil, le coupable qui ne sait pas",
  sources=[OFFICIEL, PRIX, STALAK]),

 dict(cle="rap-14-luh-tyler-phone", n=14, titre="Luh Tyler made his hit songs on his phone",
  fil="une porte fermée, « ATLANTIC » : comment un ado qui n'essaie même pas finit derrière ?",
  preuve="@jordanrossx, Luh Tyler « talks about making all his hit songs on his phone », 3 906 160 vues https://www.tiktok.com/@jordanrossx/video/7186438616103636270 ; le même extrait chez @lostsoundentertainment, « how he used bandlab to blow up », 343 129 vues https://www.tiktok.com/@lostsoundentertainment/video/7214197601044860203 (relevé le 28/12).",
  garde="ce qui a fait percer l'extrait : ses hits faits sur son téléphone, avec BandLab. On y ajoute la suite de l'histoire.",
  lecon="pas besoin d'un vrai studio pour commencer. Il faut un téléphone, et que les gens entendent le son.",
  plans=[
  ("Un téléphone minuscule dans la neige. Les mots du titre tombent un par un, « PHONE » en énorme.", "Luh Tyler made his hit songs on his PHONE.", "Luh Tyler a fait ses hits sur son TÉLÉPHONE."),
  ("Il hausse les épaules. « NOT TRYING ».", "And he wasn't even TRYING to be a rapper.", "Et il essayait même PAS d'être rappeur."),
  ("Une grande porte fermée, « ATLANTIC », avec un « ? ». Elle reste fermée jusqu'à la fin.", "So how does he end up on ATLANTIC… at seventeen?", "Alors comment il se retrouve chez ATLANTIC… à dix-sept ans ?"),
  ("Deux potes lui tendent une appli, cachée par un « ? ».", "His friends all rap on this one app. “Try it.”", "Ses potes rappent tous sur la même appli. « Essaie. »"),
  ("Le « ? » tombe : « BANDLAB ». Le téléphone grandit.", "BandLab. Free. He grabs a beat off YouTube, just for fun.", "BandLab. Gratuit. Il prend un beat sur YouTube, juste pour rire."),
  ("Sirène rouge et bleue. « A COP SHOW? »", "But the one that blows up? It samples a COP SHOW.", "Mais celui qui explose ? Il sample une SÉRIE POLICIÈRE."),
  ("« LAW & ORDER PT. 2 ». Le compteur s'affole.", "“Law and Order, Part Two.” THIRTY-THREE million views.", "« Law & Order, Pt. 2 ». TRENTE-TROIS millions de vues."),
  ("La mascotte montre TON téléphone. Trois vraies prises, clac : un vrai montage Stalak. Petit texte : « free to start ».", "You got the same phone. Three takes, stalak.app cuts them on the beat.", "T'as le même téléphone. Trois prises, stalak.app les coupe sur le rythme."),
  ("Des morses en costume font la queue. « WHO DOES HE ASK? » Puis « HIS MOM ».", "Now all the labels want him. So who does he ask? His MOM.", "Maintenant tous les labels le veulent. Alors il demande à qui ? À sa MÈRE."),
  ("Une maman bonhomme de neige montre chaque morse du doigt, l'un après l'autre.", "She says “go with that one”… after EVERY meeting.", "Elle dit « va avec celui-là »… après CHAQUE rendez-vous."),
  ("La porte s'ouvre enfin. Derrière, le petit téléphone dans la neige : c'est la première image, la vidéo boucle.", "He picks Atlantic. Seventeen. And it all started when…", "Il choisit Atlantic. Dix-sept ans. Et tout a commencé quand…"),
  ],
  hooks=[("LUH TYLER MADE HIS HIT SONGS ON HIS PHONE", "ON HIS PHONE", "Luh Tyler made his hit songs… on his PHONE?!", "Presque mot pour mot le titre de la vidéo à 3,9 millions."),
         ("HE GOT SIGNED OFF A FREE APP?!", "FREE APP", "He got signed… off a free APP?!", "Pour ceux qui ne connaissent pas son nom. « Il a signé… grâce à une appli GRATUITE ?! »")],
  legende="No studio. Just a phone. What do you record on? #luhtyler #bandlab #bandlabrapper #floridarap #rapper",
  mots=["luh tyler bandlab","luh tyler how he blew up","rappers who use bandlab","record on phone"],
  savoir="l'extrait date de janvier 2023 et parle de ses hits de l'époque : on ne dit pas qu'il enregistre encore comme ça aujourd'hui. On ne dit jamais qu'il a utilisé Stalak : ce passage parle à celui qui regarde. On ne le dessine pas et on ne passe pas sa musique.",
  nouveau="la porte d'Atlantic, la sirène, les morses en costume qui font la queue, la maman",
  sources=["iPhone et BandLab, beats pris sur YouTube, « Law & Order Pt. 2 » en novembre 2022, 33 millions de vues un an après : NME (13/11/2023) https://www.nme.com/the-cover/luh-tyler-13-11-2023-3535708", "Ses amis lui font essayer BandLab, les labels qui le veulent, Atlantic Records à 17 ans : Rolling Stone (2023) https://www.rollingstone.com/music/music-features/luh-tyler-interview-1234812348/", STALAK]),

 dict(cle="rap-15-hit-in-15-minutes", n=15, titre="He made a hit in 15 minutes (310babii, Soak City)",
  fil="un cadeau fermé et un chronomètre : quelle surprise est arrivée avec son diplôme ?",
  preuve="@310.babii, « Soak City from BandLab to Billboard », 3 988 187 vues https://www.tiktok.com/@310.babii/video/7297099225962138923 (relevé le 28/12).",
  garde="l'ordre de son récit : les 15 à 20 minutes, lui qui saute dans sa chambre, TikTok qui s'emballe, puis le monde entier. La remise de diplôme est notre ajout.",
  lecon="le son n'a pris que 15 minutes. Ce qui l'a fait décoller, c'est le snippet posté derrière.",
  plans=[
  ("Igloo. Un chronomètre géant démarre. Les mots du titre tombent un par un, « 15 MINUTES » en énorme.", "He made a hit in fifteen MINUTES.", "Il a fait un tube en quinze MINUTES."),
  ("Un cadeau fermé, avec un « ? ». Il reste fermé jusqu'à la fin.", "And his high school diploma came with a SURPRISE.", "Et son diplôme du lycée est arrivé avec une SURPRISE."),
  ("« 310BABII » en énorme. Une chambre, un téléphone, une feuille blanche qui s'envole. Le chronomètre file.", "310babii. In his bedroom. No lyrics. He opens BandLab and just GOES.", "310babii. Dans sa chambre. Pas de texte. Il ouvre BandLab et il y VA."),
  ("DING. « 00:00 ». « SOAK CITY ». Puis « IT BLOWS UP, RIGHT? »", "Fifteen minutes, “Soak City” is done. So it blows up, right?", "Quinze minutes, « Soak City » est fini. Donc ça explose, non ?"),
  ("Silence. « NOT YET ». Une case vide qui tremble.", "Not yet. He still has to do the part YOU skip.", "Pas encore. Il lui reste à faire la partie que TU sautes."),
  ("« THE SNIPPET ». Trois vraies prises, clac : un vrai montage Stalak. Petit texte : « free to start ».", "The SNIPPET. Three takes, stalak.app cuts yours on the beat.", "Le SNIPPET. Trois prises, stalak.app coupe le tien sur le rythme."),
  ("Une classe entière de bonshommes de neige danse. Le compteur monte : 300 000.", "His? His classmates turn it into a DANCE. Three hundred thousand videos.", "Le sien ? Ses camarades en font une DANSE. Trois cent mille vidéos."),
  ("Un terrain de foot américain en glace. Une ombre casquée, « WHO? ».", "Then guess who hits it in the END ZONE.", "Et devine qui la fait dans la zone d'EN-BUT."),
  ("« TRAVIS KELCE », avec sa vraie photo si une photo libre existe, sinon son nom en énorme.", "Travis KELCE.", "Travis KELCE."),
  ("La remise des diplômes. Le cadeau s'ouvre : un disque de platine.", "So, graduation day. He gets his diploma… and a PLATINUM plaque.", "Alors, jour de la remise. Il reçoit son diplôme… et un disque de PLATINE."),
  ("La mascotte te pointe du doigt. Le chronomètre repart : c'est la première image, la vidéo boucle.", "Fifteen minutes. How long you been on YOURS? I said…", "Quinze minutes. Et toi, t'es sur le TIEN depuis combien de temps ? J'ai dit…"),
  ],
  hooks=[("HE MADE A HIT IN 15 MINUTES", "15 MINUTES", "He made a hit in fifteen MINUTES?!", "Un chiffre absurde et facile à comprendre, tiré de sa propre vidéo."),
         ("PLATINUM… BEFORE HIS DIPLOMA?!", "PLATINUM", "He went PLATINUM… before he got his diploma?!", "La fin de l'histoire au début. « Disque de PLATINE… avant son diplôme ?! »")],
  legende="15 minutes to make it. How long you been on yours? #310babii #soakcity #bandlab #bandlabrapper #rapper",
  mots=["310babii soak city bandlab","how 310babii blew up","songs made on bandlab","rappers who use bandlab"],
  savoir="on a déjà cité 310babii pendant 7 secondes dans ton premier reel BandLab. Ici c'est l'histoire entière, avec Travis Kelce et la remise de diplôme en plus. La danse vient de ses camarades et d'un pas de danse plus ancien, le Squabble. On ne dit jamais qu'il a utilisé Stalak.",
  nouveau="le cadeau, la classe qui danse, le terrain de foot américain, la remise de diplôme",
  sources=["Chambre, BandLab sur téléphone, improvisé, environ 15 minutes, snippet posté, danse de ses camarades, 304 000 vidéos TikTok, Travis Kelce dans la zone d'en-but : XXL (14/11/2023) https://www.xxlmag.com/310babii-interview-the-break/", "« 15, 20 minutes » et lui qui saute dans sa chambre : ses mots, dans sa vidéo https://www.tiktok.com/@310.babii/video/7297099225962138923", "Disque de platine : https://en.wikipedia.org/wiki/Soak_City_(Do_It) ; remis à sa cérémonie de fin de lycée, en juin 2024 : Complex https://www.complex.com/music/a/cmplxtara-mahadevan/310babii-platinum-plaque-high-school-graduation", STALAK]),
]

def fiche(v, ordre):
    codes, duree = minutages(v["plans"])
    total = sum(mots(p[1]) for p in v["plans"])
    tete = (f"DURÉE : environ {duree} s, en boucle. EN ANGLAIS. La mascotte raconte et fait toutes les voix (la voix D, déjà choisie).\n"
      f"LA VIDÉO QUI A DÉJÀ MARCHÉ : {v['preuve']}\n"
      f"CE QU'ON GARDE D'ELLE : {v['garde']}\n"
      f"LA PHRASE DU DÉBUT : en très gros dès la toute première image. Ensuite elle reste en petit, tout en haut.\n"
      f"SOUS-TITRES : du début à la fin, mot par mot, pile quand elle parle. Le mot fort en jaune.\n"
      f"DYNAMISME : une nouvelle image toutes les 1,5 à 2 secondes. Un seul fil du début à la fin : {v['fil']}.\n"
      f"CE QUE LE RAPPEUR APPREND : {v['lecon']}\n"
      f"OÙ EST STALAK : environ 4 secondes, au milieu. Une révélation arrive après, pour que les gens restent. On ne dit jamais que Stalak enregistre ou remplace BandLab.\n")
    corps = [f"{t} · {i}\nVOIX : « {a} »\n({f})\n" for t, (i, a, f) in zip(codes, v["plans"])]
    pied = (f"À SAVOIR : {v['savoir']}\n"
      "Date et prix BandLab revérifiés la veille de la publication.\n"
      f"DÉCORS : la mascotte 3D, les 3 décors, Lil Puddle et le morse sont déjà validés. Nouveau, à te montrer en image avant de fabriquer : {v['nouveau']}.")
    return {"titre": v["titre"], "serie": f"Questions rap · n° {v['n']}", "slot": ordre, "statut": "script", "tour": 1, "compte": "principal",
      "date": "", "heure": "", "format": "Question rap, mascotte 3D", "duree": f"environ {duree} s ({total} mots)", "accroche": v["hooks"][0][2],
      "hooks": [{"ecran": e, "garde": k == 0, "motChoc": m, "qui": "MASCOTTE", "texte": t, "pourquoi": p} for k, (e, m, t, p) in enumerate(v["hooks"])],
      "script": "\n".join([tete, *corps, pied]), "legende": v["legende"], "motsCles": v["mots"],
      "reseaux": ["TikTok", "Instagram Reels", "YouTube Shorts"],
      "son": "« Sous l'eau », la musique de Stalak, loin derrière la voix. Elle s'ouvre en grand quand les prises se collent. Petits bruitages légers.",
      "credits": "Voix ElevenLabs, comprise dans ton abonnement. La musique est déjà faite. Tout le reste est fait en code : 0 €.",
      "enAttente": f"Série BandLab, à poster en position {ordre} sur 6. Tu la postes toi-même. Rien n'est fabriqué avant ta validation.",
      "sources": v["sources"], "majPar": "marketing", "majLe": MAJ}


# Hors série BandLab : le reel « How to blow up » (film-v), validé le 29/12/2026. D'après @iamalex.prod, https://www.instagram.com/reels/DhcuReaKvbz.
# Traduction et tableau des questions : https://claude.ai/artifact/VUvX9G1bsGrvzSgED6ogLv
BLOW_UP = dict(cle="rap-16-how-to-blow-up", plans=[
  ("", 'How to blow up so STUPIDLY fast that people call you an industry plant, as an independent rapper.', ""),
  ("", "THREE steps, and the last one's the most important.", ""),
  ("", 'Step one, branding. Get a signature OUTFIT, like Central Cee with the Nike Techs.', ""),
  ("", 'Own a COLOR, like Lil Yachty with the red.', ""),
  ("", 'Own an ITEM, like MF DOOM with the mask.', ""),
  ("", 'Just ONE is enough, but the more you have, the better.', ""),
  ("", 'Step two, your SOUND. Mix two GENRES, like Lil Nas X with country and trap.', ""),
  ("", 'Bring a sound from OVERSEAS, like Pop Smoke with UK drill.', ""),
  ("", 'Have a VOICE nobody else has, like Playboi Carti with the baby voice.', ""),
  ("", 'Lastly, step three, a smart RELEASE strategy. Spamming “out now” is not a strategy.', ""),
  ("", 'Post FIVE songs as snippets, on trial reels.', ""),
  ("", 'No time to edit five videos? Film a few takes, stalak.app cuts them on the beat.', ""),
  ("", "The song with the most engagement, that's the one you RELEASE.", ""),
  ("", "Then you run it up, THREE times a day. Once it's out, once a day. And you repeat.", ""),
  ("", 'I know this works, because “Old Town Road” started as a snippet too. NINETEEN weeks at number one.', ""),
  ("", "So if you want to blow up STUPIDLY fast in 2027, comment “SNIPPET”, and I'll send you the LINK.", ""),
])


# Hors série : le reel « Do NOT use the Carti method », validé le 29/12/2026. D'après @sykehelpsartists, https://www.instagram.com/reels/DhdV7x0TWTd.
# Traduction et tableau des questions : https://claude.ai/artifact/PULqYuLpVfaS9p7RdwE4vV
CARTI = dict(cle="rap-20-carti-method", plans=[
  ("", "Do NOT use the Carti method to blow up.", ""),
  ("", "You can't play MYSTERIOUS when nobody knows your name yet.", ""),
  ("", "Use the Tommy Richman method.", ""),
  ("", "One snippet, just him and his friends in the studio, playing a song that wasn't even OUT.", ""),
  ("", "NINE million views in under a week. Then it dropped, straight to number TWO.", ""),
  ("", "So film yourself rapping your song. Here's how you get THIRTY snippets out of it TODAY.", ""),
  ("", "First, drop your song in stalak.app and pick the best part.", ""),
  ("", "Add two or three takes. Your lips sync and the cuts land on the beat, automatically.", ""),
  ("", "Then hit “Make the pack”. One click, THIRTY edits, every one cut different.", ""),
  ("", "Post one a day. That's a whole MONTH.", ""),
  ("", "Comment “SNIPPET”, and I'll send you the LINK.", ""),
])


LIL_BABY = dict(cle="rap-21-lil-baby", plans=[
  ("", "Lil Baby showed independent artists what NOT to do.", ""),
  ("", "His last album did fifty-nine thousand its first week.", ""),
  ("", "In 2022, he did two hundred SIXTEEN.", ""),
  ("", "Three weeks before it dropped, he posted a whiteboard. Seventeen song TITLES.", ""),
  ("", "He's Lil Baby, so he still went number two.", ""),
  ("", "You post a list of titles? NOBODY hears your song.", ""),
  ("", "So don't post the title. Post the best fifteen SECONDS.", ""),
  ("", "Film two or three takes on your phone.", ""),
  ("", "stalak.app syncs your lips and cuts them on the beat.", ""),
  ("", "But one snippet won't save you either.", ""),
  ("", "Same song, new snippet, every day, until ONE of them hits.", ""),
  ("", "Comment “SNIPPET”, and I'll send you the LINK.", ""),
])


JUICE = dict(cle="rap-22-juice-method", plans=[
  ("", "Do NOT use the Lil Baby method. Use the Juice WRLD method.", ""),
  ("", "Lil Baby dropped FOUR mixtapes in one year, with Quality Control behind him.", ""),
  ("", "Do that with no label, and every song is FORGOTTEN in a week.", ""),
  ("", "Juice WRLD put one song on SoundCloud in June 2017.", ""),
  ("", "ELEVEN months later, that same song gets a video.", ""),
  ("", "Two weeks after that, it's on the Hot 100.", ""),
  ("", "So go back to the song you already dropped.", ""),
  ("", "Film new takes, and stalak.app cuts them on the beat, lips synced.", ""),
  ("", "New snippet, old song. Nobody knows it's old.", ""),
  ("", "His went all the way to number TWO. It was Lucid Dreams.", ""),
  ("", "Comment “SNIPPET”, and I'll send you the LINK.", ""),
])
UZI = dict(cle="rap-23-uzi-method", plans=[
  ("", "STEAL Lil Uzi Vert's method to blow up your music.", ""),
  ("", "September 2022. Uzi posts a snippet on TikTok, and the song isn't even OUT.", ""),
  ("", "Nobody can stream it, but HUNDREDS of people are already making videos with it.", ""),
  ("", "And it still doesn't drop. For a whole MONTH.", ""),
  ("", "That's what you steal. The snippet comes BEFORE the song.", ""),
  ("", "Pick the part people would replay.", ""),
  ("", "Film two or three takes, and stalak.app syncs your lips and cuts them on the beat.", ""),
  ("", "Then caption it: should I drop this?", ""),
  ("", "When Uzi finally did? TOP TEN. That was Just Wanna Rock.", ""),
  ("", "Comment “SNIPPET”, and I'll send you the LINK.", ""),
])


if __name__ == "__main__":
    for ordre, v in enumerate(V, 1):
        f = fiche(v, ordre)
        with open(os.path.join(ICI, "fiches", v["cle"] + ".json"), "w", encoding="utf-8") as s:
            json.dump(f, s, ensure_ascii=False, indent=1); s.write("\n")
        c, _ = minutages(v["plans"])
        i = next(k for k, p in enumerate(v["plans"]) if "stalak.app" in p[1])
        print(ordre, v["cle"], "|", f["duree"], "| Stalak à", c[i], "| suivi", len(v["plans"]) - i - 1, "plans")
