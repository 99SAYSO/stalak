#!/usr/bin/env python3
"""Les scripts des vidéos « Questions rap » : une seule source, écrite ici, d'où sortent les fiches de Studio Stalak.

  python3 -I promo/questions-rap/scripts.py        écrit fiches/<id>.json (une par vidéo)

Les textes dits (VOIX) sont ceux que le propriétaire valide dans Studio Stalak : après son accord, on n'y touche plus
sans lui redemander. La question ouvre la vidéo tout de suite, sans « HEY! » (sa remarque du 24/12, 14 h 16).

Depuis le 24/12, 17 h 04, les scripts suivent la façon d'écrire de Tonton du rap (ses vidéos les plus vues), avec nos sujets, nos
mots et nos personnages : réponse surprise dans les 4 premières secondes, un personnage qu'on retrouve et à qui il arrive quelque
chose, un seul fil du début à la fin, une idée fausse qu'on casse vers le milieu, une chute en miroir, puis retour à la question.
Ce qui le fait flopper, donc à éviter : le ton d'école, l'ouverture administrative, trop de chiffres, plus d'une minute.

Depuis le 28/12 (ses 3 premiers reels rap, courbes lues seconde par seconde) : Stalak passe au milieu, en 3 secondes, dit par
l'histoire, et la plus grosse révélation arrive après lui. À la fin, il ne restait qu'une personne sur trois ou quatre.

Les minutages sont calculés : le nombre de mots divisé par DEBIT, la vitesse mesurée sur la plus vue des 8 vidéos rap
étudiées le 24/12 (3,6 M de vues ; les 8 vont de 2,8 à 4,6 mots par seconde). La vraie voix (ElevenLabs, voir voix.py)
les remplace.
"""
import json
import os
import re

ICI = os.path.dirname(os.path.abspath(__file__))
MASCOTTE = "https://claude.ai/artifact/Q9PE1Wq2R89YDRPo1Ln8px"
DEBIT = 3.7  # mots par seconde

MAJ = "2026-12-24T17:15:00Z"

LIL_PUDDLE = "Lil Puddle, un bonhomme de neige rappeur, chaîne en or trop grande, qui fond à chaque mauvais coup"
MISTER_TWENTY = "Mister Twenty, son manager, un pingouin en costume qui prend toujours 20 %"
LE_MORSE = "le patron du label, un morse en manteau de fourrure"

TETE = """DURÉE : environ {duree} s, en boucle. EN ANGLAIS. La mascotte raconte et fait toutes les voix (la voix D, déjà choisie).
LA RECETTE DE TONTON : la question tout de suite, la réponse surprise dans les 4 premières secondes, un personnage qu'on retrouve d'une vidéo à l'autre, une idée fausse qu'on casse, une chute en miroir, puis retour à la question.
PERSONNAGES INVENTÉS : {personnages}.
LA QUESTION : en très gros dès la toute première image. Ensuite elle reste en petit, tout en haut.
SOUS-TITRES : du début à la fin, mot par mot, pile quand elle parle. Le mot fort en jaune.
DYNAMISME : une nouvelle image toutes les 1,5 à 2 secondes. Un seul fil du début à la fin : {forme}.
CE QUE LE RAPPEUR APPREND : {lecon}
OÙ EST STALAK : {stalak}
"""

PIED = """
POURQUOI CE SUJET : {pourquoi}
À SAVOIR : {savoir}
DÉCORS : la mascotte 3D et les 3 décors sont déjà validés, """ + MASCOTTE + """. Nouveau, à te montrer en image avant de fabriquer : {nouveau}."""

# Les textes autour du script de la première vidéo, validée avant la recette : on n'y touche plus.
TETE_A = """DURÉE : environ {duree} s, en boucle. EN ANGLAIS, la mascotte parle seule (voix ElevenLabs).
LA QUESTION : en très gros dès la toute première image. Ensuite elle reste en petit, tout en haut, jusqu'à la réponse.
SOUS-TITRES : du début à la fin, mot par mot, pile quand elle parle. Le mot fort en jaune.
DYNAMISME : une nouvelle image toutes les 2 à 3 secondes (zoom, décor qui change, objet qui se transforme). Une seule forme du début à la fin : {forme}.
CE QUE LE RAPPEUR APPREND : {lecon}
OÙ EST STALAK : {stalak}
"""

PIED_A = """
POURQUOI CE SUJET : {pourquoi}
À SAVOIR : {savoir}
PERSONNAGE ET DÉCORS : la mascotte 3D et les 3 décors sont déjà validés, """ + MASCOTTE + """. Nouveau, à te montrer en image avant de fabriquer : {nouveau}."""

