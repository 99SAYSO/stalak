#!/usr/bin/env python3
"""Les scripts des vidéos « Questions rap » : une seule source, écrite ici, d'où sortent les fiches de Studio Stalak.

  python3 -I promo/questions-rap/scripts.py        écrit fiches/<id>.json (une par vidéo)

Les textes dits (VOIX) sont ceux que le propriétaire valide dans Studio Stalak : après son accord, on n'y touche plus
sans lui redemander. La question ouvre la vidéo tout de suite, sans « HEY! » (sa remarque du 24/12, 14 h 16).

Depuis le 24/12, 17 h 04, les scripts suivent la façon d'écrire de Tonton du rap (ses vidéos les plus vues), avec nos sujets, nos
mots et nos personnages : réponse surprise dans les 4 premières secondes, un personnage qu'on retrouve et à qui il arrive quelque
chose, un seul fil du début à la fin, une idée fausse qu'on casse vers le milieu, une chute en miroir, puis retour à la question.
Ce qui le fait flopper, donc à éviter : le ton d'école, l'ouverture administrative, trop de chiffres, plus d'une minute.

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
        "personnages": f"{LIL_PUDDLE}. SAINT KID et Lil Nas X sont vrais : on dit leur nom, on ne les dessine pas",
        "forme": "la boule de neige, qui est la chanson",
        "lecon": "vingt posts sans vues ne veulent pas dire que la chanson est mauvaise. On garde la chanson, on change la vidéo.",
        "stalak": "6 secondes, vers la fin, juste après la question « mais qui a le temps de faire toutes ces vidéos ? ». Aucun « télécharge l'appli ».",
        "plans": [
            ("Montagne. La question remplit l'écran. La mascotte surgit tout près, une seule boule de neige à la main, avec une note de musique dedans.",
             "Why did this kid post ONE song… four hundred and seventy times?!", "Pourquoi ce gars a posté UNE chanson… quatre cent soixante-dix fois ?!"),
            ("Elle s'écarte : derrière elle, des milliers de sièges en glace, tous vides.",
             "Easy. Nobody was watching.", "Facile. Personne ne regardait."),
            ("Lil Puddle lance sa boule sur un téléphone géant en glace : « 200 views ». Une courbe rouge s'écroule, il fond de tristesse et éteint la lumière.",
             "Lil Puddle posts his song once. Two hundred views. He quits. Obviously.", "Lil Puddle poste sa chanson une fois. Deux cents vues. Il arrête. Évidemment."),
            ("La lumière revient sur la mascotte, qui lance la même boule en rafale. Compteur « POSTS 26 », et sous chaque impact un minuscule « 204 views ».",
             "SAINT KID posts his TWENTY-SIX times in one week. Same two hundred views each… and he keeps going.", "SAINT KID poste la sienne VINGT-SIX fois en une semaine. Les mêmes deux cents vues à chaque fois… et il continue."),
            ("La boule reste au milieu, et tout le décor change d'un coup derrière elle : igloo, banquise, montagne la nuit. « THIS WEEK: 109 ».",
             "Same song, new video. Same song, new video. One week, he does a hundred and nine.", "Même chanson, nouvelle vidéo. Même chanson, nouvelle vidéo. Une semaine, il en fait cent neuf."),
            ("Les pages du calendrier s'arrachent dans le vent : JULY, AUGUST, SEPTEMBER. Le compteur claque sur 470.",
             "Three months. Tiny views. Four hundred and seventy posts.", "Trois mois. Des vues minuscules. Quatre cent soixante-dix posts."),
            ("Silence. Une seule boule roule… et toute la montagne descend. Le compteur de vues s'affole jusqu'à 7,000,000. Petit texte : « posts counted by Channing Mitzell ».",
             "Then, November. One video… seven million views.", "Et là, novembre. Une vidéo… sept millions de vues."),
            ("Elle ouvre la boule : dedans, la même note qu'au début. Les sièges vides se remplissent de bonshommes de neige, téléphones allumés.",
             "So was the song bad for three months? Nope. Same song! It just hadn't met its people yet.", "Alors la chanson était nulle pendant trois mois ? Non. C'est la même ! Elle n'avait juste pas encore trouvé son public."),
            ("Banquise, la nuit. Un chapeau de cow-boy tombe sur la boule, qui rebondit de cadre en cadre jusqu'à une marche « #1 ». Dix-neuf traits se gravent dans la glace.",
             "Lil Nas X did it too. Old Town Road, in meme after meme, for months. Nineteen weeks at number one.", "Lil Nas X l'a fait aussi. Old Town Road, mème après mème, pendant des mois. Dix-neuf semaines numéro un."),
            ("Igloo. Des écrans de montage s'empilent jusqu'au plafond, la mascotte disparaît derrière.",
             "But who's got time to make all those videos?", "Mais qui a le temps de faire toutes ces vidéos ?"),
            ("La boule se casse en trois téléphones : trois vraies prises. Clac, elles se collent : un vrai montage Stalak sort, puis un autre, puis un autre, sur chaque temps. Le logo et « stalak.app » arrivent.",
             "I film my song three times, and stalak.app cuts a new one every time. Right on the beat.", "Moi, je filme ma chanson trois fois, et stalak.app en monte une nouvelle à chaque fois. Pile sur le rythme."),
            ("Lil Puddle rallume la lumière et ramasse sa boule.",
             "The song was never the problem. Quitting was.", "Le problème, ce n'était pas la chanson. C'était d'arrêter."),
            ("Montagne. La mascotte lui prend la boule des mains, la question revient en énorme : c'est exactement la première image, la vidéo boucle.",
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
        "savoir": "SAINT KID chante, il ne rappe pas. La voix dit donc « this kid », et Lil Nas X arrive derrière pour le côté rap. Sa vidéo à 7 millions était un simple diaporama de 2 images, pas un montage Stalak : on ne laisse jamais croire l'inverse.",
        "nouveau": "Lil Puddle, le téléphone géant en glace, la salle aux sièges vides, le chapeau de cow-boy",
        "sources": [
            "SAINT KID, « Best Side » : 26 posts à 204 vues de moyenne la 1re semaine, 109 posts la semaine du 28/09, 470 posts avant la semaine de sortie (12/10/2026), une vidéo à 7,2 millions de vues le 5/11. Comptage semaine par semaine de Channing Mitzell (TikTok, 19/11/2026) https://www.tiktok.com/@channing.mitzell/video/7710024296353074446 ; étude de cas Redlist https://www.redlist.com/viral-tiktok-song-case-study-saint-kid ; Kato On The Track (TikTok, 7/12/2026) https://www.tiktok.com/@katoproducer/video/7716594839218867487",
            "Lil Nas X : « I promoted the song as a meme for months until it caught on to TikTok », TIME https://time.com/5561466/lil-nas-x-old-town-road-billboard ; 19 semaines n° 1, Billboard https://www.billboard.com/pro/2019-lil-nas-x-old-town-road/",
            "Stalak : « Shuffle » donne un nouveau montage à chaque fois avec les mêmes prises (src/app.js et site_src/llms.txt, relus le 24/12).",
        ],
    },
    "rap-03-too-old": {
        "titre": "Is 25 too old to blow up? (Jay-Z, Rick Ross, 2 Chainz)",
        "numero": 6,
        "personnages": f"{LIL_PUDDLE}. Jay-Z, Rick Ross et 2 Chainz sont vrais : on dit leur nom, on ne les dessine pas",
        "forme": "un gros chiffre en glace (25, 26, 30, 34, 365, puis 25)",
        "lecon": "ce n'est pas l'âge qui bloque, c'est le temps. On fait petit, mais tous les jours.",
        "stalak": "4 secondes, dans la deuxième moitié, pendant la pause au travail. Aucun « télécharge l'appli ».",
        "plans": [
            ("Igloo. La question remplit l'écran. La mascotte jaillit d'un gâteau d'anniversaire couvert de bougies allumées, un gros « 25 » en glace planté dessus.",
             "Is twenty-five too old to blow up?", "Vingt-cinq ans, c'est trop vieux pour percer ?"),
            ("Le gros « 25 » tourne d'un coup et devient « 26 ». Petit texte : « JAY-Z, Reasonable Doubt, 1996 ».",
             "Nope. Jay-Z was twenty-six when his first album came out.", "Non. Jay-Z avait vingt-six ans à la sortie de son premier album."),
            ("La caméra recule : c'est le gâteau de Lil Puddle. Vingt-cinq bougies allumées, et il fond un peu plus à chaque flamme.",
             "But tell that to Lil Puddle. He just turned twenty-five… and every candle melts him a little more.", "Mais va dire ça à Lil Puddle. Il vient d'avoir vingt-cinq ans… et chaque bougie le fait fondre un peu plus."),
            ("L'igloo devient un plateau de jeu télé. Panneau « RICK ROSS », tic, tac, « 30 ». Petit texte : « Port of Miami, 2006 ».",
             "Quick game. Rick Ross, first album? … Thirty.", "Petit jeu. Rick Ross, premier album ? … Trente ans."),
            ("Panneau « 2 CHAINZ », tic, tac, « 34 », énorme, planté en haut d'une marche « #1 ». Petit texte : « Based on a T.R.U. Story, 2012 ».",
             "2 Chainz, first solo album? … Thirty-FOUR. Straight to number one.", "2 Chainz, premier album solo ? … Trente-QUATRE ans. Direct numéro un."),
            ("Silence. La neige efface les trois noms, un par un.",
             "If they'd quit at twenty-five, you'd never know their names.", "S'ils avaient arrêté à vingt-cinq ans, tu ne connaîtrais même pas leurs noms."),
            ("La mascotte souffle la neige d'un coup. « TOO OLD » se barre, « TOO BUSY » apparaît.",
             "So no, you're not too old. You're too BUSY.", "Donc non, tu n'es pas trop vieux. Tu es trop OCCUPÉ."),
            ("Tard le soir. Le chiffre devient une horloge qui tourne. Lil Puddle s'endort devant son écran de montage, et sa chanson gèle dans un bloc de glace.",
             "You got a job. Maybe kids. After work, who wants to spend forty minutes editing one video? That's where it dies.", "Tu as un boulot. Peut-être des enfants. Après le travail, qui a envie de passer quarante minutes à monter une vidéo ? C'est là que ça meurt."),
            ("L'horloge rétrécit : c'est l'heure de la pause. La mascotte sort son téléphone, trois poses, trois décors.",
             "So make it small. On your break, film your song three times.", "Alors fais petit. Pendant ta pause, filme ta chanson trois fois."),
            ("Trois vraies prises se collent, clac, en un vrai montage Stalak qui change d'image sur chaque temps. Le logo et « stalak.app » arrivent. Elle appuie sur « POST », remet sa capuche et repart.",
             "stalak.app cuts it on the beat. Post it. Go back to work.", "stalak.app la monte sur le rythme. Poste-la. Retourne bosser."),
            ("Un mur de calendrier : une case s'allume par jour, de plus en plus vite. Le chiffre grossit : 365.",
             "Do that every day. That's three hundred and sixty-five shots a year.", "Fais ça tous les jours. Ça fait trois cent soixante-cinq tentatives par an."),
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
        "nouveau": "Lil Puddle, le gâteau en glace, les panneaux du jeu, le gros chiffre qui se transforme",
        "sources": [
            "Jay-Z : 26 ans à la sortie de « Reasonable Doubt » (juin 1996), son premier album : Complex https://www.complex.com/music/a/julian-kimble/jay-z-reasonable-doubt-quarter-life-crisis-20th-anniversary",
            "Rick Ross : né le 28/01/1976, « Port of Miami » en août 2006, n° 1 au Billboard 200 dès la 1re semaine, donc 30 ans : https://en.wikipedia.org/wiki/Rick_Ross",
            "2 Chainz : né le 12/09/1977, « Based on a T.R.U. Story » le 14/08/2012, n° 1 dès la 1re semaine, donc 34 ans. On dit « premier album solo » parce qu'il avait déjà sorti des albums en groupe : https://en.wikipedia.org/wiki/2_Chainz",
            "40 minutes de montage : le temps que tu passais toi-même sur CapCut (30 à 40 min par snippet).",
        ],
    },
    "rap-08-is-bandlab-still-free": {
        "titre": "Is BandLab still free? (tout doit sortir avant le 22 janvier)",
        "numero": 8,
        "personnages": f"{LIL_PUDDLE}",
        "forme": "une grande liquidation, comme un magasin qui ferme",
        "lecon": "ses sons ne sont pas effacés, ce qu'il doit finir et télécharger avant le 22 janvier, et pourquoi il vaut mieux sortir un son à la fois.",
        "stalak": "environ 6 secondes, dans la deuxième moitié, comme l'outil de la mascotte. On ne dit jamais que Stalak remplace BandLab.",
        "plans": [
            ("Igloo studio. La question remplit l'écran. Une étiquette de prix « $0 » pend au micro.",
             "Is BandLab still free?", "BandLab est encore gratuit ?"),
            ("Un calendrier tombe : JAN 22. Clac : l'étiquette se retourne, « $14.99 / MONTH ».",
             "Till January 22nd. Then it's fifteen bucks a month just to record.", "Jusqu'au 22 janvier. Après, c'est quinze dollars par mois rien que pour enregistrer."),
            ("Lil Puddle dans son placard, casque sur la tête. Les sons s'empilent jusqu'au plafond : 45, 46, 47.",
             "Lil Puddle records everything on it. Forty-seven songs.", "Lil Puddle enregistre tout dessus. Quarante-sept sons."),
            ("Le compteur « DROPPED » reste à 0. Petit texte : « example ».",
             "Guess how many he dropped? Zero.", "Devine combien il en a sorti ? Zéro."),
            ("Il serre la pile dans ses bras et fond d'un étage.",
             "So now he's panicking. “They're taking my songs!”", "Alors là, il panique. « Ils me prennent mes sons ! »"),
            ("Les sons sortent un par un vers un téléphone, puis le cadenas se ferme sur la porte du studio, pas sur la pile.",
             "Nope. Your songs stay, and you can still download 'em. You just can't open 'em back up and change stuff.", "Non. Tes sons restent, et tu peux encore les télécharger. Tu ne peux juste plus les rouvrir pour changer des trucs."),
            ("Trois cases qui se cochent : FINISH THE HOOK, DOWNLOAD STEMS, WRITE DOWN THE TEMPO.",
             "So finish that hook now. Download your stems. And write down the tempo.", "Alors finis ton refrain maintenant. Télécharge tes pistes. Et note le tempo."),
            ("La banderole de liquidation se déroule : EVERYTHING MUST DROP.",
             "Then everything must drop!", "Ensuite, tout doit sortir !"),
            ("Lil Puddle renverse les 47 sons d'un coup. La foule se fait ensevelir. Silence.",
             "But don't dump forty-seven songs in one night. Nobody's listening to all that.", "Mais balance pas quarante-sept sons en une nuit. Personne va écouter tout ça."),
            ("Banquise. Un téléphone posé sur un lit, une petite lampe, « 310BABII » en grand. Petit texte : « Soak City (Do It), 2023 ».",
             "Look at 310babii. He made Soak City on his phone, in his bedroom, on BandLab.", "Regarde 310babii. Il a fait Soak City sur son téléphone, dans sa chambre, sur BandLab."),
            ("Un bonhomme de neige danse, puis dix, puis toute la banquise. Un disque de platine tombe.",
             "Then he posted one snippet. Kids started dancing to it… and it went platinum.", "Puis il a posté un snippet. Des jeunes ont commencé à danser dessus… et il a fini disque de platine."),
            ("Deux coups : ONE SONG. ONE SNIPPET.",
             "One song. One snippet.", "Un son. Un snippet."),
            ("Un son sort de la pile. Trois vraies prises, clac : un vrai montage Stalak, calé sur chaque temps. Le logo et « stalak.app » arrivent.",
             "So pick your best one, film it three times, and stalak.app cuts it on the beat.", "Alors prends ton meilleur, filme-le trois fois, et stalak.app te le monte sur le rythme."),
            ("Le calendrier tourne, le compteur « DROPPED » passe à 1, 2, 3.",
             "Tomorrow? Next song.", "Demain ? Le son suivant."),
            ("Le cadenas se referme sur le studio vide. Dehors, les sons sont partout et Lil Puddle est regelé, bien droit.",
             "BandLab can lock the studio. It can't lock what's already out.", "BandLab peut fermer le studio. Il peut pas enfermer ce qui est déjà sorti."),
            ("Un bonhomme de neige arrive en courant avec son téléphone. L'étiquette revient au micro : c'est la première image, la vidéo boucle.",
             "So when your boy runs up on you asking…", "Alors quand ton pote débarque et te demande…"),
        ],
        "hooks": [
            ("IS BANDLAB STILL FREE?", True, "STILL FREE", "Is BandLab still free?",
             "La question que tout le monde se pose cette semaine. « BandLab est encore gratuit ? »"),
        ],
        "legende": "Everything must drop before Jan 22. How many unreleased songs you got on there? #bandlab #bandlabrapper #undergroundmusic #rapper #unreleased",
        "motsCles": ["is bandlab still free", "bandlab not free anymore", "bandlab january 22", "bandlab rapper", "bandlab download stems"],
        "pourquoi": "les vidéos de rappeurs sur BandLab font de 130 000 à 560 000 vues en quelques jours (relevé sur TikTok le 27/12).",
        "savoir": "revérifier la date et les prix sur la page de BandLab la veille de la publication. Les 47 sons de Lil Puddle sont inventés.",
        "nouveau": "l'igloo en liquidation, l'étiquette et le cadenas, la pile de 47 sons",
        "sources": [
            "Date, projets gardés, téléchargement toujours possible, régions déjà touchées : BandLab https://help.bandlab.com/hc/en-us/articles/63415042774553-An-update-to-BandLab-s-Free-Plan",
            "Prix : Bedroom Producers Blog (25/12/2026) https://bedroomproducersblog.com/2026/12/25/bandlab-studio-no-longer-free/",
            "310babii : LA Weekly https://www.laweekly.com/?p=593826 ; https://en.wikipedia.org/wiki/Soak_City_(Do_It)",
        ],
    },
    "reel-fflex-two-fs": {
        "titre": "Why two F's? (reel dédié à fflex)",
        "numero": 9,
        "personnages": "fflex en 3D (validé par le propriétaire le 27/12), la mascotte raconte",
        "forme": "deux F géants, et un trône à côté de Drake (cité, jamais dessiné)",
        "lecon": "qui est fflex, et pourquoi deux F.",
        "stalak": "l'outil qui a monté son vrai snippet, montré 8 secondes avec son futur son.",
        "plans": [
            ("fflex devant deux F géants, titre « WHY TWO F's? ».", "Why does this rapper spell flex with two F's?", "Pourquoi ce rappeur écrit flex avec deux F ?"),
            ("Le F jaune bâille. Le F rouge tombe du ciel, tout tremble.", "One was too boring. The second one's for pressure.", "Un seul, c'était trop ennuyeux. Le deuxième, c'est pour la pression."),
            ("Son nom, le drapeau du Canada, puis le projecteur et les flashs.", "This is fflex. He's from Canada, and he wants to be the next superstar.", "Voici fflex. Il vient du Canada, et il veut être la prochaine superstar."),
            ("Deux trônes en haut d'une montagne : une plaque « DRAKE » sur le premier, vide ; il s'assoit sur le deuxième.", "In his head? There's Drake… and then there's him. That's it.", "Dans sa tête ? Il y a Drake… et puis il y a lui. C'est tout."),
            ("Son téléphone, 2024, puis 12 téléphones jaillissent.", "Big talk? Look at the work. He started on BandLab in 2024. Up to twelve TikToks… in one day!", "Grande gueule ? Regarde le travail. Il a commencé sur BandLab en 2024. Jusqu'à douze TikToks… en un jour !"),
            ("Une foule hurle. Il chante, yeux fermés. Une vieille radio.", "And while the whole underground is screaming… he sings. 'Cause he grew up on his mom's music.", "Et pendant que tout l'underground hurle… lui, il chante. Parce qu'il a grandi avec la musique de sa mère."),
            ("Le compteur monte à 493,127, puis une scène, la salle saute.", "99 Problems? Almost five hundred thousand streams. October? He opened for Vax in Toronto.", "99 Problems ? Presque cinq cent mille écoutes. Octobre ? Il a fait la première partie de Vax à Toronto."),
            ("Le titre « CANADIAN » claque, les feuilles d'érable tombent.", "His new one's called Canadian. Of course it is.", "Son nouveau s'appelle Canadian. Évidemment."),
            ("Un disque sous cadenas, trois prises, clac, un seul montage. Puis son vrai snippet.", "But this one? Not out yet. Three takes, one tree. stalak.app cut it on the beat. Listen.", "Mais celui-là ? Pas encore sorti. Trois prises, un arbre. stalak.app l'a monté sur le rythme. Écoute."),
            ("Les deux trônes, puis un seul F ; le deuxième retombe : c'est la première image.", "So… next superstar, or too early? Comment one F… or two.", "Alors… prochaine superstar, ou trop tôt ? Commente un F… ou deux."),
        ],
        "hooks": [("WHY TWO F's?", True, "TWO F's", "Why does this rapper spell flex with two F's?", "Une question toute simple sur son nom.")],
        "legende": "next superstar outta Canada, or too early? F or FF 👇 unreleased fflex at the end 👀 #fflex #canadianrap #undergroundrap #newmusic #rapper",
        "motsCles": ["fflex", "fflex canadian", "99 problems fflex", "underground rap"],
        "pourquoi": "demande du propriétaire (27/12) : fflex est en train de percer.",
        "savoir": "faire confirmer par fflex la phrase sur Drake et l'extrait de son futur son avant de poster ; relever les écoutes de « 99 problems » la veille.",
        "nouveau": "fflex, les deux F, les deux trônes",
        "sources": ["Voir docs/marketing/formats/REEL_FFLEX.md"],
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
        "slot": max(1, v["numero"] - 1),  # l'ordre dans la liste « À valider » ; la n° 1 est déjà faite
        "statut": "script",
        "tour": 1,
        "compte": "principal",
        "date": "",
        "heure": "",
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
        "enAttente": "Pas encore de date : rien n'est publié sans ton accord.",
        "sources": v["sources"],
        "majPar": "marketing",
        "majLe": MAJ,
    }


if __name__ == "__main__":
    os.makedirs(os.path.join(ICI, "fiches"), exist_ok=True)
    for cle, v in VIDEOS.items():
        f = fiche(cle, v)
        with open(os.path.join(ICI, "fiches", cle + ".json"), "w", encoding="utf-8") as sortie:
            json.dump(f, sortie, ensure_ascii=False, indent=1)
            sortie.write("\n")
        print(cle, "|", f["duree"], "|", len(f["script"]), "caractères |", len(json.dumps(f, ensure_ascii=False).encode()), "octets")
