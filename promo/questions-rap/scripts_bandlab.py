"""Les 6 reels BandLab choisis par le propriétaire le 28/12/2026 (ordre de publication : 6, 2, 4, 3, 1, 5).
Écrit les fiches de Studio Stalak dans fiches/. Usage : python3 scripts_bandlab.py"""
import json, os
from scripts import mots, minutages, ICI

MAJ = "2026-12-28T19:00:00Z"
OFFICIEL = "BandLab, page officielle (relue le 28/12/2026) : le Studio passe en formule payante le 22/01/2027, déjà actif dans certaines régions, projets gardés et téléchargeables https://help.bandlab.com/hc/en-us/articles/63415042774553-An-update-to-BandLab-s-Free-Plan"
PRIX = "Prix, 14,99 $ par mois : Bedroom Producers Blog (25/12/2026) https://bedroomproducersblog.com/2026/12/25/bandlab-studio-no-longer-free/"
STALAK = "Stalak : prises calées et coupées sur le rythme (src/app.js et site_src/llms.txt)."

V = [
 dict(cle="rap-10-january-22", n=10, titre="You have until January 22 to blow up (l'horloge qui poursuit Lil Puddle)",
  fil="une horloge géante en glace qui poursuit Lil Puddle dans tout l'igloo",
  preuve="@4evadalt, « Never thought I'd have a deadline to make it out », 58 597 vues https://www.tiktok.com/@4evadalt/video/7722907076506258702 (relevé le 28/12). C'est la preuve la plus faible des six.",
  garde="l'idée d'avoir une date limite pour percer. Je n'ai pas pu lire ce qu'il dit dans la vidéo, seulement son titre.",
  lecon="ses sons ne disparaissent pas. Un seul son que les gens entendent vaut mieux que onze sons cachés.",
  plans=[
  ("Igloo. Une horloge géante tombe du plafond, « JAN 22 » sur le cadran. La question remplit l'écran. La mascotte pointe le doigt vers toi.", "You have until January twenty-second to blow up.", "Tu as jusqu'au 22 janvier pour percer."),
  ("Un ticket de caisse sort de l'horloge : « $14.99 / MONTH ». Petit texte : « BandLab Studio, Pro plan. Already live in some regions ».", "After that, BandLab makes you pay to record.", "Après ça, BandLab te fait payer pour enregistrer."),
  ("Lil Puddle voit l'heure. L'horloge se met à courir après lui. Il hurle dans son micro en courant, les sons s'empilent. Petit texte : « example ».", "Lil Puddle hears that and loses it. Eleven songs… in ONE night!", "Lil Puddle entend ça et il pète un câble. Onze sons… en UNE nuit !"),
  ("Matin. Il est à moitié fondu sur la pile. Un seul spectateur : un pingouin, qui bâille.", "Eleven songs. Zero posts. His own neighbor thinks he's a dentist.", "Onze sons. Zéro post. Son propre voisin croit qu'il est dentiste."),
  ("La mascotte attrape l'aiguille et arrête l'horloge net. Elle la retourne : derrière, la pile de sons est à l'abri. Petit texte : « Your projects will remain saved in your Library. »", "Relax! The deadline's on the recording. Your songs aren't going anywhere.", "Détends-toi ! La date limite, c'est pour enregistrer. Tes sons ne vont nulle part."),
  ("Elle tire UN son de la pile. Trois vraies prises se collent, clac : un vrai montage Stalak. Le logo et « stalak.app » arrivent. La musique s'ouvre.", "So pick ONE. Film three takes, stalak.app cuts them on the beat.", "Alors prends-en UN. Filme trois prises, stalak.app les monte sur le rythme."),
  ("Il poste. L'horloge repart. Un téléphone s'allume, puis deux, puis toute la banquise.", "He posts it. Tomorrow? Same song, new video.", "Il le poste. Demain ? Le même son, une nouvelle vidéo."),
  ("L'horloge sonne : « JAN 22 ». Un rideau de fer tombe sur le studio, juste derrière Lil Puddle. Silence.", "January twenty-second hits. The studio locks.", "Le 22 janvier arrive. Le studio se ferme."),
  ("Dehors, toute une foule de bonshommes de neige chante son refrain. Le voisin pingouin porte un t-shirt « PUDDLE ».", "And outside? They're singing it back to him. Even the neighbor!", "Et dehors ? Ils chantent son refrain. Même le voisin !"),
  ("Les onze sons d'un côté de la balance, un seul de l'autre. Le petit fait tout basculer.", "You don't need eleven songs. You need ONE that people heard.", "T'as pas besoin de onze sons. T'as besoin d'UN son que les gens ont entendu."),
  ("Un autre rappeur passe, un énorme disque dur sur le dos. La mascotte lui tape sur l'épaule. L'horloge retombe : c'est la première image, la vidéo boucle.", "So go find your boy with the hard drive full of songs, and tell him…", "Alors va voir ton pote avec son disque dur plein de sons, et dis-lui…"),
  ],
  hooks=[("YOU HAVE UNTIL JANUARY 22 TO BLOW UP", "JANUARY 22", "You have until January twenty-second to blow up.", "Une date précise et une menace : on veut savoir pourquoi."),
         ("A DEADLINE TO BLOW UP?!", "DEADLINE", "Since when do rappers have a DEADLINE to blow up?!", "Plus près de la vidéo d'origine. « Depuis quand les rappeurs ont une date limite pour percer ?! »")],
  legende="Tag the friend with 200 songs on his hard drive. #bandlab #bandlabrapper #undergroundrap #rapper #independentartist",
  mots=["bandlab january 22","bandlab not free anymore","how to blow up as a rapper","bandlab rapper"],
  savoir="la voix dit la date et jamais « dans trois semaines » : la vidéo reste juste quel que soit le jour où tu la postes, jusqu'au 21 janvier. Après, elle est périmée.",
  nouveau="l'horloge géante qui court, le voisin pingouin, le rideau de fer du studio",
  sources=[OFFICIEL, PRIX, STALAK]),

 dict(cle="rap-11-zero-dollar-setup", n=11, titre="The $0 setup to blow up in 2027 (Steve Lacy et son iPhone)",
  # Version 2 (28/12 au soir) : la v1 donnait des réponses sans rouvrir de question. Ici, chaque réponse ouvre la suivante.
  fil="un ticket de caisse à $0, avec UNE ligne cachée que l'on ne découvre qu'à la fin",
  preuve="@themakingofsongs, Steve Lacy et « Dark Red » sur iPhone, 2 133 003 vues https://www.tiktok.com/@themakingofsongs/video/7673262348844518678 ; @bars, Steve Lacy et Kendrick Lamar, 1 884 805 vues https://www.tiktok.com/@bars/video/7673616239012351262 ; @studiogro, le studio sur iPhone, 123 042 vues https://www.tiktok.com/@studiogro/video/7687738535171984653 (relevé le 28/12).",
  garde="les faits qui ont marché : l'iPhone, GarageBand, les deux milliards d'écoutes, puis Kendrick Lamar. Avec de vraies photos des deux artistes.",
  lecon="avec le téléphone qu'il a déjà, il peut enregistrer, filmer et poster. La seule chose qui coûte, c'est d'oser poster.",
  plans=[
  ("Igloo vide. Une caisse enregistreuse géante. La question remplit l'écran. La mascotte claque la touche « $0 ».", "The zero-dollar setup to blow up in twenty twenty-seven.", "Le setup à zéro dollar pour percer en 2027."),
  ("Le ticket sort : que des $0, et une ligne cachée sous un cache noir, qui clignote.", "But careful. ONE thing on this list is gonna cost you.", "Mais attention. UNE chose de cette liste va te coûter."),
  ("Vraie photo de Steve Lacy, le visage caché par un « ? ». Studio, ordi et micro sont barrés un par un. Le compteur s'affole.", "Look at this kid. No studio. No laptop. No mic. And one song did TWO BILLION streams.", "Regarde ce gamin. Pas de studio. Pas d'ordi. Pas de micro. Et un seul son a fait DEUX MILLIARDS d'écoutes."),
  ("Un énorme téléphone tombe sur le comptoir, tout casse.", "So what did he record on? THIS.", "Alors il a enregistré sur quoi ? ÇA."),
  ("Le « ? » saute : son visage, son nom. Il est à côté du téléphone qui enregistre.", "That's Steve Lacy. He sang right into it.", "C'est Steve Lacy. Il a chanté direct dedans."),
  ("La mascotte tend une appli hors de prix ; elle est barrée. « APP $0 ». Petit texte : « GarageBand: free, iPhone and iPad ».", "So he paid for some crazy app, right? Nope. GarageBand. Free.", "Donc il a payé une appli de fou, non ? Même pas. GarageBand. Gratuite."),
  ("Lil Puddle hausse les épaules. Puis la vraie photo de Kendrick Lamar en concert tombe devant lui.", "Okay, but a phone beat can't hang with the pros… Tell that to KENDRICK. He put one on his ALBUM.", "OK, mais un beat fait au téléphone, ça tient pas face aux pros… Va dire ça à KENDRICK. Il en a mis un sur son ALBUM."),
  ("La mascotte se tourne vers toi, le doigt pointé. Un son avec « 0 views ».", "So why isn't it working for YOU? You got the song. Nobody's SEEN it.", "Alors pourquoi ça marche pas pour TOI ? Le son, tu l'as. Personne l'a VU."),
  ("Trois vraies prises, clac : un vrai montage Stalak. Petit texte : « free to start ».", "Film yourself three times. stalak.app cuts it on the beat.", "Filme-toi trois fois. stalak.app coupe tout sur le rythme."),
  ("Le ticket se redéroule. $0, $0, $0. Il reste la ligne cachée. Silence.", "Phone, zero. App, zero. Video, zero. So what's the ONE thing that costs you?", "Téléphone, zéro. Appli, zéro. Vidéo, zéro. Alors c'est quoi LA chose qui te coûte ?"),
  ("Le cache s'arrache : « HITTING POST ». Le doigt de Lil Puddle tremble au-dessus du bouton.", "Hitting POST… when you're scared nobody cares.", "Appuyer sur PUBLIER… quand t'as peur que tout le monde s'en fiche."),
  ("Steve Lacy, en vrai. Lil Puddle appuie. La caisse revient : c'est la première image, la vidéo boucle.", "Steve Lacy paid it. Your turn. So, one more time…", "Steve Lacy l'a payé. À ton tour. Allez, encore une fois…"),
  ],
  hooks=[("THE $0 SETUP TO BLOW UP IN 2027", "$0", "The zero-dollar setup to blow up in twenty twenty-seven.", "Ton idée, avec un prix qui surprend. Ça s'enregistre."),
         ("2 BILLION STREAMS… MADE ON A PHONE?!", "ON A PHONE", "Two BILLION streams… and he made it on his PHONE?!", "Le plus choc, tout près des vidéos à 2 millions. « Deux MILLIARDS d'écoutes… et il l'a fait sur son TÉLÉPHONE ?! »")],
  legende="Total: $0. Android people, what do you record on? #bandlab #garageband #homestudio #stevelacy #rapper",
  mots=["best setup for rappers","free bandlab alternative iphone","how to record music on iphone","steve lacy iphone garageband"],
  savoir="GarageBand n'existe que sur iPhone, iPad et Mac, d'où la question aux gens sur Android dans la légende. Steve Lacy chante : on ne dit pas « rapper ». Il branchait sa guitare avec un petit adaptateur, c'est écrit à l'écran. Stalak est « free to start », pas « free ». Le nom BandLab est seulement dans les hashtags.",
  nouveau="les vraies photos de Steve Lacy et de Kendrick Lamar, la ligne cachée du ticket, le bouton POST",
  sources=["« Dark Red » écrit et enregistré sur iPhone avec GarageBand, sorti le 20/02/2017, plus de deux milliards d'écoutes sur Spotify : https://en.wikipedia.org/wiki/Dark_Red_(song)", "Voix devant le micro de l'iPhone, guitare par un adaptateur iRig, 18 ans : MusicRadar https://musicradar.com/news/steve-lacy-garageband-iphone", "Le beat de « PRIDE. » de Kendrick Lamar fait sur iPhone : Cult of Mac https://www.cultofmac.com/news/one-kendrick-lamars-new-songs-created-iphone", "GarageBand gratuit sur l'App Store : https://apps.apple.com/us/app/-/id408709785", STALAK]),

 dict(cle="rap-12-glad-bandlab-charging", n=12, titre="I'm glad BandLab is charging (la phrase qui énerve)",
  fil="la foule qui bombarde la mascotte de boules de neige, puis qui baisse les bras une par une",
  preuve="@valentinbeatz, « I'm glad BandLab is charging », 102 386 vues et 1 316 commentaires https://www.tiktok.com/@valentinbeatz/video/7722287755149020430 (relevé le 28/12).",
  garde="sa phrase d'ouverture mot pour mot, puis « je sais que ça va énerver ». Lui dit que tout le monde ne devrait pas faire de musique : nous, jamais, et sans ses gros mots.",
  lecon="ce n'est pas l'argent qui le bloque, c'est qu'il ne finit jamais ses sons.",
  plans=[
  ("Banquise. La mascotte seule sur une estrade, un micro. Toute une foule de bonshommes de neige se retourne d'un coup. La phrase remplit l'écran.", "I'm GLAD BandLab is charging.", "Je suis CONTENT que BandLab fasse payer."),
  ("Une pluie de boules de neige. Elle se protège derrière le pupitre.", "Whoa, whoa! Put the snowballs down. Let me explain!", "Oh, oh ! Posez les boules de neige. Laissez-moi expliquer !"),
  ("Lil Puddle dans son placard. Le calendrier défile. Petit texte : « example ».", "Lil Puddle had a free studio for two years. Know what he made?", "Lil Puddle a eu un studio gratuit pendant deux ans. Tu sais ce qu'il a fait ?"),
  ("Les fichiers défilent : « intro_v1 », « intro_v2 »… « intro_FINAL_v52 ».", "Fifty-two versions… of the same INTRO.", "Cinquante-deux versions… de la même INTRO."),
  ("Il cache son téléphone dans son dos. Sa barbe de glace pousse jusqu'au sol.", "“It's not ready yet.” Bro, you said that in ninth grade!", "« C'est pas encore prêt. » Frère, tu disais déjà ça en troisième !"),
  ("Une étiquette « $14.99 / MONTH » tombe. Il sursaute et appuie enfin sur « SAVE ». Petit texte : « from Jan 22, already live in some regions ».", "When it's free, you never finish. Put a price on it? Done by Friday.", "Quand c'est gratuit, tu finis jamais. Mets un prix dessus ? C'est fini vendredi."),
  ("Trois vraies prises se collent, clac : un vrai montage Stalak. Le logo et « stalak.app » arrivent.", "And done means OUT. Three takes, stalak.app cuts it on the beat, post.", "Et fini, ça veut dire SORTI. Trois prises, stalak.app monte sur le rythme, tu postes."),
  ("Un inconnu passe, un casque sur les oreilles. Il s'arrête net. Il se retourne lentement.", "One stranger hears it. He stops. He goes… “run that back.”", "Un inconnu l'entend. Il s'arrête. Il fait… « remets-la. »"),
  ("Lil Puddle fond de joie. Derrière lui, les 52 versions s'envolent.", "Two years in the closet never got him THAT.", "Deux ans dans le placard ne lui ont jamais donné ÇA."),
  ("La foule se tait. Une boule de neige tombe d'une main. La mascotte sort ses poches, vides.", "So no, I'm not glad you gotta pay. Fifteen bucks hurts!", "Donc non, je suis pas content que tu doives payer. Quinze dollars, ça fait mal !"),
  ("Elle se penche vers la caméra.", "I'm glad you're out of excuses.", "Je suis content que t'aies plus d'excuses."),
  ("La foule applaudit. Un retardataire arrive avec une énorme boule de neige : « She said WHAT? » écrit au-dessus de lui. C'est la première image, la vidéo boucle.", "Oh, this guy just got here. I said…", "Ah, lui il vient d'arriver. J'ai dit…"),
  ],
  hooks=[("I'M GLAD BANDLAB IS CHARGING", "GLAD", "I'm GLAD BandLab is charging.", "Sa phrase exacte, celle qui a fait 1 316 commentaires."),
         ("FREE BANDLAB WAS HOLDING YOU BACK", "HOLDING YOU BACK", "Free BandLab was HOLDING you back!", "Vise directement celui qui regarde. « Le BandLab gratuit te FREINAIT ! »")],
  legende="Am I wrong? Tell me in the comments. #bandlab #bandlabrapper #undergroundrap #rapper #musicproducer",
  mots=["bandlab charging","bandlab not free","bandlab pro price","is bandlab pro worth it"],
  savoir="j'ai remplacé « I'm glad BandLab isn't free anymore » par sa phrase à lui. D'abord parce que c'est celle qui a marché, ensuite parce que BandLab est encore gratuit pour beaucoup de monde jusqu'au 22 janvier. Prépare-toi à des commentaires énervés : c'est le but, et réponds aux premiers.",
  nouveau="l'estrade et sa foule en colère, la pluie de boules de neige, la barbe de glace",
  sources=[OFFICIEL, PRIX, STALAK]),

 dict(cle="rap-13-rip-bandlab", n=13, titre="R.I.P. BandLab (l'enterrement de Lil Puddle)",
  fil="un cercueil en glace, qu'on ouvre et d'où les sons ressortent un par un",
  preuve="@findariies, l'enterrement de BandLab, 182 551 vues https://www.tiktok.com/@findariies/video/7722522610478730529 ; dans le même ton, @tsaintlivesagain, 304 050 vues https://www.tiktok.com/@tsaintlivesagain/video/7722167709340880158 (relevé le 28/12).",
  garde="« R.I.P. BandLab », la cérémonie, « quelques mots », et la blague de l'appli de remplacement ridicule. Le cercueil plein de sons et la fin sont à nous.",
  lecon="ce n'est pas BandLab qu'il enterre, ce sont ses propres sons s'il ne les sort pas.",
  plans=[
  ("Banquise, la nuit, sous la neige. Un cercueil en glace, des bougies, des bonshommes de neige en costume noir. « R.I.P. BANDLAB » remplit l'écran.", "R.I.P. BandLab.", "Repose en paix, BandLab."),
  ("La mascotte en prêtre, un gros livre. Sur la pierre : « FREE STUDIO · until Jan 22, 2027 ». Petit texte : « already locked in some regions ».", "We're here to say goodbye… to the free studio.", "Nous sommes là pour dire au revoir… au studio gratuit."),
  ("Lil Puddle au micro, en larmes, il fond sur le pupitre.", "Lil Puddle would like to say a few words.", "Lil Puddle voudrait dire quelques mots."),
  ("Il sort une calculatrice géante et rappe dedans. Bip bip.", "“What am I supposed to record on now? A CALCULATOR?!”", "« Je suis censé enregistrer sur quoi, maintenant ? Une CALCULATRICE ?! »"),
  ("Un bruit dans le cercueil. Tout le monde recule. La mascotte ouvre le couvercle : une lumière bleue. Petit texte : « example ».", "Then we open the casket. And it's not BandLab in there.", "Alors on ouvre le cercueil. Et c'est pas BandLab dedans."),
  ("112 sons empilés, tous avec la tête de Lil Puddle, endormis.", "It's his songs. A hundred and twelve. Never dropped!", "Ce sont ses sons. Cent douze. Jamais sortis !"),
  ("La mascotte charge deux téléphones comme un défibrillateur : trois vraies prises, clac, un vrai montage Stalak. Le logo et « stalak.app » arrivent. Un son ouvre les yeux.", "CLEAR! Three takes, stalak.app cuts it on the beat… it's ALIVE!", "DÉGAGEZ ! Trois prises, stalak.app monte sur le rythme… il est VIVANT !"),
  ("Le son sort du cercueil et danse. Un deuxième, puis un troisième. Les invités jettent leur cravate.", "Next day, another one gets up. Then another one.", "Le lendemain, un autre se lève. Puis un autre."),
  ("Tout le cimetière danse. Mamie bonhomme de neige fait une vague.", "Now grandma's dancing. Worst funeral EVER.", "Maintenant mamie danse. Le pire enterrement DU MONDE."),
  ("BandLab : une main sort de la tombe d'à côté et tend une facture, « $14.99 / MONTH ».", "And BandLab? Not even dead! It just sends you a bill.", "Et BandLab ? Même pas mort ! Il t'envoie juste la facture."),
  ("Silence. Gros plan sur un dernier son, encore dans la boîte.", "A song only dies when nobody hears it.", "Un son ne meurt que si personne l'entend."),
  ("Un autre cortège arrive avec un autre cercueil. La mascotte soupire et rouvre son livre : c'est la première image, la vidéo boucle.", "Okay… who's next? Everybody, one more time…", "Bon… à qui le tour ? Tout le monde, encore une fois…"),
  ],
  hooks=[("R.I.P. BANDLAB", "R.I.P.", "R.I.P. BandLab.", "Les premiers mots de la vidéo d'origine. Court, et l'image fait le reste."),
         ("WHO DIED? BANDLAB.", "WHO DIED", "Who DIED? …BandLab.", "Une question d'abord. « Qui est MORT ? …BandLab. »")],
  legende="How many songs are in your casket? #bandlab #ripbandlab #bandlabrapper #undergroundrap #rapper",
  mots=["rip bandlab","bandlab not free anymore","bandlab january 22","unreleased songs"],
  savoir="la voix précise vers la fin que BandLab n'est pas mort : seul le studio devient payant. Les 112 sons sont inventés, « example » est écrit à l'écran.",
  nouveau="le cercueil en glace, la mascotte en prêtre, la calculatrice, le cimetière qui danse",
  sources=[OFFICIEL, PRIX, STALAK]),

 dict(cle="rap-14-luh-tyler-phone", n=14, titre="Luh Tyler made his hit songs on his phone",
  fil="un téléphone, qui grandit jusqu'à devenir un immeuble",
  preuve="@jordanrossx, Luh Tyler « talks about making all his hit songs on his phone », 3 906 160 vues https://www.tiktok.com/@jordanrossx/video/7186438616103636270 ; le même extrait chez @lostsoundentertainment, « how he used bandlab to blow up », 343 129 vues https://www.tiktok.com/@lostsoundentertainment/video/7214197601044860203 (relevé le 28/12).",
  garde="ce qui a fait percer l'extrait : ses hits faits sur son téléphone, avec BandLab. On y ajoute la suite de l'histoire.",
  lecon="pas besoin d'un vrai studio pour commencer. Il faut un téléphone, et que les gens entendent le son.",
  plans=[
  ("Montagne. Un téléphone minuscule posé dans la neige, le nom « LUH TYLER » énorme. La mascotte le ramasse, sidérée.", "Luh Tyler made his hit songs… on his PHONE?!", "Luh Tyler a fait ses hits… sur son TÉLÉPHONE ?!"),
  ("Un casier de lycée en glace s'ouvre. Petit texte : « Tallahassee, Florida, 2022 ».", "Twenty twenty-two. He's a teenager in Tallahassee, trying to finish school.", "2022. C'est un ado de Tallahassee, qui essaie de finir l'école."),
  ("Deux potes bonshommes de neige lui tendent un téléphone.", "His friends rap on this app, BandLab. They tell him: try it.", "Ses potes rappent sur une appli, BandLab. Ils lui disent : essaie."),
  ("Trois images sèches : un beat, un micro, un bouton rouge.", "So he grabs a beat off YouTube, and raps into his phone.", "Alors il prend un beat sur YouTube, et il rappe dans son téléphone."),
  ("Il hausse les épaules et retourne à ses devoirs. Derrière lui, le téléphone double de taille.", "He's not even trying to be a rapper! It's just for fun.", "Il essaie même pas d'être rappeur ! C'est juste pour rire."),
  ("La mascotte se tourne vers toi et montre TON téléphone. Trois vraies prises, clac : un vrai montage Stalak. Le logo et « stalak.app » arrivent.", "You got a phone too. Film three takes, stalak.app cuts them on the beat.", "Toi aussi t'as un téléphone. Filme trois prises, stalak.app les monte sur le rythme."),
  ("Une sirène de police en glace, « LAW & ORDER PT. 2 ». Petit texte : « Nov. 2022 ».", "Him? That November, he drops “Law and Order, Part Two.”", "Lui ? En novembre, il sort « Law & Order Pt. 2 »."),
  ("Le compteur s'affole, le téléphone devient un immeuble. Petit texte : « music video, one year later (NME) ».", "A year later, the video's at THIRTY-THREE million views.", "Un an plus tard, le clip est à TRENTE-TROIS millions de vues."),
  ("Des morses en fourrure se battent devant la porte de l'immeuble avec leurs contrats. Une plaque : « ATLANTIC ».", "Labels are fighting over him. At seventeen, he's with Atlantic Records.", "Les labels se battent pour lui. À dix-sept ans, il est chez Atlantic Records."),
  ("Lil Puddle attend devant un studio de luxe fermé, une pancarte « $100 / HOUR ». Petit texte : « example ».", "And Puddle's still waiting for a REAL studio.", "Et Puddle attend toujours un VRAI studio."),
  ("La mascotte lui pose le petit téléphone dans les mains. Il redevient minuscule dans la neige : c'est la première image, la vidéo boucle.", "So Puddle, one more time, listen…", "Alors Puddle, encore une fois, écoute bien…"),
  ],
  hooks=[("LUH TYLER MADE HIS HIT SONGS ON HIS PHONE", "ON HIS PHONE", "Luh Tyler made his hit songs… on his PHONE?!", "Presque mot pour mot le titre de la vidéo à 3,9 millions."),
         ("HE GOT SIGNED OFF A FREE APP?!", "FREE APP", "He got signed… off a free APP?!", "Pour ceux qui ne connaissent pas son nom. « Il a signé… grâce à une appli GRATUITE ?! »")],
  legende="No studio. Just a phone. What do you record on? #luhtyler #bandlab #bandlabrapper #floridarap #rapper",
  mots=["luh tyler bandlab","luh tyler how he blew up","rappers who use bandlab","record on phone"],
  savoir="l'extrait date de janvier 2023 et parle de ses hits de l'époque : on ne dit pas qu'il enregistre encore comme ça aujourd'hui. On ne dit jamais qu'il a utilisé Stalak : ce passage parle à celui qui regarde. On ne le dessine pas et on ne passe pas sa musique.",
  nouveau="le téléphone qui devient un immeuble, le casier de lycée, la bagarre des morses",
  sources=["iPhone et BandLab, beats pris sur YouTube, « Law & Order Pt. 2 » en novembre 2022, 33 millions de vues un an après : NME (13/11/2023) https://www.nme.com/the-cover/luh-tyler-13-11-2023-3535708", "Ses amis lui font essayer BandLab, les labels qui le veulent, Atlantic Records à 17 ans : Rolling Stone (2023) https://www.rollingstone.com/music/music-features/luh-tyler-interview-1234812348/", STALAK]),

 dict(cle="rap-15-hit-in-15-minutes", n=15, titre="He made a hit in 15 minutes (310babii, Soak City)",
  fil="un chronomètre qui part de 15:00 et qui devient un disque de platine",
  preuve="@310.babii, « Soak City from BandLab to Billboard », 3 988 187 vues https://www.tiktok.com/@310.babii/video/7297099225962138923 (relevé le 28/12).",
  garde="l'ordre de son récit : les 15 à 20 minutes, lui qui saute dans sa chambre, TikTok qui s'emballe, puis le monde entier. La remise de diplôme est notre ajout.",
  lecon="le son n'a pris que 15 minutes. Ce qui l'a fait décoller, c'est le snippet posté derrière.",
  plans=[
  ("Igloo. Un chronomètre géant, « 15:00 », qui démarre. La phrase remplit l'écran. La mascotte s'accroche à l'aiguille.", "He made a hit in fifteen MINUTES?!", "Il a fait un tube en quinze MINUTES ?!"),
  ("Une petite chambre en glace. Le nom « 310BABII ». Petit texte : « Inglewood, California, June 2023 ».", "June, twenty twenty-three. 310babii's in his bedroom. Still in high school.", "Juin 2023. 310babii est dans sa chambre. Encore au lycée."),
  ("Le téléphone, une feuille blanche qui s'envole. Le chronomètre file.", "He opens BandLab on his phone. No lyrics. He just goes!", "Il ouvre BandLab sur son téléphone. Pas de texte. Il y va, c'est tout !"),
  ("DING. « 00:00 ». Le lit saute, l'oreiller explose. Petit texte : « 15 to 20 minutes, he says ».", "Fifteen minutes later, “Soak City” is done. He's jumping around his room.", "Quinze minutes plus tard, « Soak City » est fini. Il saute partout dans sa chambre."),
  ("Lil Puddle, à côté, règle toujours le même bouton. Toiles d'araignée.", "Puddle would've spent six months on the snare.", "Puddle aurait passé six mois sur la caisse claire."),
  ("Un petit écran s'allume : « SNIPPET ».", "But the kid? He posts a snippet.", "Mais lui ? Il poste un snippet."),
  ("La mascotte se tourne vers toi. Trois vraies prises, clac : un vrai montage Stalak. Le logo et « stalak.app » arrivent.", "THAT's the part you skip! Three takes, stalak.app cuts them on the beat.", "C'est ÇA que tu oublies ! Trois prises, stalak.app les monte sur le rythme."),
  ("Une classe entière de bonshommes de neige danse. Le compteur : « 300,000+ TIKTOKS ».", "His classmates make up a dance. Three hundred thousand videos!", "Ses camarades inventent une danse. Trois cent mille vidéos !"),
  ("Un terrain de foot américain en glace. Un énorme pingouin casqué marque et danse. Le stade tremble.", "Then Travis Kelce does it… in the END ZONE.", "Puis Travis Kelce la fait… dans la zone d'EN-BUT."),
  ("Une estrade, une toque de diplômé. Petit texte : « June 2024 ».", "One year later, it's graduation day. He goes up for his diploma…", "Un an plus tard, c'est la remise des diplômes. Il monte chercher le sien…"),
  ("Le chronomètre tourne sur lui-même et devient un disque de platine. Toutes les toques volent.", "…and gets a PLATINUM plaque.", "…et il reçoit un disque de PLATINE."),
  ("Lil Puddle lève la tête de son bouton. La mascotte remet le chronomètre à 15:00 : c'est la première image, la vidéo boucle.", "Puddle! Leave the snare alone. Did you hear me?", "Puddle ! Lâche cette caisse claire. T'as entendu ?"),
  ],
  hooks=[("HE MADE A HIT IN 15 MINUTES", "15 MINUTES", "He made a hit in fifteen MINUTES?!", "Un chiffre absurde et facile à comprendre, tiré de sa propre vidéo."),
         ("PLATINUM… BEFORE HIS DIPLOMA?!", "PLATINUM", "He went PLATINUM… before he got his diploma?!", "La fin de l'histoire au début. « Disque de PLATINE… avant son diplôme ?! »")],
  legende="15 minutes to make it. How long you been on yours? #310babii #soakcity #bandlab #bandlabrapper #rapper",
  mots=["310babii soak city bandlab","how 310babii blew up","songs made on bandlab","rappers who use bandlab"],
  savoir="on a déjà cité 310babii pendant 7 secondes dans ton premier reel BandLab. Ici c'est l'histoire entière, avec Travis Kelce et la remise de diplôme en plus. La danse vient de ses camarades et d'un pas de danse plus ancien, le Squabble. On ne dit jamais qu'il a utilisé Stalak.",
  nouveau="le chronomètre qui devient un disque, le terrain de foot américain, la remise de diplôme",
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

if __name__ == "__main__":
    for ordre, v in enumerate(V, 1):
        f = fiche(v, ordre)
        with open(os.path.join(ICI, "fiches", v["cle"] + ".json"), "w", encoding="utf-8") as s:
            json.dump(f, s, ensure_ascii=False, indent=1); s.write("\n")
        c, _ = minutages(v["plans"])
        i = next(k for k, p in enumerate(v["plans"]) if "stalak.app" in p[1])
        print(ordre, v["cle"], "|", f["duree"], "| Stalak à", c[i], "| suivi", len(v["plans"]) - i - 1, "plans")
