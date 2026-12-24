#!/usr/bin/env python3
"""Les scripts des vidéos « Questions rap » : une seule source, écrite ici, d'où sortent les fiches de Studio Stalak.

  python3 -I promo/questions-rap/scripts.py        écrit fiches/<id>.json (une par vidéo)

Les textes dits (VOIX) sont ceux que le propriétaire valide dans Studio Stalak : après son accord, on n'y touche plus
sans lui redemander. La question ouvre la vidéo tout de suite, sans « HEY! » (sa remarque du 24/12, 14 h 16).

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

TETE = """DURÉE : environ {duree} s, en boucle. EN ANGLAIS, la mascotte parle seule (voix ElevenLabs).
LA QUESTION : en très gros dès la toute première image. Ensuite elle reste en petit, tout en haut, jusqu'à la réponse.
SOUS-TITRES : du début à la fin, mot par mot, pile quand elle parle. Le mot fort en jaune.
DYNAMISME : une nouvelle image toutes les 2 à 3 secondes (zoom, décor qui change, objet qui se transforme). Une seule forme du début à la fin : {forme}.
CE QUE LE RAPPEUR APPREND : {lecon}
OÙ EST STALAK : {stalak}
"""

PIED = """
POURQUOI CE SUJET : {pourquoi}
{savoir}
PERSONNAGE ET DÉCORS : la mascotte 3D et les 3 décors sont déjà validés, """ + MASCOTTE + """. Nouveau, à te montrer en image avant de fabriquer : {nouveau}."""

VIDEOS = {
    "rap-01-actually-rich": {
        "titre": "Are rappers actually rich? (Drake et ses bijoux empruntés)",
        "slot": 1,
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
        "savoir": "À SAVOIR : Drake parle de l'époque de « Take Care » (2011), pas d'aujourd'hui. C'est lui qui accuse ses managers et ses labels de l'époque : la voix reprend ses mots et on ne nomme personne.",
        "nouveau": "la chaîne et la table en or, le miroir en glace, le public en bonshommes de neige",
        "sources": [
            "Drake, « When Take Care came out, I was $7 million in debt », « I borrowed all this jewelry », et la raison qu'il donne, « because of management, labels at the time », « people taking bread from me » sans le remarquer, dit dans son live du 16/12/2026 : Complex (17/12/2026) https://www.complex.com/music/a/tracewilliamcowen/drake-7-million-debt-take-care ; HotNewHipHop https://www.hotnewhiphop.com/1018490-drake-debt-take-care-adin-ross-jewelry ; Revolt https://www.revolt.tv/article/drake-christmas-livestream-biggest-moments-future-7-million-debt",
            "Pendentif en or et Rolex portés sur la pochette : Complex https://www.complex.com/style/a/backwoodsaltar/drake-take-care-jewelry-auction",
            "Une avance se rembourse sur les royalties, pas de la poche de l'artiste : DJBooth (30/07/2020) https://djbooth.net/features/2020-07-30-kreayshawn-contracts-recoupments-record-labels",
            "Nipsey Hussle, « Crenshaw » (8/10/2013) : gratuit en ligne, 1 000 exemplaires à 100 $, vendus en moins de 24 h, soit 100 000 $, dont 100 achetés par Roc Nation, le label de Jay-Z : https://en.wikipedia.org/wiki/Crenshaw_(mixtape) (cite MTV, XXL et The Fader)",
            "Stalak : prises calées et coupées sur le rythme, « Shuffle » donne un nouveau montage à chaque fois (src/app.js et site_src/llms.txt, relus le 24/12).",
        ],
    },
    "rap-02-one-song-470-times": {
        "titre": "Why did he post one song 470 times? (SAINT KID et Lil Nas X)",
        "slot": 2,
        "forme": "la boule de neige, qui est la chanson",
        "lecon": "vingt posts sans vues ne veulent pas dire que la chanson est mauvaise. On garde la chanson, on change la vidéo.",
        "stalak": "6 secondes, vers la fin, juste après la question « mais qui a le temps de faire toutes ces vidéos ? ». Aucun « télécharge l'appli ».",
        "plans": [
            ("Montagne. La question remplit l'écran. La mascotte surgit tout près, une seule boule de neige à la main, avec une note de musique dedans.",
             "Why did this kid post ONE song… four hundred and seventy times?!", "Pourquoi ce gars a posté UNE chanson… quatre cent soixante-dix fois ?!"),
            ("Elle lance la boule en rafale sur un téléphone géant en glace. Compteur « POSTS 26 », et sous chaque impact un minuscule « 204 views ».",
             "SAINT KID. First week, twenty-six posts. Two hundred views each.", "SAINT KID. Première semaine, vingt-six posts. Deux cents vues chacun."),
            ("La musique se coupe. Très gros plan : elle te regarde dans les yeux. Un flocon tombe.",
             "You'd quit, right? Be honest.", "Toi, tu arrêterais, non ? Sois honnête."),
            ("La boule reste au milieu, et tout le décor change d'un coup derrière elle : igloo, banquise, montagne la nuit. « THIS WEEK: 109 ».",
             "He didn't. Same song, new video. Same song, new video. One week, he posted a hundred and nine.", "Pas lui. Même chanson, nouvelle vidéo. Même chanson, nouvelle vidéo. Une semaine, il en a posté cent neuf."),
            ("Les pages du calendrier s'arrachent dans le vent : JULY, AUGUST, SEPTEMBER. Le compteur claque sur 470.",
             "Three months. Tiny views. Four hundred and seventy posts.", "Trois mois. Des vues minuscules. Quatre cent soixante-dix posts."),
            ("Silence. Une seule boule roule… et toute la montagne descend. Le compteur de vues s'affole jusqu'à 7,000,000. Petit texte : « posts counted by Channing Mitzell ».",
             "Then, November. One video… seven million views.", "Et là, novembre. Une vidéo… sept millions de vues."),
            ("Elle ouvre la boule : dedans, la même note qu'au début. Le public de bonshommes de neige apparaît, un par un, téléphones allumés.",
             "So was the song bad for three months? Nope. Same song! It just hadn't met its people yet.", "Alors la chanson était nulle pendant trois mois ? Non. C'est la même ! Elle n'avait juste pas encore trouvé son public."),
            ("Banquise, la nuit. Un chapeau de cow-boy tombe sur la boule, qui rebondit de cadre en cadre jusqu'à une marche « #1 ». Dix-neuf traits se gravent dans la glace.",
             "Lil Nas X did it too. Old Town Road, in meme after meme, for months. Nineteen weeks at number one.", "Lil Nas X l'a fait aussi. Old Town Road, mème après mème, pendant des mois. Dix-neuf semaines numéro un."),
            ("Igloo. Des écrans de montage s'empilent jusqu'au plafond, la mascotte disparaît derrière.",
             "But who's got time to make all those videos?", "Mais qui a le temps de faire toutes ces vidéos ?"),
            ("La boule se casse en trois téléphones : trois vraies prises. Clac, elles se collent : un vrai montage Stalak sort, puis un autre, puis un autre, sur chaque temps. Le logo et « stalak.app » arrivent.",
             "I film my song three times, and stalak.app cuts a new one every time. Right on the beat.", "Moi, je filme ma chanson trois fois, et stalak.app en monte une nouvelle à chaque fois. Pile sur le rythme."),
            ("Montagne. Elle ramasse la boule, la question revient en énorme : c'est exactement la première image, la vidéo boucle.",
             "So before you give up on your song, ask yourself…", "Alors avant de lâcher ta chanson, demande-toi…"),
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
        "savoir": "À SAVOIR : SAINT KID chante, il ne rappe pas. La voix dit donc « this kid », et Lil Nas X arrive derrière pour le côté rap. Sa vidéo à 7 millions était un simple diaporama de 2 images, pas un montage Stalak : on ne laisse jamais croire l'inverse.",
        "nouveau": "le téléphone géant en glace, le public en bonshommes de neige, le chapeau de cow-boy",
        "sources": [
            "SAINT KID, « Best Side » : 26 posts à 204 vues de moyenne la 1re semaine, 109 posts la semaine du 28/09, 470 posts avant la semaine de sortie (12/10/2026), une vidéo à 7,2 millions de vues le 5/11. Comptage semaine par semaine de Channing Mitzell (TikTok, 19/11/2026) https://www.tiktok.com/@channing.mitzell/video/7710024296353074446 ; étude de cas Redlist https://www.redlist.com/viral-tiktok-song-case-study-saint-kid ; Kato On The Track (TikTok, 7/12/2026) https://www.tiktok.com/@katoproducer/video/7716594839218867487",
            "Lil Nas X : « I promoted the song as a meme for months until it caught on to TikTok », TIME https://time.com/5561466/lil-nas-x-old-town-road-billboard ; 19 semaines n° 1, Billboard https://www.billboard.com/pro/2019-lil-nas-x-old-town-road/",
            "Stalak : « Shuffle » donne un nouveau montage à chaque fois avec les mêmes prises (src/app.js et site_src/llms.txt, relus le 24/12).",
        ],
    },
    "rap-03-too-old": {
        "titre": "Is 25 too old to blow up? (Jay-Z, Rick Ross, 2 Chainz)",
        "slot": 3,
        "forme": "un gros chiffre en glace (25, 26, 30, 34, 365, puis 25)",
        "lecon": "ce n'est pas l'âge qui bloque, c'est le temps. On fait petit, mais tous les jours.",
        "stalak": "4 secondes, dans la deuxième moitié, pendant la pause au travail. Aucun « télécharge l'appli ».",
        "plans": [
            ("Igloo. La question remplit l'écran. La mascotte jaillit d'un gâteau d'anniversaire en glace, bougies « 25 » allumées.",
             "Is twenty-five too old to blow up?", "Vingt-cinq ans, c'est trop vieux pour percer ?"),
            ("L'igloo devient un plateau de jeu télé : trois panneaux avec un « ? ». Gros texte : « GUESS THE AGE ».",
             "Quick game. How old were they when their first album came out?", "Petit jeu. Ils avaient quel âge à la sortie de leur premier album ?"),
            ("Panneau « JAY-Z ». Tic, tac, le temps de deviner, et le « 25 » devient « 26 ». Petit texte : « Reasonable Doubt, 1996 ».",
             "Jay-Z? … Twenty-six.", "Jay-Z ? … Vingt-six."),
            ("La caméra file d'un coup vers la banquise. « RICK ROSS », tic, tac, « 30 ». Petit texte : « Port of Miami, 2006 ».",
             "Rick Ross? … Thirty.", "Rick Ross ? … Trente."),
            ("Montagne. « 2 CHAINZ », tic, tac, « 34 », énorme, planté en haut d'une marche « #1 ». Petit texte : « Based on a T.R.U. Story, 2012 ».",
             "And 2 Chainz, first solo album? … Thirty-FOUR. Straight to number one.", "Et 2 Chainz, premier album solo ? … Trente-QUATRE. Direct numéro un."),
            ("Silence. La neige efface les trois noms, un par un.",
             "If they quit at twenty-five, you'd never know their names.", "S'ils avaient arrêté à vingt-cinq ans, tu ne connaîtrais même pas leurs noms."),
            ("Elle souffle la neige d'un coup. « TOO OLD » se barre, « TOO BUSY » apparaît.",
             "So no. You're not too old. You're too busy.", "Donc non. Tu n'es pas trop vieux. Tu es trop occupé."),
            ("Igloo, tard le soir. Le chiffre devient une horloge qui tourne. Elle lutte contre le sommeil devant son écran de montage, et sa chanson gèle dans un bloc de glace.",
             "You got a job. Maybe kids. And after work, who wants to spend forty minutes editing one video? That's where it dies.", "Tu as un boulot. Peut-être des enfants. Et après le travail, qui a envie de passer quarante minutes à monter une vidéo ? C'est là que ça meurt."),
            ("L'horloge rétrécit : c'est l'heure de la pause. Elle sort son téléphone, trois poses, trois décors.",
             "So make it small. On your break, film your song three times.", "Alors fais petit. Pendant ta pause, filme ta chanson trois fois."),
            ("Trois vraies prises se collent, clac, en un vrai montage Stalak qui change d'image sur chaque temps. Le logo et « stalak.app » arrivent. Elle appuie sur « POST », remet sa capuche et repart.",
             "stalak.app cuts it on the beat. Post it. Go back to work.", "stalak.app la monte sur le rythme. Poste-la. Retourne bosser."),
            ("Un mur de calendrier : une case s'allume par jour, de plus en plus vite. Le chiffre grossit : 365.",
             "Do that every day. That's three hundred and sixty-five shots a year.", "Fais ça tous les jours. Ça fait trois cent soixante-cinq tentatives par an."),
            ("Un avion en papier part vers toi, revient et se plante dans le gâteau, bougies « 25 ». La question revient en énorme : c'est exactement la première image, la vidéo boucle.",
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
        "savoir": "À SAVOIR : la dernière phrase demande d'envoyer la vidéo à un pote. D'après ta méthode, c'est le partage qui compte le plus.",
        "nouveau": "le gâteau en glace, les panneaux du jeu, le gros chiffre qui se transforme",
        "sources": [
            "Jay-Z : 26 ans à la sortie de « Reasonable Doubt » (juin 1996), son premier album : Complex https://www.complex.com/music/a/julian-kimble/jay-z-reasonable-doubt-quarter-life-crisis-20th-anniversary",
            "Rick Ross : né le 28/01/1976, « Port of Miami » en août 2006, n° 1 au Billboard 200 dès la 1re semaine, donc 30 ans : https://en.wikipedia.org/wiki/Rick_Ross",
            "2 Chainz : né le 12/09/1977, « Based on a T.R.U. Story » le 14/08/2012, n° 1 dès la 1re semaine, donc 34 ans. On dit « premier album solo » parce qu'il avait déjà sorti des albums en groupe : https://en.wikipedia.org/wiki/2_Chainz",
            "40 minutes de montage : le temps que tu passais toi-même sur CapCut (30 à 40 min par snippet).",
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
    lignes = [TETE.format(duree=duree, forme=v["forme"], lecon=v["lecon"], stalak=v["stalak"])]
    for tc, (image, voix, fr) in zip(codes, v["plans"]):
        lignes.append(f"{tc} · {image}\nVOIX : « {voix} »\n({fr})\n")
    lignes.append(PIED.format(pourquoi=v["pourquoi"], savoir=v["savoir"], nouveau=v["nouveau"]).strip())
    total = sum(mots(p[1]) for p in v["plans"])
    return {
        "titre": v["titre"],
        "serie": f"Questions rap · {v['slot']}/3",
        "slot": v["slot"],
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
        "son": "« neva die » de 99Sayso, étouffée sous la voix. Elle s'ouvre d'un coup quand les prises se collent. Petits bruitages légers.",
        "credits": "Voix ElevenLabs, comprise dans ton abonnement (environ 900 crédits sur 40 000 par mois). Tout le reste est fait en code : 0 €.",
        "enAttente": "Pas encore de date : rien n'est publié sans ton accord.",
        "sources": v["sources"],
        "majPar": "marketing",
        "majLe": "2026-12-24T13:52:00Z",
    }


if __name__ == "__main__":
    os.makedirs(os.path.join(ICI, "fiches"), exist_ok=True)
    for cle, v in VIDEOS.items():
        f = fiche(cle, v)
        with open(os.path.join(ICI, "fiches", cle + ".json"), "w", encoding="utf-8") as sortie:
            json.dump(f, sortie, ensure_ascii=False, indent=1)
            sortie.write("\n")
        print(cle, "|", f["duree"], "|", len(f["script"]), "caractères |", len(json.dumps(f, ensure_ascii=False).encode()), "octets")
