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

# Depuis le 28/12, 12 h 52 (« je veux des sujets de vidéos qui ont déjà fait leurs preuves ») : on part d'une vidéo qui a percé,
# on garde sa question, son ordre, son rythme et sa façon de finir. Chaque plan dit ce que l'originale raconte à ce moment-là.
# Les phrases restent les nôtres : le texte d'un autre créateur n'est ni recopié ni traduit ligne à ligne.
TETE_O = """DURÉE : environ {duree} s, en boucle. EN ANGLAIS. La mascotte raconte et fait toutes les voix (la voix D, déjà choisie).
LA VIDÉO QUI A DÉJÀ PERCÉ : {originale}.
CE QU'ON GARDE D'ELLE : {garde}.
CE QUI EST À NOUS : {anous}.
PERSONNAGES : {personnages}.
LA QUESTION : en très gros dès la toute première image. Ensuite elle reste en petit, tout en haut.
SOUS-TITRES : du début à la fin, mot par mot, pile quand elle parle. Le mot fort en jaune.
DYNAMISME : une nouvelle image toutes les 1,5 à 2 secondes. Un seul fil du début à la fin : {forme}.
CE QUE LE RAPPEUR APPREND : {lecon}
OÙ EST STALAK : {stalak}
"""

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
        "titre": "What does a rap manager actually do? (Mister Twenty trie les offres)",
        "numero": 3,
        "slot": 3,
        "tour": 2,
        "date": "2026-12-29",
        "heure": "18 h 00",
        "enAttente": "Heure proposée : mardi 29 à 18 h à Paris, midi à New York. Version 2 : même déroulé que la vidéo du Tonton, Stalak au milieu. Rien n'est fabriqué ni publié sans ton accord.",
        "majLe": "2026-12-28T12:25:00Z",
        "originale": "« À quoi sert un manager ? » de Tonton du rap, une des 4 vidéos que tu m'as envoyées le 24/12 : 190 000 vues sur TikTok, sa plus vue là-bas, et 83 500 sur Instagram (relevé le 24/12) https://www.tiktok.com/@tonton.du.rap",
        "garde": "tout son déroulé, dans le même ordre : la question, la réponse en trois mots, un rappeur dont le son décolle, un club, un label et une marque qui appellent en même temps, lui qui dit oui à tout, le manager qui freine et qui trie, le planning, la différence avec le label, la commission, le petit concert puis le gros, et la chute sur ce que le manager risque",
        "anous": "les phrases, les règles et les prix des États-Unis (15 à 20 % au lieu de 10 à 15 %), nos personnages, et « vingt pour cent de zéro, c'est zéro »",
        "personnages": f"{LIL_PUDDLE} ; {MISTER_TWENTY} (déjà vus dans la vidéo du disque d'or)",
        "forme": "le téléphone qui n'arrête pas de sonner",
        "lecon": "un manager fait tout sauf la musique : il trie, il négocie, il organise, contre 15 à 20 % de ce que tu gagnes. S'il n'y a rien à gagner, il ne vient pas.",
        "stalak": "4 secondes, au milieu : pendant que le manager travaille, le rappeur fait du bruit. L'argent, ce que tout le monde attend, arrive après.",
        "plans": [
            ("Igloo. La question remplit l'écran. La mascotte sort la tête d'une montagne de téléphones qui sonnent tous en même temps.",
             "What does a rap manager actually do?", "Il fait quoi en vrai, un manager de rap ?",
             "à quoi sert un manager ?"),
            ("Mister Twenty tombe du plafond, cinq téléphones dans les ailes, un contrat dans le bec, un agenda sur la tête. On lui tend un micro : il le jette.",
             "Everything… except rap.", "Tout… sauf rapper.",
             "à tout, sauf à faire la musique"),
            ("Lil Puddle regarde son téléphone : le compteur grimpe jusqu'à 100,000. Il gonfle de fierté. Petit texte : « example ».",
             "Lil Puddle's song just passed a hundred thousand plays.", "Le son de Lil Puddle vient de passer les cent mille écoutes.",
             "le morceau de son rappeur, Yaz, décolle"),
            ("Trois téléphones tombent du ciel : « CLUB », « LABEL », « HAT BRAND ». Il tamponne « YES » sur chacun, puis sur la caméra.",
             "Now everybody's calling. A club, a label, a hat brand. He goes: yes, yes, YES!", "Maintenant tout le monde l'appelle. Un club, un label, une marque de chapeaux. Il fait : oui, oui, OUI !",
             "un club, un label et une marque l'appellent, il dit oui à tout"),
            ("Mister Twenty arrive en glissade sur le ventre et lui remonte l'écharpe sur la bouche. Arrêt net.",
             "His manager, Mister Twenty, goes: whoa, whoa, whoa.", "Son manager, Mister Twenty, fait : oh, oh, oh.",
             "le manager arrive et le freine"),
            ("Trois coups secs, trois images : le chapeau part à la poubelle, l'étiquette du club passe de « $500 » à « $1,000 », le pingouin lit le contrat à la loupe.",
             "The hat brand? No. The club? Double it. The label? Let me read that first.", "La marque de chapeaux ? Non. Le club ? Deux fois plus. Le label ? Laisse-moi lire d'abord.",
             "il renvoie la marque, renégocie, et s'occupe du club"),
            ("Un planning en glace se remplit : « MON studio », « WED interview », « SAT show ». Lil Puddle attend, les bras ballants.",
             "He books the studio, the interview, the show. Puddle's only job? Make noise.", "Il réserve le studio, l'interview, le concert. Le seul boulot de Puddle ? Faire du bruit.",
             "il fait le planning, avec le studio, l'interview et le concert"),
            ("Lil Puddle se filme : trois vraies prises se collent, clac, en un vrai montage Stalak, qui change d'image sur chaque temps. Le logo et « stalak.app » arrivent. Tous les téléphones se remettent à sonner.",
             "So Puddle films three takes, and stalak.app cuts them on the beat.", "Alors Puddle filme trois prises, et stalak.app les monte sur le rythme.",
             "rien, c'est notre passage"),
            ("Le morse du label pousse Mister Twenty hors de l'image, paie le studio avec une liasse et enferme la chanson dans un coffre.",
             "And don't mix him up with the label! The label pays for your music… and owns it.", "Et ne le confonds pas avec le label ! Le label paie ta musique… et elle est à lui.",
             "manager et producteur, ce n'est pas pareil, le producteur paie le studio et possède le morceau"),
            ("Mister Twenty retourne ses poches : vides. Puis il sort une part de gâteau : « 20% ». Petit texte : « usually 15 to 20% ».",
             "Mister Twenty owns nothing. He takes twenty percent.", "Mister Twenty ne possède rien. Il prend vingt pour cent.",
             "lui touche une commission, 10 à 15 % maximum en France"),
            ("Une petite scène et trois spectateurs : « $500 », une pièce glisse vers le pingouin, « $100 ». La scène grandit d'un coup en festival : « $100,000 », une montagne de billets, « $20,000 ». Petit texte : « example ».",
             "Five-hundred-dollar show? He gets a hundred. Hundred-thousand-dollar festival? TWENTY thousand.", "Concert à cinq cents dollars ? Il touche cent. Festival à cent mille ? VINGT mille.",
             "sur un concert à 500 €, il touche 50 à 75 € ; sur 100 000 €, 10 000 à 15 000 €"),
            ("Une calculatrice en glace : « 20% × 0 = 0 ». Puis un téléphone : dix messages envoyés, dix fois « seen ».",
             "And twenty percent of zero? Zero. That's why they don't answer your DMs.", "Et vingt pour cent de zéro ? Zéro. C'est pour ça qu'ils ne répondent pas à tes messages.",
             "rien, c'est notre ajout"),
            ("Le morse perd un billet, il hausse les épaules. Mister Twenty, lui, vieillit d'un coup devant un calendrier qui défile : barbe blanche, canne.",
             "A label can lose money on you. A manager can lose YEARS.", "Avec toi, un label peut perdre de l'argent. Un manager peut perdre des ANNÉES.",
             "le producteur mise son argent, le manager mise son temps"),
            ("Tous les téléphones s'entassent sur la mascotte : la question revient, c'est exactement la première image, la vidéo boucle.",
             "So before you go look for one, ask yourself…", "Alors avant d'en chercher un, demande-toi…",
             "il finit sur « abonne-toi » ; nous, on retombe sur la question"),
        ],
        "hooks": [
            ("WHAT DOES A RAP MANAGER ACTUALLY DO?", True, "ACTUALLY DO", "What does a rap manager actually do?",
             "Sa question, en anglais. Un mot que tout le monde emploie sans savoir. « Il fait quoi en vrai, un manager de rap ? »"),
            ("WHY WON'T MANAGERS ANSWER YOUR DMS?!", False, "YOUR DMS", "Why won't managers answer your DMs?!",
             "Une galère que beaucoup ont vécue, avec la réponse en une phrase : vingt pour cent de zéro, c'est zéro. « Pourquoi les managers ne répondent pas à tes messages ?! »"),
            ("DO YOU NEED A MANAGER TO BLOW UP?", False, "NEED", "Do you even NEED a manager to blow up?",
             "Parle direct au rappeur qui en cherche un, et fait débattre en commentaire. « Il te FAUT un manager pour percer ? »"),
        ],
        "legende": "Everything… except rap. Do you have a manager, or is it still you? #musicmanager #rapper #musicbusiness #independentartist #hiphop",
        "motsCles": ["what does a music manager do", "rap manager percentage", "how to get a manager as a rapper", "independent artist", "music business"],
        "pourquoi": "chez Tonton du rap, c'est la vidéo la plus vue sur TikTok : 190 000 vues, plus 83 500 sur Instagram (relevé le 24/12). Et elle suit ta vidéo du disque d'or, avec les mêmes personnages, 24 heures après.",
        "savoir": "les écoutes et les prix des concerts sont un exemple, et c'est écrit à l'écran. Aux États-Unis, un manager prend en général 15 à 20 %. Un label qui paie la musique et en devient propriétaire, c'est le contrat classique : il en existe d'autres.",
        "nouveau": "la montagne de téléphones, le planning en glace, la scène qui grandit (Lil Puddle, Mister Twenty et le morse existent déjà)",
        "sources": [
            "Un manager prend en général 15 à 20 % : Sonicbids https://blog.sonicbids.com/understanding-artist-management-agreements-part-3-how-are-managers-paid-and-how-much ; 10 à 20 %, et la liste de ce qu'il fait : Splice https://splice.com/blog/?p=7727",
            "Le déroulé de la vidéo d'origine : relevé image par image sur le fichier envoyé par le propriétaire le 24/12.",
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
        "titre": "Would you post your song 470 times? (SAINT KID)",
        "numero": 5,
        "slot": 2,
        "tour": 3,
        "date": "2026-12-29",
        "heure": "3 h 00",
        "enAttente": "Heure proposée : cette nuit, 3 h du matin à Paris, 21 h à New York. Version 3 : un seul artiste, au plus près des deux vidéos qui ont percé. Rien n'est fabriqué ni publié sans ton accord.",
        "majLe": "2026-12-28T12:25:00Z",
        "originale": "@katoproducer sur TikTok, « Would you post your song 470 times? », 795 528 vues https://www.tiktok.com/@katoproducer/video/7716594839218867487 ; la même histoire chez @channing.mitzell, 504 867 vues https://www.tiktok.com/@channing.mitzell/video/7710024296353074446 (relevé le 28/12)",
        "garde": "sa question mot pour mot, et le même ordre : juillet et ses 26 posts, septembre et ses 109 posts, octobre et ses 470 posts, le post à 7 millions, celui à 2 millions trois jours après, puis la leçon",
        "anous": "les phrases, la boule de neige qui est la chanson, et une durée deux à trois fois plus courte (la sienne fait 2 min 25)",
        "personnages": "Lil Puddle, le bonhomme de neige rappeur, qui abandonne à la place de tout le monde. SAINT KID est vrai : on dit son nom, on ne le dessine pas",
        "forme": "la boule de neige, qui est la chanson",
        "lecon": "des posts sans vues ne veulent pas dire que la chanson est mauvaise. On garde la chanson, on change la vidéo.",
        "stalak": "4 secondes, au milieu, comme l'outil de la mascotte (« Me? »). On ne dit jamais que SAINT KID a utilisé Stalak. Les 7 millions arrivent après.",
        "plans": [
            ("Montagne, la nuit. Un mur géant de 470 téléphones, tous avec la même note de musique. La question remplit l'écran. La mascotte, toute petite devant, se retourne d'un coup vers toi, une boule de neige à la main avec la même note dedans.",
             "Would you post your song… four hundred and seventy times?!", "Tu posterais ta chanson… quatre cent soixante-dix fois ?!",
             "le titre de sa vidéo, la même question"),
            ("Le mur s'éteint d'un coup. Derrière, des milliers de sièges en glace, tous vides. Petit texte : « 470 posts, counted by Channing Mitzell ».",
             "SAINT KID did. And for three months… almost nobody cared.", "SAINT KID l'a fait. Et pendant trois mois… presque tout le monde s'en fichait.",
             "il a posté le même morceau 470 fois avant que ça prenne"),
            ("« JULY ». La mascotte lance la même boule en rafale sur un téléphone géant en glace. Compteur « POSTS 26 », et sous chaque impact un minuscule « 204 views ».",
             "July. First week, he posts it twenty-six times. About two hundred views each.", "Juillet. La première semaine, il la poste vingt-six fois. À peu près deux cents vues à chaque fois.",
             "juillet, première semaine, 26 posts à 204 vues en moyenne"),
            ("« SEPTEMBER ». La mascotte devient une machine à lancer. Le compteur claque à chaque impact jusqu'à 109, une horloge tourne comme une folle.",
             "September. A hundred and nine posts… in ONE week. That's fifteen a day!", "Septembre. Cent neuf posts… en UNE semaine. Ça fait quinze par jour !",
             "septembre, 109 posts en une semaine, plus de 15 par jour"),
            ("La boule reste au milieu et le décor change d'un coup derrière elle : igloo, banquise, montagne. Elle se casse en trois téléphones : trois vraies prises. Clac : un vrai montage Stalak sort, puis un autre, puis un autre. Le logo et « stalak.app » arrivent.",
             "Same song, new video. Me? I film three takes, and stalak.app cuts me a new one every time.", "Même chanson, nouvelle vidéo. Moi ? Je filme trois prises, et stalak.app m'en monte une nouvelle à chaque fois.",
             "il ne se répète pas, il cherche une autre accroche, un autre passage (lui le dit à la fin)"),
            ("« OCTOBER ». Le compteur claque sur 470. Les sièges sont toujours vides, sauf un : un bonhomme de neige qui dort.",
             "October. Release week. He's at four hundred and seventy… and still no hit.", "Octobre. La semaine de la sortie. Il en est à quatre cent soixante-dix… et toujours rien.",
             "octobre, semaine de la sortie, 470 posts"),
            ("Igloo. Lil Puddle, la main sur l'interrupteur : il éteint tout. Noir.",
             "This is where everybody quits.", "C'est là que tout le monde arrête.",
             "chez Channing Mitzell, un mot à ceux qui ont abandonné après 10, 20 ou 30 posts"),
            ("Dans le noir, une seule boule tombe du ciel. Silence… et toute la montagne descend. Le compteur de vues s'affole jusqu'à 7,000,000. Petit texte : « Nov. 5, 2026 ».",
             "He doesn't. November… ONE post. SEVEN MILLION views.", "Pas lui. Novembre… UN post. SEPT MILLIONS de vues.",
             "un post à 7,2 millions de vues"),
            ("Une deuxième boule tombe à côté : « +2,000,000 ». La mascotte surfe sur l'avalanche.",
             "Three days later? Two million more.", "Trois jours plus tard ? Deux millions de plus.",
             "trois jours après, un autre à 2,1 millions"),
            ("Elle ouvre la boule : dedans, la même note qu'au début. Les sièges se remplissent de bonshommes de neige, téléphones allumés.",
             "And it's the SAME song! He didn't need a new one. He needed one more post.", "Et c'est la MÊME chanson ! Il n'avait pas besoin d'une nouvelle. Il avait besoin d'un post de plus.",
             "toi, tu en as marre de ta chanson, mais le reste du monde ne l'a pas encore entendue"),
            ("Lil Puddle rallume la lumière et ramasse sa boule. La mascotte la lui prend des mains, le mur de 470 téléphones se rallume derrière elle : c'est exactement la première image, la vidéo boucle.",
             "So before you give up on yours, ask yourself…", "Alors avant d'abandonner la tienne, demande-toi…",
             "il finit sur « abonne-toi » ; nous, on retombe sur la question"),
        ],
        "hooks": [
            ("WOULD YOU POST YOUR SONG 470 TIMES?", True, "470 TIMES", "Would you post your song… four hundred and seventy times?!",
             "La question de la vidéo à 795 000 vues, mot pour mot. On a tout de suite une réponse, donc envie de commenter. « Tu posterais ta chanson 470 fois ?! »"),
            ("THIS HIT FLOPPED 470 TIMES FIRST?!", False, "FLOPPED", "This hit flopped… four hundred and seventy times FIRST?!",
             "Le début de l'autre vidéo qui a percé : un tube qui a d'abord été un bide. « Ce tube a fait un bide… quatre cent soixante-dix fois AVANT ?! »"),
            ("WHEN DO YOU GIVE UP ON A SONG?", False, "GIVE UP", "When do you give up on a song?",
             "Parle directement à celui qui vient de sortir un son. « À partir de quand tu abandonnes une chanson ? »"),
        ],
        "legende": "470 posts. One song. Would you have quit? #musicmarketing #rapper #independentartist #newmusic #hiphop",
        "motsCles": ["how many times to post a song", "promote a song on TikTok", "song promotion", "saint kid best side", "independent artist"],
        "pourquoi": "les deux vidéos qui racontent cette histoire ont fait 795 528 et 504 867 vues en moins de six semaines (relevé le 28/12). C'est aussi le sujet le plus proche de Stalak : une chanson, plein de vidéos.",
        "savoir": "les vues par post sont montées un peu avant la sortie (3 200 en moyenne au mieux), donc la voix dit « still no hit » et pas « toujours deux cents vues ». Le post à 7 millions était un simple diaporama de 2 images, pas un montage : la voix dit « one post », jamais « one video ». SAINT KID chante, il ne rappe pas : la voix ne dit donc pas « rapper ».",
        "nouveau": "le mur de 470 téléphones, la salle aux sièges vides, l'interrupteur (3 scènes sont déjà dessinées)",
        "sources": [
            "SAINT KID, « Best Side » : 26 posts à 204 vues de moyenne la 1re semaine, 109 posts la semaine du 28/09, 470 posts avant la semaine de sortie (12/10/2026), un post à 7,2 millions de vues le 5/11, un autre à 2,1 millions trois jours après. Comptage semaine par semaine de Channing Mitzell (TikTok, 19/11/2026) https://www.tiktok.com/@channing.mitzell/video/7710024296353074446 ; étude de cas Redlist https://www.redlist.com/viral-tiktok-song-case-study-saint-kid ; Kato On The Track (TikTok, 7/12/2026) https://www.tiktok.com/@katoproducer/video/7716594839218867487",
            "Stalak : « Shuffle » donne un nouveau montage à chaque fois avec les mêmes prises (src/app.js et site_src/llms.txt, relus le 24/12).",
        ],
    },
    "rap-09-don-toliver": {
        "titre": "Why did Don Toliver sleep in a car? (un CD pour Joe Budden)",
        "numero": 9,
        "slot": 1,
        "date": "2026-12-29",
        "heure": "1 h 00",
        "enAttente": "Heure proposée : cette nuit, 1 h du matin à Paris, 19 h à New York. Rien n'est fabriqué ni publié sans ton accord.",
        "majLe": "2026-12-28T12:25:00Z",
        "originale": "@rising.charts sur TikTok, 903 925 vues https://www.tiktok.com/@rising.charts/video/7696242427669122334 ; la même histoire chez @Kurrco sur X, 836 625 vues https://x.com/Kurrco/status/2104973564021481944 ; et chez @bars sur TikTok, 523 702 vues https://www.tiktok.com/@bars/video/7709261486354418975 (relevé le 28/12)",
        "garde": "la même histoire, dans le même ordre (les boîtes de Houston, New York, le CD, la nuit dehors, Joe Budden, Travis Scott, aujourd'hui), le même « avant la gloire », et la même question posée au public à la fin. Du reel sur Che (181 456 vues) : la question bizarre sur un rappeur dès la première seconde, et un seul objet du début à la fin",
        "anous": "les phrases, les chiffres revérifiés, la voiture qui se transforme, et la chute sur l'essence",
        "personnages": "la mascotte joue le rôle de Don Toliver. Don Toliver, Joe Budden et Travis Scott sont vrais : on dit leur nom, on ne les dessine pas",
        "forme": "la voiture, qui devient un hôtel, puis un wagon de montagnes russes, puis une fusée",
        "lecon": "avant d'être connu, il faut mettre sa musique dans les mains des gens, un par un. Hier c'était un CD, aujourd'hui c'est un snippet.",
        "stalak": "4 secondes, au milieu, juste après la phrase de Joe Budden : « arrête de distribuer des CD ». On ne dit jamais que Don Toliver a utilisé Stalak. Les deux révélations (Travis Scott, puis les deux albums numéro 1) arrivent après.",
        "plans": [
            ("New York en glace, la nuit, sous la neige. Une petite voiture seule, à moitié recouverte. La question remplit l'écran. Derrière la vitre embuée, la mascotte dort, la joue écrasée contre le carreau, un CD serré dans les bras. Elle ouvre un œil.",
             "Why did Don Toliver sleep in a car… just to hand out a CD?", "Pourquoi Don Toliver a dormi dans une voiture… juste pour donner un CD ?",
             "avant la gloire, Don Toliver fait tout ce qu'il peut pour qu'on écoute sa musique"),
            ("La voiture recule à toute vitesse, le décor devient Houston : un néon « CLUB », une horloge « 2:00 AM ». La mascotte court derrière un pingouin DJ, son CD à bout de bras. La porte lui claque au nez.",
             "Before the fame, he's in Houston clubs every week, till two in the morning, chasing DJs to play his song.", "Avant la gloire, il est dans les boîtes de Houston chaque semaine, jusqu'à deux heures du matin, à courir après les DJ pour qu'ils passent son morceau.",
             "il fait les boîtes de Houston et supplie les DJ de passer sa musique"),
            ("Une tirelire en glace éclate. La route défile, un panneau « NEW YORK ». La pancarte de la voiture passe de « RENTAL » à « HOTEL », un bonnet de nuit tombe sur la tête de la mascotte.",
             "Then he saves up, goes all the way to New York, rents a car… and that's also his hotel.", "Ensuite il économise, il va jusqu'à New York, il loue une voiture… et c'est aussi son hôtel.",
             "il va à New York juste pour distribuer ses CD, et il dort sur place"),
            ("Un réveil saute : « 6:00 AM ». Une main gantée passe devant la vitre. La mascotte jaillit de la voiture et lui tend le CD.",
             "Six in the morning, Joe Budden walks by. Don hands him the CD.", "Six heures du matin, Joe Budden passe. Don lui tend le CD.",
             "il réussit à en donner un à Joe Budden"),
            ("La main prend le CD, puis tamponne « NO MORE CDs » sur la pile. La pile s'écroule. Petit texte : « Joe Budden, on video, 2017 ».",
             "Joe takes it, and says: stop handing CDs out!", "Joe le prend, et lui dit : arrête de distribuer des CD !",
             "Joe ne l'a sûrement jamais écouté"),
            ("Un CD de la pile s'ouvre comme un téléphone : trois vraies prises dedans. Clac : un vrai montage Stalak, qui change d'image sur chaque temps. Le logo et « stalak.app » arrivent, et le snippet s'envole vers cent téléphones.",
             "And he's right! Today you hand out snippets. Three takes, stalak.app cuts them on the beat.", "Et il a raison ! Aujourd'hui, tu distribues des snippets. Trois prises, stalak.app les monte sur le rythme.",
             "rien, c'est notre passage"),
            ("Retour à la voiture. Dix pages de calendrier s'arrachent. La voiture grimpe sur des rails : c'est devenu un wagon de montagnes russes, au-dessus d'une fête foraine en glace. Petit texte : « “Can't Say”, Aug. 3, 2018 ».",
             "But Don? Ten months later… he's on Travis Scott's album.", "Et Don ? Dix mois plus tard… il est sur l'album de Travis Scott.",
             "environ un an plus tard, il entre en contact avec Travis Scott"),
            ("Le wagon plonge et traverse un énorme contrat en papier : « SIGNED ». Petit texte : « Aug. 6, 2018 ».",
             "Three days after that, Travis signs him.", "Trois jours après, Travis le signe.",
             "et Travis le signe"),
            ("Le wagon atterrit sur une marche « #1 ». Boum : une deuxième marche « #1 » pousse à côté. Petit texte : « Billboard 200, 2026 ».",
             "And this year? TWO number one albums. Octane… and Nitrous.", "Et cette année ? DEUX albums numéro un. Octane… et Nitrous.",
             "aujourd'hui, c'est un des plus gros artistes, et il a peut-être fait l'album de l'année"),
            ("La marche devient une pompe à essence. L'aiguille monte jusqu'au rouge, la petite voiture crache des flammes et part comme une fusée.",
             "He slept in the car. Now he names his albums after the gas.", "Il dormait dans la voiture. Maintenant il donne à ses albums des noms d'essence.",
             "tout ce travail a payé"),
            ("Elle passe la tête par la vitre et te tend son CD, droit dans la caméra. La voiture freine, la neige retombe dessus, la question revient : c'est exactement la première image, la vidéo boucle.",
             "So how far would YOU go, for one person to press play?", "Alors toi, tu irais jusqu'où pour qu'une seule personne appuie sur play ?",
             "sous la vidéo, la question au public : tu te battrais autant pour ton rêve ?"),
        ],
        "hooks": [
            ("WHY DID DON TOLIVER SLEEP IN A CAR?", True, "IN A CAR", "Why did Don Toliver sleep in a car… just to hand out a CD?",
             "Un nom que tout le monde connaît et un détail absurde, tout de suite. C'est le début du reel sur Che, avec l'histoire qui a le plus marché. « Pourquoi Don Toliver a dormi dans une voiture… juste pour donner un CD ? »"),
            ("WOULD YOU SLEEP IN A CAR FOR ONE LISTEN?", False, "ONE LISTEN", "Would you sleep in a car… for ONE listen?!",
             "La question que @rising.charts pose à la fin, mise au début. Elle fait répondre en commentaire. « Tu dormirais dans une voiture… pour UNE écoute ?! »"),
            ("HE LIVED IN A RENTAL. THEN TWO #1 ALBUMS?!", False, "TWO #1", "From a rental car… to TWO number one albums?!",
             "Le grand écart d'abord, comme chez @bars. « D'une voiture de location… à DEUX albums numéro un ?! »"),
        ],
        "legende": "He slept in a rental car just to hand out a CD. Would you? #dontoliver #travisscott #rapper #hiphop #independentartist",
        "motsCles": ["don toliver before the fame", "don toliver joe budden cd", "how don toliver blew up", "octane nitrous album", "rappers before they were famous"],
        "pourquoi": "c'est l'histoire « avant la gloire » la mieux prouvée que j'ai trouvée : quatre vidéos de trois comptes, entre 373 000 et 904 000 vues, toutes depuis fin septembre (relevé le 28/12). Et il vient de sortir son deuxième album numéro 1 de l'année, donc on le cherche en ce moment.",
        "savoir": "la vidéo d'origine dit aussi qu'il conduisait un Uber en faisant écouter ses sons aux passagers : je n'ai trouvé aucune source sérieuse, je l'ai laissé de côté. La phrase de Joe Budden est vraie, dite sur la vidéo de 2017. Si un jour tu en fais une publicité payante, il faudra une version sans les vrais noms.",
        "nouveau": "la rue de New York en glace, la petite voiture (enneigée, hôtel, wagon, fusée), le CD, la pompe à essence",
        "sources": [
            "New York, la voiture de location où ils ont dormi, et Joe Budden qui prend le CD en disant « stop handing CDs out » : HotNewHipHop (3/03/2023) https://www.hotnewhiphop.com/640400-don-toliver-remembers-joe-buddens-support-before-the-fame ; vidéo du 29/09/2017, 6 h du matin : Kurrco (X, 29/09/2026) https://x.com/Kurrco/status/2104973564021481944",
            "Les boîtes de Houston jusqu'à 2 h, les DJ, l'argent mis de côté pour le voyage : Complex (2020) https://www.complex.com/music/don-toliver-cactus-jack-interview-heaven-or-hell",
            "« Can't Say » sur ASTROWORLD (3/08/2018), signature chez Cactus Jack annoncée le 6/08/2018 : https://en.wikipedia.org/wiki/Don_Toliver",
            "2026, deux albums numéro 1 au Billboard 200, « Octane » et « Nitrous » : Hypebeast (12/2026) https://hypebeast.com/2026/12/don-toliver-nitrous-debuts-no-1-billboard-200-his-second-chart-topper-2026",
            "Le reel sur Che, 181 456 vues en deux jours et demi, compte de 570 abonnés : https://www.instagram.com/reel/DhZblsSTXq7/ (relevé le 28/12)",
            "Stalak : prises calées et coupées sur le rythme (src/app.js et site_src/llms.txt).",
        ],
    },
    "rap-03-too-old": {
        "titre": "Is 25 too old to blow up? (Jay-Z, Rick Ross, 2 Chainz)",
        "numero": 6,
        "slot": 6,
        "tour": 2,
        "enAttente": "En réserve depuis le 28/12 : tu préfères des sujets qui ont déjà percé ailleurs. Rien n'est fabriqué ni publié sans ton accord.",
        "majLe": "2026-12-28T12:25:00Z",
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
    "rap-07-what-happened-to-triller": {
        "titre": "What happened to Triller? (K.O. en trois rounds)",
        "numero": 7,
        "slot": 7,
        "tour": 2,
        "enAttente": "En réserve depuis le 28/12 : tu préfères des sujets qui ont déjà percé ailleurs. Rien n'est fabriqué ni publié sans ton accord.",
        "majLe": "2026-12-28T12:25:00Z",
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
    for _, voix, *_ in plans:
        t += max(1.5, mots(voix) / DEBIT)  # un plan de moins d'une seconde et demie ne se lit pas
        fins.append(t)
    mn = lambda s: f"{round(s) // 60}:{round(s) % 60:02d}"
    return [f"{mn(a)}-{mn(b)}" for a, b in zip(fins, fins[1:])], round(t)


def fiche(cle, v):
    codes, duree = minutages(v["plans"])
    tete, pied = (TETE_O, PIED) if "originale" in v else (TETE, PIED) if "personnages" in v else (TETE_A, PIED_A)
    lignes = [tete.format(duree=duree, **{c: v.get(c) for c in ("originale", "garde", "anous", "personnages", "forme", "lecon", "stalak")})]
    for tc, (image, voix, fr, *eux) in zip(codes, v["plans"]):
        lignes.append(f"{tc} · {image}\n" + "".join(f"L'ORIGINALE, à ce moment : {e}{'' if e.endswith('?') else '.'}\n" for e in eux) + f"VOIX : « {voix} »\n({fr})\n")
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