VIDEOS = {
    "rap-01-actually-rich": {
        "titre": "Are rappers actually rich? (Drake et ses bijoux empruntés)",
        "numero": 1,
        "forme": "la chaîne en or",
        "lecon": "on surveille qui prend dans sa poche, et le gros chèque du label est une avance, pas un cadeau. Ce qui paie vraiment, ce sont de vrais fans.",
        "stalak": "6 secondes, vers la fin, comme l'outil de la mascotte. Aucun « télécharge l'appli ».",
        "plans": [
            ("Igloo, la nuit. La question remplit l'écran. La mascotte surgit tout près, une énorme chaîne en or autour du cou.",
             "Are rappers actually rich?", "Les rappeurs sont-ils vraiment riches ?"),
            ("Elle est assise comme un roi à une table pleine d'or : un clin d'œil à la pochette de « Take Care » (on ne montre ni la pochette ni le visage de Drake). Trois zooms secs : la chaîne, la montre, la table.",
             "Look at Drake on the Take Care cover. Gold chain. Rolex. Looks like a king.", "Regarde Drake sur la pochette de Take Care. Chaîne en or. Rolex. On dirait un roi."),
            ("Une étiquette géante « BORROWED » tombe sur la chaîne. La table se vide d'un coup. Un compteur rouge descend jusqu'à −$7,000,000. Petit texte : « Drake, livestream, Dec. 16, 2026 ».",
             "The jewelry? Borrowed. He was seven million dollars in debt.", "Les bijoux ? Empruntés. Il avait sept millions de dollars de dette."),
            ("Banquise. La mascotte s'admire dans un miroir en glace. Derrière elle, des mains « MANAGEMENT » et « LABELS » décrochent la chaîne, maillon par maillon. Elle ne voit rien.",
             "How? Management, labels, people taking his bread… and he didn't even notice. He said it himself.", "Comment ? Ses managers, ses labels, des gens qui prenaient son argent… et il n'a rien vu. C'est lui qui le dit."),
            ("Le dernier maillon tombe et devient un gros chèque. Un nœud de cadeau se pose dessus, puis éclate : « GIFT » devient « ADVANCE ». À chaque note de musique qui passe, une corde tire le chèque vers la porte du label.",
             "And that big label check? Not a gift. It's an advance. They take it back from your songs first.", "Et le gros chèque du label ? Pas un cadeau. C'est une avance. Ils se remboursent d'abord sur tes sons."),
            ("Montagne, grand soleil. Le chèque se froisse en boule, la boule s'ouvre : c'est un CD.",
             "So who really gets paid? Nipsey Hussle.", "Alors qui est vraiment payé ? Nipsey Hussle."),
            ("Le CD devient un mur de mille CD, étiquette « $100 ». Le soleil traverse le ciel d'un coup et le compteur monte à $100,000. Petit texte : « Crenshaw, 2013 · Jay-Z's label bought 100 of them ».",
             "His mixtape was free online. But he sold a thousand copies at a hundred bucks each. A hundred thousand dollars… in about a day.", "Sa mixtape était gratuite en ligne. Mais il en a vendu mille exemplaires à cent dollars. Cent mille dollars… en une journée à peu près."),
            ("Un mur de boutons « play » fond. À sa place, une petite foule de bonshommes de neige saute, téléphones allumés.",
             "He didn't need millions of streams. He needed real fans.", "Il n'avait pas besoin de millions de streams. Il avait besoin de vrais fans."),
            ("La caméra vole au-dessus de la foule, la mascotte court devant.",
             "And fans come from seeing you. Again and again.", "Et les fans, ça vient à force de te voir. Encore et encore."),
            ("Igloo. Trois téléphones de la foule montrent trois vraies prises. Clac : elles deviennent un vrai montage Stalak, qui change d'image sur chaque temps. Le logo et « stalak.app » arrivent, puis le calendrier tourne : DAY 1, DAY 2, DAY 3.",
             "So I film my song three times, stalak.app cuts it on the beat, and I post a new one every day.", "Alors je filme ma chanson trois fois, stalak.app la monte sur le rythme, et j'en poste une nouvelle chaque jour."),
            ("La foule porte la mascotte. La chaîne revient à son cou, avec l'étiquette « BORROWED » : elle la voit et la cache derrière son dos.",
             "So who's rich? The ones with real fans. The rest are just borrowing the chain.", "Alors qui est riche ? Ceux qui ont de vrais fans. Les autres empruntent juste la chaîne."),
            ("Elle plonge vers la caméra, la question revient en énorme : c'est exactement la première image, la vidéo boucle.",
             "So next time somebody asks you…", "Alors la prochaine fois qu'on te demande…"),
        ],
        "hooks": [
            ("ARE RAPPERS ACTUALLY RICH?", True, "ACTUALLY RICH", "Are rappers actually rich?",
             "Ton exemple, mot pour mot. Tout le monde a un avis, donc tout le monde veut la réponse. « Les rappeurs sont-ils vraiment riches ? »"),
            ("HOW WAS DRAKE $7 MILLION IN DEBT?!", False, "$7 MILLION", "How was Drake… seven million dollars in DEBT?!",
             "Le plus surprenant : un nom énorme et un chiffre qu'on n'attend pas. Inspiré de ton image « Contre-intuitif », n° 3 (avoir l'air d'avancer, ce n'est pas avancer). « Comment Drake a pu avoir sept millions de dollars de DETTE ?! »"),
            ("CAN A BIG CHECK KEEP YOU BROKE?!", False, "BROKE", "Can a big check… keep you BROKE?!",
             "Inspiré de ton image « Warning », n° 4 (ton avantage d'aujourd'hui peut te ralentir demain). « Un gros chèque peut te garder PAUVRE ?! »"),
        ],
        "legende": "Drake said it himself: $7M in debt when Take Care dropped. So… big check or real fans? #rapper #hiphop #musicbusiness #drake #nipseyhussle",
        "motsCles": ["are rappers rich", "record deal advance", "Drake Take Care debt", "Nipsey Hussle $100 mixtape", "music business"],
        "pourquoi": "c'est ton exemple, et l'argent des rappeurs marche très fort sur TikTok : « how rappers go broke » 680 954 vues, « Most rappers are rich on camera, but broke in reality » 456 152, et cette histoire de Drake, toute fraîche, 282 820 vues en une semaine (vérifié le 24/12).",
        "savoir": "Drake parle de l'époque de « Take Care » (2011), pas d'aujourd'hui. C'est lui qui accuse ses managers et ses labels de l'époque : la voix reprend ses mots et on ne nomme personne.",
        "nouveau": "la chaîne et la table en or, le miroir en glace, le public en bonshommes de neige",
        "sources": [
            "Drake, « When Take Care came out, I was $7 million in debt », « I borrowed all this jewelry », et la raison qu'il donne, « because of management, labels at the time », « people taking bread from me » sans le remarquer, dit dans son live du 16/12/2026 : Complex (17/12/2026) https://www.complex.com/music/a/tracewilliamcowen/drake-7-million-debt-take-care ; HotNewHipHop https://www.hotnewhiphop.com/1018490-drake-debt-take-care-adin-ross-jewelry ; Revolt https://www.revolt.tv/article/drake-christmas-livestream-biggest-moments-future-7-million-debt",
            "Pendentif en or et Rolex portés sur la pochette : Complex https://www.complex.com/style/a/backwoodsaltar/drake-take-care-jewelry-auction",
            "Une avance se rembourse sur les royalties, pas de la poche de l'artiste : DJBooth (30/07/2020) https://djbooth.net/features/2020-07-30-kreayshawn-contracts-recoupments-record-labels",
            "Nipsey Hussle, « Crenshaw » (8/10/2013) : gratuit en ligne, 1 000 exemplaires à 100 $, vendus en moins de 24 h, soit 100 000 $, dont 100 achetés par Roc Nation, le label de Jay-Z : https://en.wikipedia.org/wiki/Crenshaw_(mixtape) (cite MTV, XXL et The Fader)",
            "Stalak : prises calées et coupées sur le rythme, « Shuffle » donne un nouveau montage à chaque fois (src/app.js et site_src/llms.txt, relus le 24/12).",
        ],
    },
    "rap-04-gold-record": {
        "titre": "How much does a gold record pay? (Lil Puddle fond à chaque main)",
        "numero": 2,
        "personnages": f"{LIL_PUDDLE} ; {MISTER_TWENTY} ; {LE_MORSE}",
        "forme": "l'argent qui passe de main en main, et Lil Puddle qui fond avec lui",
        "lecon": "un disque d'or ne paie pas, il se demande et il se paie. Et sur l'argent des streams, le rappeur d'un gros label touche 23 %, dont on retire encore l'avance, le manager et les impôts.",
        "stalak": "5 secondes, vers la fin, juste après « personne n'appuie sur play pour un son dont il ne sait pas qu'il existe ». Aucun « télécharge l'appli ».",
        "plans": [
            ("Igloo. La question remplit l'écran. La mascotte plonge vers toi et croque un énorme disque d'or, comme une médaille.",
             "How much does a gold record pay?", "Ça rapporte combien, un disque d'or ?"),
            ("Crac : c'est une pièce en chocolat, vide. Un « $0 » géant claque, puis une étiquette de prix tombe sur le disque.",
             "Zero. It actually COSTS money.", "Zéro. En fait, ça COÛTE de l'argent."),
            ("Arrêt sur image, présentation façon film : Lil Puddle et sa chaîne trop grande. Trois zooms secs, un par mot.",
             "This is Lil Puddle. Rapper. Snowman. Big dreams.", "Voici Lil Puddle. Rappeur. Bonhomme de neige. Grands rêves."),
            ("Montagne. Un compteur géant en glace s'affole jusqu'à 75,000,000. Petit texte : « RIAA: 150 streams = 1 sale, gold = 500,000 ».",
             "To go gold in America, one song needs seventy-five million streams.", "Pour être disque d'or aux États-Unis, une chanson doit faire soixante-quinze millions de streams."),
            ("Le compteur crache une montagne de billets. Lil Puddle gonfle de fierté, énorme, lunettes de soleil. Petit texte : « about $0.004 a stream ».",
             "That pays about three hundred thousand dollars. He goes, “I'm RICH!”", "Ça rapporte à peu près trois cent mille dollars. Il fait : « Je suis RICHE ! »"),
            ("La musique se coupe. Une ombre immense le recouvre.",
             "…For about four seconds.", "…Pendant quatre secondes à peu près."),
            ("Le morse en manteau de fourrure casse un dollar de glace en deux : « 77¢ » pour lui, « 23¢ » pour Lil Puddle, qui perd d'un coup sa plus grosse boule. Petit texte : « average new major deal, 2021 ».",
             "The label shows up first. Out of every dollar, it keeps seventy-seven cents.", "Le label arrive en premier. Sur chaque dollar, il garde soixante-dix-sept centimes."),
            ("Le morse tire sur une corde accrochée aux billets qui restent. Deuxième boule en moins : il ne reste que la tête.",
             "Then it takes back the advance it gave him.", "Ensuite il reprend l'avance qu'il lui avait donnée."),
            ("Mister Twenty découpe sa part comme un gâteau. Puis un sèche-cheveux géant marqué « TAXES » finit le travail. Petit texte : « usually 15 to 20% ».",
             "Then his manager, Mister Twenty, wants… twenty percent. Then taxes.", "Puis son manager, Mister Twenty, veut… vingt pour cent. Puis les impôts."),
            ("Il ne reste qu'une flaque, avec une carotte, une chaîne en or et deux yeux qui clignent.",
             "And now you know why they call him Lil Puddle.", "Et maintenant tu sais pourquoi on l'appelle Lil Puddle (petite flaque)."),
            ("La flaque tend une main vers le disque d'or accroché au mur. Un tiroir-caisse en jaillit : cling.",
             "But the shiny plaque is free, right? Nope!", "Mais la belle plaque qui brille est gratuite, non ? Eh non !"),
            ("Trois coups de tampon, trois images : « ASK », « CHECK », « FRAME ». À chaque fois, une pièce quitte la flaque. Petit texte : « RIAA: certifications are not automatic ».",
             "Somebody has to ask for it, pay to get the streams checked, then pay for the frame.", "Il faut que quelqu'un la demande, paie pour faire vérifier les streams, puis paie le cadre."),
            ("Une foule de bonshommes de neige se colle devant le disque, qui se transforme en gros bouton « play ».",
             "So why does everybody want one? Because it proves people pressed play.", "Alors pourquoi tout le monde en veut un ? Parce que ça prouve que des gens ont appuyé sur play."),
            ("La neige recouvre le bouton. Plus personne.",
             "And nobody presses play on a song they don't know exists.", "Et personne n'appuie sur play pour un son dont il ne sait pas qu'il existe."),
            ("La mascotte essuie la neige : derrière, trois téléphones avec trois vraies prises. Clac : un vrai montage Stalak, qui change d'image sur chaque temps. Le logo et « stalak.app » arrivent.",
             "So I film mine three times, stalak.app cuts it on the beat, and I post it.", "Alors je filme la mienne trois fois, stalak.app la monte sur le rythme, et je la poste."),
            ("Elle tient le disque d'une main, la facture de l'autre. La facture se déroule jusqu'au sol.",
             "So gold doesn't pay you. YOU pay for gold.", "Donc l'or ne te paie pas. C'est TOI qui paies l'or."),
            ("Lil Puddle, regelé, passe tout fier avec son disque autour du cou. La mascotte plonge et croque dedans : la question revient, c'est exactement la première image, la vidéo boucle.",
             "And next time a rapper shows you his plaque, ask him…", "Et la prochaine fois qu'un rappeur te montre sa plaque, demande-lui…"),
        ],
        "hooks": [
            ("HOW MUCH DOES A GOLD RECORD PAY?", True, "GOLD RECORD", "How much does a gold record pay?",
             "Tout le monde croit connaître la réponse, et elle est fausse : zéro. « Ça rapporte combien, un disque d'or ? »"),
            ("75 MILLION STREAMS AND YOU STILL OWE MONEY?!", False, "STILL OWE", "Seventy-five million streams… and you still OWE money?!",
             "Le plus choc : un chiffre énorme, et l'inverse de ce qu'on attend. « Soixante-quinze millions de streams… et tu DOIS encore de l'argent ?! »"),
            ("WHO GETS THE MONEY FROM A HIT SONG?", False, "THE MONEY", "Who really gets the money from a hit song?",
             "Plus large : marche même pour ceux qui ne savent pas ce qu'est un disque d'or. « Qui touche vraiment l'argent d'un tube ? »"),
        ],
        "legende": "Gold doesn't pay you. You pay for gold. Would you still hang it on your wall? #goldrecord #musicbusiness #rapper #hiphop #independentartist",
        "motsCles": ["how much does a gold record pay", "gold record worth", "75 million streams money", "record label percentage", "music business"],
        "pourquoi": "chez Tonton du rap, la vidéo sur le disque d'or est la plus vue de toutes : 154 300 vues sur TikTok et 283 000 sur Instagram (vérifié le 24/12). On prend le sujet, pas son texte : les chiffres sont ceux des États-Unis et la chute est à nous.",
        "savoir": "les montants sont arrondis. 300 000 $, c'est ce que rapportent 75 millions de streams au tarif moyen de Spotify, pour tous ceux qui ont des droits sur le son. 23 % est la part moyenne d'un artiste dans un nouveau contrat de gros label en 2021 (enquête officielle au Royaume-Uni) : un rappeur sans label garde bien plus. C'est écrit en petit à l'écran.",
        "nouveau": "Lil Puddle (énorme, normal, puis flaque), Mister Twenty, le morse, le disque d'or en chocolat",
        "sources": [
            "Disque d'or aux États-Unis : 500 000 unités, 150 streams = 1 unité, donc 75 millions de streams : règlement de la RIAA https://www.riaa.com/wp-content/uploads/2023/09/DIGITAL-SINGLE-AWARD-RIAA-AND-GRF-CERTIFICATION-AUDIT-REQUIREMENTS96.pdf",
            "« Certifications are not automatic » : le label demande, un cabinet indépendant vérifie, il y a des frais par titre et la plaque s'achète chez un encadreur agréé : RIAA https://www.riaa.com/?p=495",
            "Environ 0,003 à 0,005 $ par stream sur Spotify, 4 370 $ le million, versés à ceux qui ont les droits : TuneCore https://tunecore.com/guides/how-much-does-spotify-pay",
            "Part moyenne de l'artiste dans les nouveaux contrats des majors : 19,7 % en 2012, 23,3 % en 2021 : autorité de la concurrence britannique (CMA) https://www.gov.uk/government/publications/music-and-streaming-market-study-final-report/executive-summary",
            "Une avance se rembourse sur les royalties de l'artiste : DJBooth https://djbooth.net/features/2020-07-30-kreayshawn-contracts-recoupments-record-labels",
            "Un manager prend en général 15 à 20 % : Sonicbids https://blog.sonicbids.com/understanding-artist-management-agreements-part-3-how-are-managers-paid-and-how-much",
        ],
    },
    "rap-05-manager": {
        "titre": "What does a rap manager actually do? (Mister Twenty dit non)",
        "numero": 3,
        "slot": 4,
        "personnages": f"{LIL_PUDDLE} ; {MISTER_TWENTY}",
        "forme": "une petite boule de neige qui finit par tout emporter",
        "lecon": "un manager refuse les petits plans et va chercher les gros, contre 15 à 20 % de ce que tu gagnes. Tant que ça ne bouge pas encore, le manager, c'est toi.",
        "stalak": "5 secondes, dans la deuxième moitié : c'est ce qui fait rouler la boule. Aucun « télécharge l'appli ».",
        "plans": [
            ("Igloo. La question remplit l'écran. La mascotte sort la tête d'une montagne de téléphones qui sonnent tous en même temps.",
             "What does a rap manager actually do?", "Il fait quoi en vrai, un manager de rap ?"),
            ("Mister Twenty tombe du plafond et tamponne « NO » en plein sur l'écran. Puis il se coupe une part de gâteau : « 20% ». Petit texte : « usually 15 to 20% ».",
             "Mostly? He says NO. And he takes twenty percent for it.", "Surtout ? Il dit NON. Et il prend vingt pour cent pour ça."),
            ("Un téléphone se détache du tas : c'est la première offre de Lil Puddle. Un chapeau d'anniversaire lui tombe sur la tête, étiquette « $200 ». Petit texte : « example ».",
             "Lil Puddle just got his first offer. Two hundred bucks to rap at a kid's birthday.", "Lil Puddle vient de recevoir sa première offre. Deux cents dollars pour rapper à l'anniversaire d'un gamin."),
            ("Confettis, « YES! ». Le pingouin lui remonte l'écharpe sur la bouche. « NO ».",
             "Lil Puddle says YES! His manager, Mister Twenty, says… no.", "Lil Puddle dit OUI ! Son manager, Mister Twenty, dit… non."),
            ("Un seul coup de fil. Les ballons s'envolent comme un rideau : derrière, une scène de festival immense. L'étiquette tourne : « $5,000 ».",
             "He makes one call. Same song… but now it's a festival. Five thousand.", "Il passe un coup de fil. Même chanson… mais maintenant c'est un festival. Cinq mille."),
            ("Cinq liasses sur la table : une glisse vers le pingouin, quatre vers Lil Puddle, qui gonfle de fierté.",
             "Puddle pays him a thousand, and still goes home with four.", "Puddle lui en donne mille, et il rentre quand même avec quatre mille."),
            ("Le bureau du pingouin : les petites enveloppes partent à la poubelle, clac, clac, clac. Il n'en garde qu'une, en or.",
             "That's the job. Kill the small stuff, chase the big stuff.", "C'est ça, le métier. Jeter les petits plans, courir après les gros."),
            ("Dehors, vingt bonshommes de neige font la queue devant sa porte. La porte claque, la neige du toit leur tombe dessus.",
             "So everybody needs a manager, right? Wrong!", "Donc tout le monde a besoin d'un manager, non ? Faux !"),
            ("Une calculatrice en glace : « 20% × 0 = 0 ». Puis un téléphone : dix messages envoyés, dix fois « seen ».",
             "Twenty percent of zero… is zero. That's why they don't answer your DMs.", "Vingt pour cent de zéro… ça fait zéro. C'est pour ça qu'ils ne répondent pas à tes messages."),
            ("Montagne. Une petite boule de neige attend tout en haut. Le pingouin passe devant sans la voir. Plus loin, il pousse une boule énorme qui roule déjà.",
             "A manager doesn't make the snowball. He pushes it down the hill.", "Un manager ne fabrique pas la boule de neige. Il la pousse dans la pente."),
            ("La mascotte enfile la cravate du pingouin, beaucoup trop grande, et s'appuie contre la petite boule.",
             "So until it's rolling, the manager is YOU.", "Alors tant qu'elle ne roule pas, le manager, c'est TOI."),
            ("La boule démarre. Dessus, trois vraies prises se collent, clac, en un vrai montage Stalak. Le logo et « stalak.app » arrivent. À chaque tour elle grossit : DAY 1, DAY 2, DAY 3.",
             "Film your song three times, let stalak.app cut it on the beat, and post a new one every day.", "Filme ta chanson trois fois, laisse stalak.app la monter sur le rythme, et postes-en une nouvelle chaque jour."),
            ("La boule est géante. Un téléphone sonne, puis dix, puis toute la montagne.",
             "Then one day, the phone rings. And THAT'S when you need somebody to say no.", "Et un jour, le téléphone sonne. Et c'est LÀ que tu as besoin de quelqu'un qui dit non."),
            ("La boule avale le pingouin qui passait par là. Il ressort la tête et tend sa carte de visite.",
             "So don't go find a manager. Get so busy one finds YOU.", "Alors ne cherche pas un manager. Sois tellement occupé que c'est lui qui TE trouve."),
            ("Les téléphones s'entassent sur la mascotte : la question revient, c'est exactement la première image, la vidéo boucle.",
             "And when he does, ask him…", "Et quand il arrive, demande-lui…"),
        ],
        "hooks": [
            ("WHAT DOES A RAP MANAGER ACTUALLY DO?", True, "ACTUALLY DO", "What does a rap manager actually do?",
             "Un mot que tout le monde emploie sans savoir. Et la réponse surprend : il dit non. « Il fait quoi en vrai, un manager de rap ? »"),
            ("WHY WON'T MANAGERS ANSWER YOUR DMS?!", False, "YOUR DMS", "Why won't managers answer your DMs?!",
             "Une galère que beaucoup ont vécue, avec la réponse en une phrase : vingt pour cent de zéro, c'est zéro. « Pourquoi les managers ne répondent pas à tes messages ?! »"),
            ("DO YOU NEED A MANAGER TO BLOW UP?", False, "NEED", "Do you even NEED a manager to blow up?",
             "Parle direct au rappeur qui en cherche un, et fait débattre en commentaire. « Il te FAUT un manager pour percer ? »"),
        ],
        "legende": "20% of zero is zero. Do you have a manager, or is it still you? #musicmanager #rapper #musicbusiness #independentartist #hiphop",
        "motsCles": ["what does a music manager do", "rap manager percentage", "how to get a manager as a rapper", "independent artist", "music business"],
        "pourquoi": "chez Tonton du rap, « à quoi sert un manager » est la vidéo la plus vue sur TikTok : 190 000 vues, plus 83 500 sur Instagram (vérifié le 24/12). On prend le sujet, pas son texte : l'histoire, les chiffres et la boule de neige sont à nous.",
        "savoir": "les 200 $ et les 5 000 $ sont un exemple, et c'est écrit à l'écran. Un manager prend en général 15 à 20 %. Il fait aussi le planning, l'équipe et les contrats : la vidéo garde le plus parlant.",
        "nouveau": "Lil Puddle, Mister Twenty, la montagne de téléphones, la boule de neige géante",
        "sources": [
            "Un manager prend en général 15 à 20 % : Sonicbids https://blog.sonicbids.com/understanding-artist-management-agreements-part-3-how-are-managers-paid-and-how-much ; 10 à 20 %, et la liste de ce qu'il fait : Splice https://splice.com/blog/?p=7727",
            "Stalak : prises calées et coupées sur le rythme, « Shuffle » donne un nouveau montage à chaque fois (src/app.js et site_src/llms.txt, relus le 24/12).",
        ],
    },
    "rap-06-own-label": {
        "titre": "How do you start your own rap label? (Lil Puddle et Master P)",
        "numero": 4,
        "slot": 5,
        "personnages": f"{LIL_PUDDLE} ; {LE_MORSE}",
        "forme": "les quatre blocs de glace d'un label, dont un qui fond tous les jours",
        "lecon": "monter son label coûte quelques centaines de dollars : un nom libre, une société, un distributeur. Le vrai travail, c'est de faire voir ses sons tous les jours.",
        "stalak": "5 secondes, dans la deuxième moitié : c'est l'équipe vidéo du label. Aucun « télécharge l'appli ».",
        "plans": [
            ("Igloo transformé en bureau de patron. La question remplit l'écran. La mascotte tourne dans un fauteuil géant en glace, les pieds sur le bureau.",
             "How do you start your own rap label?", "Comment tu montes ton propre label de rap ?"),
            ("Elle colle une pancarte « MY LABEL » sur la porte et pose deux billets dessus.",
             "With a name… and a couple hundred bucks.", "Avec un nom… et dans les deux cents dollars."),
            ("Banquise. Le morse pousse Lil Puddle dehors, son carton dans les bras. Il glisse sur les fesses, se relève, remet sa chaîne.",
             "Lil Puddle's label just kicked him out. So he goes, “Fine. I'll be the boss.”", "Le label de Lil Puddle vient de le virer. Alors il fait : « OK. C'est moi le patron. »"),
            ("Trois pancartes tamponnées « TAKEN », puis « PUDDLE RECORDS » s'allume.",
             "Step one, a name nobody took.", "Étape un, un nom que personne n'a pris."),
            ("Une carte des États-Unis en glace, une étiquette de prix par État, de « $35 » (Montana) à « $500 » (Massachusetts). Petit texte : « LLC filing fee · some states also charge every year ».",
             "Step two, make it a company. Thirty-five to five hundred dollars, depends on your state.", "Étape deux, en faire une société. De trente-cinq à cinq cents dollars, ça dépend de ton État."),
            ("Une chanson, boule de neige avec une note dedans, file dans un toboggan et ressort sur cent téléphones. Dessous : « PUDDLE RECORDS ». Petit texte : « 2026 price ».",
             "Step three, a distributor. That puts your songs on Spotify, under YOUR label's name. About forty-five bucks a year.", "Étape trois, un distributeur. C'est lui qui met tes sons sur Spotify, au nom de TON label. À peu près quarante-cinq dollars par an."),
            ("Une plaque « CEO » en or tombe sur son bureau. Il gonfle de fierté.",
             "Boom. CEO.", "Boum. PDG."),
            ("Il appelle. Ça sonne… dans sa propre poche. La caméra recule : tous les bureaux sont vides, avec une caméra, une calculatrice et un balai qui l'attendent.",
             "Day one, he calls his team. Nobody picks up… 'cause he IS the team.", "Premier jour, il appelle son équipe. Personne ne décroche… parce que l'équipe, c'est LUI."),
            ("La pancarte tombe. Derrière, quatre gros blocs de glace s'allument un par un : un billet, un cadenas, une fusée, un œil.",
             "See, a label isn't a logo. It's four jobs. Pay for the song. Protect it. Put it out. And make people see it.", "Tu vois, un label, ce n'est pas un logo. C'est quatre métiers. Payer le son. Le protéger. Le sortir. Et le faire voir."),
            ("Trois blocs restent gelés. Le quatrième, l'œil, fond au soleil : il faut le refaire chaque matin.",
             "The first three, you do once per song. The last one? Every single day.", "Les trois premiers, tu les fais une fois par son. Le dernier ? Tous les jours."),
            ("La mascotte plante trois téléphones à la place du bloc : trois vraies prises, clac, un vrai montage Stalak. Le logo et « stalak.app » arrivent, le bloc regèle.",
             "So I film my song three times, stalak.app cuts it on the beat… and that's my video team.", "Alors je filme ma chanson trois fois, stalak.app la monte sur le rythme… et voilà mon équipe vidéo."),
            ("Montagne, grand soleil. Une toute petite boutique de disques, dix mille dollars en pièces sur le comptoir. Petit texte : « Richmond, California ». On ne montre pas Master P.",
             "Master P started with ten thousand dollars and a little record store.", "Master P a commencé avec dix mille dollars et une petite boutique de disques."),
            ("La boutique pousse et devient une tour. Au mur, un classement : « 9. THE ROLLING STONES », « 10. MASTER P ». Petit texte : « Forbes Top 40, 1998 ».",
             "In ninety-eight, Forbes had him tenth on its list of top-paid entertainers. One spot behind the Rolling Stones.", "En quatre-vingt-dix-huit, Forbes le classe dixième artiste le mieux payé. Juste derrière les Rolling Stones."),
            ("Lil Puddle, une couronne sur la tête, s'apporte un café à lui-même.",
             "So congrats, now you're your own boss. And your own intern.", "Alors bravo, maintenant tu es ton propre patron. Et ton propre stagiaire."),
            ("La mascotte lui pique le fauteuil et tourne : la question revient, c'est exactement la première image, la vidéo boucle.",
             "And when they ask you…", "Et quand on te demande…"),
        ],
        "hooks": [
            ("HOW DO YOU START YOUR OWN RAP LABEL?", True, "YOUR OWN RAP LABEL", "How do you start your own rap label?",
             "Une question pratique : c'est ce que les gens enregistrent pour plus tard. « Comment tu montes ton propre label de rap ? »"),
            ("CAN YOU START A RAP LABEL WITH $200?!", False, "$200", "Can you start a rap label… with two hundred bucks?!",
             "Un tout petit chiffre pour une chose qui a l'air énorme. « Tu peux monter un label de rap… avec deux cents dollars ?! »"),
            ("WHAT CAN A LABEL DO THAT YOU CAN'T?", False, "YOU CAN'T", "What can a label do… that YOU can't?",
             "Fait débattre ceux qui veulent signer et ceux qui ne veulent pas. « Qu'est-ce qu'un label sait faire… que TOI tu ne sais pas faire ? »"),
        ],
        "legende": "What would you call your label? Tell me before somebody takes it. #independentartist #recordlabel #musicbusiness #rapper #masterp",
        "motsCles": ["how to start a record label", "start a rap label", "independent label cost", "Master P No Limit", "music distributor"],
        "pourquoi": "chez Tonton du rap, « monter son propre label » est la vidéo que les gens enregistrent le plus : 5,6 % des vues, sur 44 500 (vérifié le 24/12). On prend le sujet, pas son texte : les étapes et les prix sont ceux des États-Unis, et l'histoire vraie de Master P est à nous.",
        "savoir": "les prix changent selon l'État, et certains demandent aussi une taxe chaque année (800 $ en Californie) : c'est écrit à l'écran. La vidéo donne les grandes étapes, pas un conseil juridique.",
        "nouveau": "Lil Puddle, le morse, le bureau de patron, les quatre blocs de glace, la boutique de disques",
        "sources": [
            "Créer une société (LLC) : de 35 $ (Montana) à 500 $ (Massachusetts), le plus souvent 50 à 200 $ ; au moins 800 $ de taxe par an en Californie : Nolo https://www.nolo.com/legal-encyclopedia/how-much-does-it-cost-to-form-an-llc.html",
            "Distributeur avec le nom de ton label : formule Musician Plus de DistroKid, 44,99 $ par an (la moins chère, 24,99 $, ne permet pas de choisir le nom du label) : https://distrokid.com/es/pricing/",
            "Master P : 10 000 $ touchés après la mort de son grand-père, puis une boutique de disques, No Limit, à Richmond en Californie : https://en.wikipedia.org/wiki/Master_P",
            "Forbes Top 40 de 1998 : les Rolling Stones neuvièmes, Master P dixième : https://en.wikipedia.org/wiki/Forbes_Top_40 ; dixième aussi d'après https://www.encyclopedia.com/education/news-wires-white-papers-and-books/master-p-1970",
        ],
    },
    "rap-02-one-song-470-times": {
        "titre": "Why did he post one song 470 times? (SAINT KID et Lil Nas X)",
        "numero": 5,
        "slot": 1,
        "tour": 2,
        "date": "2026-12-29",
        "heure": "1 h 00",
        "enAttente": "Heure proposée le 28/12 : 1 h du matin à Paris, 19 h à New York. Version 2, corrigée avec tes stats. Rien n'est fabriqué ni publié sans ton accord.",
        "majLe": "2026-12-28T11:41:00Z",
        "personnages": f"{LIL_PUDDLE}. SAINT KID et Lil Nas X sont vrais : on dit leur nom, on ne les dessine pas",
        "forme": "la boule de neige, qui est la chanson",
        "lecon": "vingt posts sans vues ne veulent pas dire que la chanson est mauvaise. On garde la chanson, on change la vidéo.",
        "stalak": "3 secondes, au milieu au lieu de la fin (tes stats du 28/12 : il ne reste qu'une personne sur trois ou quatre quand la voix dit « stalak.app » à la fin). La grosse révélation, les 7 millions, arrive après. Aucun « télécharge l'appli ».",
        "plans": [
            ("Montagne, la nuit. Un mur géant de 470 téléphones, tous avec la même note de musique. La question remplit l'écran. La mascotte, toute petite devant, se retourne d'un coup vers toi, une boule de neige à la main avec la même note dedans.",
             "Why did this kid post ONE song… four hundred and seventy times?!", "Pourquoi ce gars a posté UNE chanson… quatre cent soixante-dix fois ?!"),
            ("Le mur s'éteint d'un coup. Derrière, des milliers de sièges en glace, tous vides. Petit texte : « 470 posts before release day, counted by Channing Mitzell ».",
             "Easy. Nobody was watching… and it wasn't even out yet.", "Facile. Personne ne regardait… et elle n'était même pas encore sortie."),
            ("Lil Puddle lance sa boule sur un téléphone géant en glace : « 200 views ». Une courbe rouge s'écroule, il fond de tristesse et éteint la lumière.",
             "Lil Puddle posts his once. Two hundred views. He quits. Obviously.", "Lil Puddle poste la sienne une fois. Deux cents vues. Il arrête. Évidemment."),
            ("La lumière revient sur la mascotte, qui lance la même boule en rafale. Compteur « POSTS 26 », et sous chaque impact un minuscule « 204 views ».",
             "SAINT KID posts his TWENTY-SIX times in one week. Same two hundred views each… and he keeps going.", "SAINT KID poste la sienne VINGT-SIX fois en une semaine. Les mêmes deux cents vues à chaque fois… et il continue."),
            ("La boule reste au milieu, et tout le décor change d'un coup derrière elle : igloo, banquise, montagne la nuit. « THIS WEEK: 109 ».",
             "Same song, new video. Same song, new video. One week, he does a hundred and nine.", "Même chanson, nouvelle vidéo. Même chanson, nouvelle vidéo. Une semaine, il en fait cent neuf."),
            ("La mascotte rattrape la boule et la casse en trois téléphones : trois vraies prises. Clac : un vrai montage Stalak sort, puis un autre, puis un autre, sur chaque temps. Le logo et « stalak.app » arrivent.",
             "Me? Three takes, and stalak.app cuts me a new one every time.", "Moi ? Trois prises, et stalak.app m'en monte une nouvelle à chaque fois."),
            ("Les pages du calendrier s'arrachent dans le vent : JULY, AUGUST, SEPTEMBER. Le compteur claque sur 470. Les sièges sont toujours vides.",
             "Three months. Four hundred and seventy posts. Still no hit.", "Trois mois. Quatre cent soixante-dix posts. Toujours rien."),
            ("Lil Puddle, la main sur l'interrupteur, prêt à éteindre pour de bon. Un chapeau de cow-boy tombe du ciel et se pose sur la boule.",
             "This is where everybody quits. Not Lil Nas X.", "C'est là que tout le monde arrête. Pas Lil Nas X."),
            ("Banquise. La boule au chapeau rebondit de cadre en cadre jusqu'à une marche « #1 ». Dix-neuf traits se gravent dans la glace.",
             "He pushed Old Town Road in meme after meme, for months. Nineteen weeks at number one.", "Il a poussé Old Town Road, mème après mème, pendant des mois. Dix-neuf semaines numéro un."),
            ("Silence. Montagne. Une seule boule roule… et tout le sommet descend. Le compteur de vues s'affole jusqu'à 7,000,000.",
             "And SAINT KID? November. One video… SEVEN MILLION views.", "Et SAINT KID ? Novembre. Une vidéo… SEPT MILLIONS de vues."),
            ("Elle ouvre la boule : dedans, la même note qu'au début. Les sièges vides se remplissent de bonshommes de neige, téléphones allumés.",
             "Same song! It was never the problem. It just hadn't met its people yet.", "La même chanson ! Le problème, ce n'était pas elle. Elle n'avait juste pas encore trouvé son public."),
            ("Lil Puddle rallume la lumière et ramasse sa boule. La mascotte la lui prend des mains et le mur de 470 téléphones se rallume derrière elle : c'est exactement la première image, la vidéo boucle.",
             "So before you quit, ask yourself…", "Alors avant d'arrêter, demande-toi…"),
        ],
        "hooks": [
            ("WHY DID HE POST ONE SONG 470 TIMES?", True, "470 TIMES", "Why did this kid post ONE song… four hundred and seventy times?!",
             "Un chiffre absurde et vrai : on veut savoir pourquoi, et si ça a marché. « Pourquoi ce gars a posté UNE chanson quatre cent soixante-dix fois ?! »"),
            ("WHAT IF YOUR SONG WAS NEVER THE PROBLEM?", False, "NEVER", "What if your song… was NEVER the problem?!",
             "Parle directement à celui qui vient de sortir un son. Inspiré de ton image « Contre-intuitif », n° 9 (la solution n'a rien à voir avec ce que tu essaies de changer). « Et si ta chanson n'avait JAMAIS été le problème ?! »"),
            ("SAME MISTAKE ON EVERY SONG?!", False, "EVERY SONG", "Are you making the same mistake… on EVERY song?!",
             "Inspiré de ton image « Warning », n° 1 (répéter la même erreur pendant des années sans le voir). « Tu fais la même erreur sur CHAQUE son ?! »"),
        ],
        "legende": "470 posts. One song. Would you have quit? #musicmarketing #rapper #independentartist #lilnasx",
        "motsCles": ["how many times to post a song", "promote a song on TikTok", "song promotion", "Old Town Road memes", "independent artist"],
        "pourquoi": "deux vidéos TikTok viennent de cartonner sur cette histoire exacte : « Would you post your song 470 times? » 771 347 vues et 10 251 partages en 17 jours, et « Should you post your song 689 times? » 503 472 vues (vérifié le 24/12). C'est aussi le sujet le plus proche de Stalak : une chanson, plein de vidéos.",
        "savoir": "les vues par post sont montées un peu avant la sortie (3 200 en moyenne au mieux), donc la voix dit « still no hit » et pas « toujours deux cents vues ». SAINT KID chante, il ne rappe pas. La voix dit donc « this kid », et Lil Nas X arrive derrière pour le côté rap. Sa vidéo à 7 millions était un simple diaporama de 2 images, pas un montage Stalak : on ne laisse jamais croire l'inverse.",
        "nouveau": "le mur de 470 téléphones, la salle aux sièges vides, la boule au chapeau de cow-boy",
        "sources": [
            "SAINT KID, « Best Side » : 26 posts à 204 vues de moyenne la 1re semaine, 109 posts la semaine du 28/09, 470 posts avant la semaine de sortie (12/10/2026), une vidéo à 7,2 millions de vues le 5/11. Comptage semaine par semaine de Channing Mitzell (TikTok, 19/11/2026) https://www.tiktok.com/@channing.mitzell/video/7710024296353074446 ; étude de cas Redlist https://www.redlist.com/viral-tiktok-song-case-study-saint-kid ; Kato On The Track (TikTok, 7/12/2026) https://www.tiktok.com/@katoproducer/video/7716594839218867487",
            "Lil Nas X : « I promoted the song as a meme for months until it caught on to TikTok », TIME https://time.com/5561466/lil-nas-x-old-town-road-billboard ; 19 semaines n° 1, Billboard https://www.billboard.com/pro/2019-lil-nas-x-old-town-road/",
            "Stalak : « Shuffle » donne un nouveau montage à chaque fois avec les mêmes prises (src/app.js et site_src/llms.txt, relus le 24/12).",
        ],
    },
    "rap-03-too-old": {
        "titre": "Is 25 too old to blow up? (Jay-Z, Rick Ross, 2 Chainz)",
        "numero": 6,
        "slot": 3,
        "tour": 2,
        "date": "2026-12-29",
        "heure": "18 h 00",
        "enAttente": "Heure proposée le 28/12 : mardi 29 à 18 h à Paris, midi à New York. Version 2, corrigée avec tes stats. Rien n'est fabriqué ni publié sans ton accord.",
        "majLe": "2026-12-28T11:41:00Z",
        "personnages": f"{LIL_PUDDLE}. Jay-Z, Rick Ross et 2 Chainz sont vrais : on dit leur nom, on ne les dessine pas",
        "forme": "un gros chiffre en glace (25, 26, 30, « ? », 34, puis 25)",
        "lecon": "ce n'est pas l'âge qui bloque, c'est le temps. On fait petit, pendant la pause.",
        "stalak": "3 secondes, juste avant la réponse de la devinette (tes stats du 28/12 : il ne reste qu'une personne sur trois ou quatre quand la voix dit « stalak.app » à la fin). On reste pour savoir qui c'était. Aucun « télécharge l'appli ».",
        "plans": [
            ("Igloo. La question remplit l'écran. La mascotte jaillit d'un gâteau d'anniversaire couvert de bougies allumées, un gros « 25 » en glace planté dessus.",
             "Is twenty-five too old to blow up?", "Vingt-cinq ans, c'est trop vieux pour percer ?"),
            ("Le gros « 25 » tourne d'un coup et devient « 26 ». Petit texte : « JAY-Z, Reasonable Doubt, 1996 ».",
             "Nope. Jay-Z was twenty-six when his first album came out.", "Non. Jay-Z avait vingt-six ans à la sortie de son premier album."),
            ("La caméra recule : c'est le gâteau de Lil Puddle. Vingt-cinq bougies allumées, et il fond un peu plus à chaque flamme.",
             "But tell that to Lil Puddle. He just turned twenty-five… and every candle melts him a little more.", "Mais va dire ça à Lil Puddle. Il vient d'avoir vingt-cinq ans… et chaque bougie le fait fondre un peu plus."),
            ("L'igloo devient un plateau de jeu télé. Panneau « RICK ROSS », tic, tac, « 30 ». Petit texte : « Port of Miami, 2006 ».",
             "Quick game. Rick Ross, first album? … Thirty.", "Petit jeu. Rick Ross, premier album ? … Trente ans."),
            ("Deuxième panneau, un énorme « ? » à la place du nom, planté sur une marche « #1 ». Il rétrécit et reste dans un coin, avec son tic-tac, jusqu'à la réponse.",
             "This one was even OLDER, and he went straight to number one. Who is it?", "Celui-là était encore plus VIEUX, et il a fini direct numéro un. C'est qui ?"),
            ("La mascotte souffle sur le décor. « TOO OLD » se barre, « TOO BUSY » apparaît.",
             "While you think… you're not too old. You're too BUSY.", "Pendant que tu réfléchis… tu n'es pas trop vieux. Tu es trop OCCUPÉ."),
            ("Tard le soir. Le chiffre devient une horloge qui tourne. Lil Puddle s'endort devant son écran de montage, et sa chanson gèle dans un bloc de glace.",
             "You got a job. Maybe kids. Who wants to edit one video for forty minutes after work?", "Tu as un boulot. Peut-être des enfants. Qui a envie de monter une vidéo pendant quarante minutes après le travail ?"),
            ("L'horloge rétrécit : c'est l'heure de la pause. Trois vraies prises, clac, un vrai montage Stalak qui change d'image sur chaque temps. Le logo et « stalak.app » arrivent. Elle remet sa capuche et repart.",
             "So film it on your break, and stalak.app cuts it on the beat.", "Alors filme-la pendant ta pause, et stalak.app la monte sur le rythme."),
            ("Le panneau « ? » revient en énorme, une sonnerie, il se retourne : « 2 CHAINZ », « 34 ». Petit texte : « first solo album, Based on a T.R.U. Story, 2012 ».",
             "Time's up! 2 Chainz. First solo album at thirty-FOUR.", "Temps écoulé ! 2 Chainz. Premier album solo à trente-QUATRE ans."),
            ("Silence. La neige efface les trois noms, un par un.",
             "If he'd quit at twenty-five, you'd never know his name.", "S'il avait arrêté à vingt-cinq ans, tu ne connaîtrais même pas son nom."),
            ("Retour au gâteau : Lil Puddle souffle toutes ses bougies d'un coup et regèle, tout neuf.",
             "Lil Puddle didn't blow up today. But at least he blew out the candles.", "Lil Puddle n'a pas percé aujourd'hui. Mais au moins, il a soufflé ses bougies. (En anglais, « percer » et « souffler » sont presque le même mot.)"),
            ("Un avion en papier part vers toi, revient et rallume les bougies. La mascotte jaillit du gâteau, la question revient en énorme : c'est exactement la première image, la vidéo boucle.",
             "Now send this to your friend who keeps asking…", "Maintenant envoie ça à ton pote qui n'arrête pas de demander…"),
        ],
        "hooks": [
            ("IS 25 TOO OLD TO BLOW UP?", True, "TOO OLD", "Is twenty-five too old to blow up?",
             "La question que beaucoup se posent sans la dire. Ceux qui ont plus de 25 ans vont répondre en commentaire. « Vingt-cinq ans, c'est trop vieux pour percer ? »"),
            ("HOW OLD WAS JAY-Z ON HIS FIRST ALBUM?", False, "JAY-Z", "How old was JAY-Z… on his first album?!",
             "Un jeu : on reste pour savoir si on a bon. Le même principe a fait 1,66 million de vues sur TikTok. « Jay-Z avait quel âge à son premier album ?! »"),
            ("WILL YOU REGRET QUITTING RAP?", False, "REGRET", "In five years… are you gonna REGRET quitting rap?!",
             "Plus grave, plus personnel. Inspiré de ton image « Prédiction », n° 1 (ce que tu comprendras dans cinq ans et que tu aurais aimé comprendre aujourd'hui). « Dans cinq ans, tu vas REGRETTER d'avoir arrêté le rap ?! »"),
        ],
        "legende": "Send this to the friend who says it's too late. #rapper #hiphop #jayz #rickross #2chainz",
        "motsCles": ["too old to rap", "how old were rappers when they blew up", "start rapping at 25", "rap career", "independent artist"],
        "pourquoi": "l'âge des rappeurs marche très fort sur TikTok : « How old rappers were when they blew up » 1 663 816 vues, « Rappers who blew up later » 184 643. Et la question « Is 30 too old to start a rap career? » fait parler : 155 commentaires pour 17 156 vues (vérifié le 24/12).",
        "savoir": "la dernière phrase demande d'envoyer la vidéo à un pote. D'après ta méthode, c'est le partage qui compte le plus.",
        "nouveau": "le gâteau en glace, les panneaux du jeu, le gros chiffre qui se transforme",
        "sources": [
            "Jay-Z : 26 ans à la sortie de « Reasonable Doubt » (juin 1996), son premier album : Complex https://www.complex.com/music/a/julian-kimble/jay-z-reasonable-doubt-quarter-life-crisis-20th-anniversary",
            "Rick Ross : né le 28/01/1976, « Port of Miami » en août 2006, n° 1 au Billboard 200 dès la 1re semaine, donc 30 ans : https://en.wikipedia.org/wiki/Rick_Ross",
            "2 Chainz : né le 12/09/1977, « Based on a T.R.U. Story » le 14/08/2012, n° 1 dès la 1re semaine, donc 34 ans. On dit « premier album solo » parce qu'il avait déjà sorti des albums en groupe : https://en.wikipedia.org/wiki/2_Chainz",
            "40 minutes de montage : le temps que tu passais toi-même sur CapCut (30 à 40 min par snippet).",
        ],
    },
    "rap-07-what-happened-to-triller": {
        "titre": "What happened to Triller? (K.O. en trois rounds)",
        "numero": 7,
        "slot": 2,
        "tour": 2,
        "date": "2026-12-29",
        "heure": "3 h 00",
        "enAttente": "Heure proposée le 28/12 : 3 h du matin à Paris, 21 h à New York. Version 2, corrigée avec tes stats. Rien n'est fabriqué ni publié sans ton accord.",
        "majLe": "2026-12-28T11:41:00Z",
        "personnages": "Lil Puddle, un bonhomme de neige rappeur, chaîne en or trop grande, qui fond à chaque mauvais coup ; l'ancien Triller, un glaçon en gants de boxe (juste son nom dessus, jamais leur logo). Snoop Dogg, Lil Wayne, Kendrick Lamar et Mike Tyson sont vrais : on dit leur nom, on ne les dessine pas",
        "forme": "un match de boxe en trois rounds, du premier K.O. au K.O. suivant",
        "lecon": "l'ancien Triller ne revient pas. Mais ce qui rendait ces vidéos folles se refait partout : la même chanson, filmée à trois endroits, coupée sur le rythme. À la main, ou avec un outil.",
        "stalak": "3 secondes, au milieu au lieu de la fin, au moment où on explique ce que faisait Triller (tes stats du 28/12 : il ne reste qu'une personne sur trois ou quatre quand la voix dit « stalak.app » à la fin). Aucun « télécharge l'appli ».",
        "plans": [
            ("Igloo transformé en ring. La question remplit l'écran. Un gros glaçon en gants de boxe, « TRILLER » écrit dessus, tombe sur le tapis : BOUM. La mascotte, en arbitre, se jette à côté et compte sur ses doigts.",
             "What happened to Triller?", "Qu'est-ce qui est arrivé à Triller ?"),
            ("Cloche. « K.O. » en énorme, des étoiles tournent au-dessus du glaçon.",
             "It got knocked out.", "Il s'est fait mettre K.O."),
            ("Deux bonshommes de neige l'emportent sur une civière, la porte claque derrière eux. Petit texte : « Triller Group, June 2026: “Legacy app shut down” ».",
             "And the old one's not coming back.", "Et l'ancien ne reviendra pas."),
            ("Au premier rang, Lil Puddle sort un téléphone tout neuf de sa boîte. Ses applis tombent à leur place, toc, toc, toc… sauf une : un trou. Il fond d'un étage.",
             "Lil Puddle just got a new phone. He goes to get Triller… gone.", "Lil Puddle vient d'avoir un nouveau téléphone. Il va chercher Triller… disparu."),
            ("Tout se rembobine : il regèle, la civière repart en arrière, le glaçon est debout. Une pancarte traverse l'écran : « ROUND 1 · 2015 ».",
             "Let's rewind. Round one!", "On rembobine. Round un !"),
            ("Banquise, grand ciel. Lil Puddle rappe à trois endroits. Un gros bouton s'enfonce et, clac, clac, clac, les trois images n'en font plus qu'une.",
             "You film your song a few times, push one button, and it cuts the video for you.", "Tu filmes ta chanson plusieurs fois, tu appuies sur un bouton, et il te monte la vidéo."),
            ("Le gros bouton remonte. Sur le téléphone de Lil Puddle, trois vraies prises, clac : un vrai montage Stalak, qui change d'image sur chaque temps. Le logo et « stalak.app » arrivent.",
             "Yeah, what stalak.app does today. But back then? Magic.", "Ouais, ce que stalak.app fait aujourd'hui. Mais à l'époque ? De la magie."),
            ("Trois ceintures de champion tombent du ciel, avec juste un nom dessus : « SNOOP DOGG », « LIL WAYNE », « KENDRICK LAMAR ». Le glaçon les enfile toutes les trois. Petit texte : « announced by Triller, Dec. 2019 ».",
             "Rappers loved it. Snoop, Lil Wayne and Kendrick even invested.", "Les rappeurs adoraient. Snoop, Lil Wayne et Kendrick ont même investi dedans."),
            ("« ROUND 2 · 2020 ». Montagne, un stade immense sous les projecteurs. Le glaçon arrive en peignoir doré et vide une valise de billets : « $50,000,000 ». Petit texte : « reported by CNBC, July 2020 ».",
             "Round two! They say it paid fifty million dollars… to show a Mike Tyson fight.", "Round deux ! On dit qu'il a payé cinquante millions de dollars… pour montrer un combat de Mike Tyson."),
            ("Un micro tout seul sur la table des commentateurs, avec un petit carton « SNOOP DOGG » : il tremble de rire. Sur le ring, deux vieux bonshommes de neige ventrus, en tablier et en tongs, se battent autour d'un barbecue. Plus ils tapent, plus ils fondent.",
             "Snoop's on the mic. He says it's like two of his uncles fighting at the barbecue.", "Snoop est au micro. Il dit qu'on dirait deux de ses oncles qui se battent au barbecue."),
            ("« ROUND 3 · 2026 ». Retour à l'igloo. Le glaçon retourne ses poches : une seule pièce en tombe et roule. Il la regarde partir, tout essoufflé. Petit texte, leurs vrais mots : « “too much burn and not enough revenue”, Triller Group, June 2026 ».",
             "Round three! The company says the app never made enough money.", "Round trois ! L'entreprise dit que l'appli n'a jamais rapporté assez d'argent."),
            ("Les projecteurs s'éteignent un par un : clac, clac, noir.",
             "Lights out.", "Extinction des feux."),
            ("Une petite lampe se rallume : Lil Puddle, tout seul au premier rang, avec une pancarte « BRING IT BACK ».",
             "OK, so they'll just bring it back, right?", "OK, donc ils vont le ramener, non ?"),
            ("La pancarte lui retombe sur la tête. Dessus, leur vraie phrase : « The strategy is not to recreate old Triller. »",
             "Nope. They already said no.", "Non. Ils ont déjà dit non."),
            ("La mascotte ramasse les gants du glaçon et les retourne : il en tombe trois téléphones. La même chanson, trois endroits : ils sautent ensemble sur le rythme et n'en font plus qu'un. Lil Puddle regèle d'un coup, gants aux poings.",
             "But the app was never the magic. The trick was: same song, three different spots, cut on the beat.", "Mais la magie, ce n'était pas l'appli. Le truc, c'était : la même chanson, trois endroits différents, coupée sur le rythme."),
            ("À gauche, le glaçon sur sa civière. À droite, la mascotte lève le téléphone avec le montage, une ceinture de champion autour.",
             "So the app got knocked out. The trick? Still undefeated.", "Donc l'appli est K.O. Le truc ? Toujours invaincu."),
            ("Une pluie de commentaires tombe sur le ring comme des confettis. Le glaçon se relève, gonfle le torse… et retombe : BOUM. C'est exactement la première image, la vidéo boucle.",
             "And in the comments, there's always somebody asking…", "Et dans les commentaires, il y a toujours quelqu'un qui demande…"),
        ],
        "hooks": [
            ("WHAT HAPPENED TO TRILLER?", True, "TRILLER", "What happened to Triller?",
             "Mot pour mot ce que les gens cherchent : quand on tape « what happened to tri » sur Google, « what happened to triller app » sort en premier. « Qu'est-ce qui est arrivé à Triller ? »"),
            ("TRILLER PAID $50 MILLION FOR A MIKE TYSON FIGHT?!", False, "$50 MILLION", "Triller paid fifty million dollars… for a Mike Tyson FIGHT?!",
             "Le plus surprenant : marche même pour ceux qui n'ont jamais eu l'appli. « Triller a payé cinquante millions de dollars… pour un COMBAT de Mike Tyson ?! »"),
            ("NEW PHONE, NO TRILLER?", False, "NO TRILLER", "New phone… and NO Triller?!",
             "Parle droit à ceux qui viennent de le perdre en changeant de téléphone. « Nouveau téléphone… et plus de Triller ?! »"),
        ],
        "legende": "The app got knocked out. The trick didn't. Did you still have Triller on your phone? #triller #trilleralternative #rapper #rapsnippet #hiphop",
        "motsCles": ["what happened to triller", "what happened to triller app", "why did triller shut down", "triller alternative", "triller app 2026"],
        "pourquoi": "c'est la vidéo de fond du plan pour ramener les anciens de Triller. Depuis août, au moins 34 vidéos TikTok parlent de la fin de l'appli : environ 450 000 vues, dont 233 000 pour une seule (compté le 26/12). Sur YouTube, « what happened to triller » est la 2e proposition quand on commence à taper la question, et je n'y ai trouvé aucune vidéo récente qui répond (vérifié les 26 et 27/12). Sur YouTube, garde donc ce titre mot pour mot.",
        "savoir": "on ne dit jamais que la boxe a tué Triller : on n'en sait rien, et ce combat s'est très bien vendu. La raison donnée est celle de l'entreprise, avec ses mots à l'écran. Les 50 millions viennent de CNBC, qui cite une source anonyme : la voix dit « they say » et l'écran cite CNBC. La phrase de Snoop est vraie, sans son gros mot. En juin, l'entreprise parlait aussi d'un autre projet pour ramener ses anciens utilisateurs. Je n'ai trouvé aucune annonce depuis (vérifié le 28/12), et la voix dit « the old one ». On revérifie juste avant la publication.",
        "nouveau": "le glaçon boxeur (neuf, champion, K.O.), le ring dans l'igloo, les deux vieux tontons au barbecue",
        "sources": [
            "L'appli arrêtée parce qu'elle ne rapportait pas assez (« too much burn and not enough revenue »), et « The strategy is not to recreate old Triller » : Triller Group, réponses aux actionnaires, 29/06/2026 https://www.globenewswire.com/news-release/2026/06/29/3319212/0/en/triller-group-inc-responses-to-shareholder-questions-following-the-annual-meeting-held-on-june-10-2026.html ; « Legacy app shut down » : présentation déposée à la SEC, juin 2026 https://www.sec.gov/Archives/edgar/data/1769624/000121390026067678/ea029444502ex99-2.htm",
            "Appli arrêtée en 2026 : Digital Music News (15/07/2026) https://www.digitalmusicnews.com/2026/07/15/merlin-triller-lawsuit-default-judgment/",
            "2015, une chanson, plusieurs prises, un bouton, et l'appli monte la vidéo : communiqué de lancement (23/07/2015) https://prnewswire.com/news-releases/introducing-triller-a-mobile-music-video-app-that-enables-anyone-to-make-celebrity-quality-videos-300117491.html ; The Source (20/09/2015) https://thesource.com/?p=298154",
            "Snoop Dogg, Lil Wayne et Kendrick Lamar annoncés comme investisseurs : TheWrap (19/12/2019) https://www.thewrap.com/triller-lands-more-than-10-million-in-investments-from-snoop-dogg-the-weeknd-kendrick-lamar-and-more-exclusive/ ; Music Business Worldwide (20/12/2019) https://musicbusinessworldwide.com/tiktok-rival-triller-breaks-26-5m-monthly-average-users-names-mega-roster-of-investors-partners",
            "« Triller paid north of $50 million for exclusive streaming rights for the exhibition » : CNBC (23/07/2020) https://www.cnbc.com/2020/07/23/mike-tyson-to-fight-again-on-sept-12.html ; le patron de Triller n'a pas voulu commenter le montant : Good Morning America (17/08/2020) https://www.goodmorningamerica.com/news/story/app-fueling-mike-tysons-long-awaited-return-ring-72412664",
            "Le combat Mike Tyson contre Roy Jones Jr. (28/11/2020) et ses 1,6 million d'achats : https://en.wikipedia.org/wiki/Mike_Tyson_vs._Roy_Jones_Jr. ; Snoop Dogg au micro, « like two of my uncles fighting at the barbecue » : Rolling Stone https://www.rollingstone.com/music/music-news/snoop-dogg-commentary-tyson-jones-fight-1096043/",
            "Ce que les gens tapent : propositions de recherche de Google et de YouTube, en anglais, réglées sur les États-Unis, relevées le 27/12/2026.",
            "Stalak : prises calées et coupées sur le rythme (src/app.js et site_src/llms.txt).",
        ],
    },
}


def mots(texte):
    texte = texte.replace("stalak.app", "stalak dot app").replace("…", " ")
    return len(re.findall(r"[A-Za-z0-9'\-]+", texte))


def minutages(plans):
    """[« 0:00-0:01 », …], un par plan, et la durée totale en secondes."""
    fins, t = [0.0], 0.0
    for _, voix, _ in plans:
        t += max(1.5, mots(voix) / DEBIT)  # un plan de moins d'une seconde et demie ne se lit pas
        fins.append(t)
    mn = lambda s: f"{round(s) // 60}:{round(s) % 60:02d}"
    return [f"{mn(a)}-{mn(b)}" for a, b in zip(fins, fins[1:])], round(t)


def fiche(cle, v):
    codes, duree = minutages(v["plans"])
    tete, pied = (TETE, PIED) if "personnages" in v else (TETE_A, PIED_A)
    lignes = [tete.format(duree=duree, **{c: v.get(c) for c in ("personnages", "forme", "lecon", "stalak")})]
    for tc, (image, voix, fr) in zip(codes, v["plans"]):
        lignes.append(f"{tc} · {image}\nVOIX : « {voix} »\n({fr})\n")
    lignes.append(pied.format(**{c: v[c] for c in ("pourquoi", "savoir", "nouveau")}).strip())
    total = sum(mots(p[1]) for p in v["plans"])
    return {
        "titre": v["titre"],
        "serie": f"Questions rap · n° {v['numero']}",
        "slot": v.get("slot", max(1, v["numero"] - 1)),  # l'ordre dans la liste « À valider » ; la n° 1 est déjà faite
        "statut": "script",
        "tour": v.get("tour", 1),
        "compte": "principal",
        "date": v.get("date", ""),  # jour et heure proposés, à Paris
        "heure": v.get("heure", ""),
        "format": "Question rap, mascotte 3D",
        "duree": f"environ {duree} s ({total} mots)",
        "accroche": v["hooks"][0][3],
        "hooks": [{"ecran": e, "garde": g, "motChoc": m, "qui": "MASCOTTE", "texte": t, "pourquoi": p} for e, g, m, t, p in v["hooks"]],
        "script": "\n".join(lignes),
        "legende": v["legende"],
        "motsCles": v["motsCles"],
        "reseaux": ["TikTok", "Instagram Reels", "YouTube Shorts"],
        "son": "« Sous l'eau », la musique de Stalak, loin derrière la voix. Elle s'ouvre en grand quand les prises se collent. Petits bruitages légers.",
        "credits": "Voix ElevenLabs, comprise dans ton abonnement (moins de 1 000 crédits sur 40 000 par mois). La musique est déjà faite. Tout le reste est fait en code : 0 €.",
        "enAttente": v.get("enAttente", "Pas encore de date : rien n'est publié sans ton accord."),
        "sources": v["sources"],
        "majPar": "marketing",
        "majLe": v.get("majLe", MAJ),
    }


if __name__ == "__main__":
    os.makedirs(os.path.join(ICI, "fiches"), exist_ok=True)
    for cle, v in VIDEOS.items():
        f = fiche(cle, v)
        with open(os.path.join(ICI, "fiches", cle + ".json"), "w", encoding="utf-8") as sortie:
            json.dump(f, sortie, ensure_ascii=False, indent=1)
            sortie.write("\n")
        print(cle, "|", f["duree"], "|", len(f["script"]), "caractères |", len(json.dumps(f, ensure_ascii=False).encode()), "octets")
