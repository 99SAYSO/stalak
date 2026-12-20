# Marketing & croissance (02/12/2026, relevé AEO du Chef de projet, docs/audit/aeo-2026-12-02.md): the « answer » pages,
# written for the questions where ChatGPT and Google don't show Stalak yet:
#   - EN only: « how to promote your rap song on TikTok » (question 3 of the relevé), with a « tools » part where Stalak makes the snippet video;
#   - EN + FR: « lip sync video editor for rappers » (question 4: the AIs read « an AI that animates a photo », we say « your real takes »)
#     and its French version « appli pour un playback avec plusieurs prises coupées sur le rythme » (question 9).
# A 40 to 60 word answer right under each title (what AIs quote), real sources, our own numbers. Same look as the help pages
# (make_aide.py); the footer is the site's one, put in by build_site.py. The pages are listed in src/footer.py (AEO).
# Run: python3 site_drafts/make_aeo.py [--no-og]  -> site_src/<en slug>.html, site_src/fr/<fr slug>.html, site_src/og/<slug>.jpg
# Rules: no competitor named on the site (decision of 30/10; TikTok's own tools are not competitors), every number has its source,
# prices exactly as on /pricing, never promise anyone they'll blow up.
import html as H, json, pathlib, re, sys
ROOT = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / 'site_drafts')); sys.path.insert(0, str(ROOT / 'src'))
import make_aide as A
import hero as HE   # 20/12: the first screen and the blocks of ChatGPT's mock-ups (site_drafts/hero.py)
import footer as FOOT
TODAY = '2026-12-02'
AUTHOR = {'@type': 'Person', 'name': '99Sayso', 'url': 'https://stalak.app/', 'description': 'Independent rapper (Alaska collective), creator of Stalak'}

CSS = A.CSS + """
.byline{font-size:14px;color:#3f5170;margin:-6px 0 14px}
.ours{margin:28px -8px 0;padding:16px 18px;border:3px solid var(--ink);border-radius:22px;background:#fff8e1}
.ours h2{margin-top:0}
.src{font-size:14px}.src li{margin:3px 0}
.tools{list-style:none;padding:0;margin:12px 0}.tools li{border-left:4px solid var(--sky);padding:2px 0 10px 12px;margin:0}
.tools b{display:block}
@media (max-width:560px){.ours{margin:28px -6px 0;padding:14px}}"""

UI = {
 'en': dict(A.UI['en'], by='By 99Sayso, independent rapper and creator of Stalak · Updated {d}', sources='Sources', ours='Our own numbers',
            stalak='Where Stalak fits', cta='Make my snippet, free', more='Keep reading', date='December 2, 2026',
            promise='No app can promise you’ll blow up, Stalak included. It saves you the editing, so you can post more often.'),
 'fr': dict(A.UI['fr'], by='Par 99Sayso, rappeur indépendant et créateur de Stalak · Mis à jour le {d}', sources='Sources', ours='Nos propres chiffres',
            stalak='Ce que Stalak fait pour toi', cta='Monter mon playback, gratuit', more='Pour aller plus loin', date='2 décembre 2026',
            promise='Aucune appli ne peut te promettre de percer, Stalak non plus. Elle t’enlève le montage, pour que tu postes plus souvent.'),
}

# the sources (read on 25/11/2026 for the « percer » pages, same links)
S = {
 'tt_reco': ('TikTok Newsroom, « How TikTok recommends videos #ForYou » (18/06/2020)', 'https://newsroom.tiktok.com/en-us/how-tiktok-recommends-videos-for-you'),
 'impact26': ('Music Business Worldwide, TikTok 2026 Music Impact Report by Luminate (18/11/2026)', 'https://www.musicbusinessworldwide.com/tiktok-says-94-of-songs-that-entered-the-billboard-global-200-in-2025-went-viral-on-its-platform-first/'),
 'tt4a': ('TikTok Newsroom, TikTok for Artists (03/06/2025)', 'https://newsroom.tiktok.com/tiktok-for-artists-launches?lang=en'),
 'spotify': ('Spotify for Artists, « Pitching music to playlist editors »', 'https://support.spotify.com/us/artists/article/pitching-music-to-playlist-editors/'),
 'prerelease': ('Interspace Music, « TikTok Pre-Release best practices »', 'https://interspacemusic.com/blog/tiktok-pre-release-best-practices/'),
}

# our own numbers: the public counter of videos exported with Stalak (/api/stats/exports: 381 on 02/12/2026), the 30 reviews of
# real customers shown on the site (site_src/avis.json, average 4.7 / 5), and Stalak's own TikTok account @stalak_app
# (docs/marketing/JOURNAL_DATA.md, branch marketing/bonne-idee-v2, read through Zernio on 24/11/2026)
EXPORTS, EXPORTS_DATE = 381, ('December 2, 2026', '2 décembre 2026')
OURS = {
 'promote': {
  'en': ('<p>From 19 to 23 November 2026 we posted 15 short videos on Stalak’s own TikTok account (@stalak_app), three a day. Every one of them landed between 604 and 860 views. People watched them for 6.7 to 17.1 seconds on average, and only 1 to 2% watched to the end.</p>'
         '<p>What we take from it: posting every day gets you a first audience, not more. TikTok stopped at that first group each time, because almost nobody watched to the end. So now we change one thing per video (the topic, the length, the kind of hook) and compare watch time before anything else.</p>'
         f'<p class="small">Source: our TikTok statistics, read on 24/11/2026. Stalak’s account posts short animated stories, not songs: treat it as a real example of the first audience TikTok gives, not as a music benchmark. Also: {EXPORTS} videos have been exported with Stalak since launch (public counter, {EXPORTS_DATE[0]}).</p>'),
 },
 'lipsync': {
  'en': (f'<p>{EXPORTS} videos have been exported with Stalak since launch (our public counter, {EXPORTS_DATE[0]}). The site shows 30 reviews from real customers, with an average of 4.7 out of 5.</p>'
         '<p>Stalak was built by a rapper for his own snippets: the example on this page is 3 real takes of 99Sayso, cut by Stalak one bar per take. From the same takes, Creator Plus makes 5 to 30 videos at once, each cut differently, from as few as 2 takes.</p>'
         '<p class="small">Sources: the export counter of stalak.app and the reviews on the home page, read on 02/12/2026.</p>'),
  'fr': (f'<p>{EXPORTS} vidéos ont été exportées avec Stalak depuis le lancement (notre compteur public, {EXPORTS_DATE[1]}). Le site affiche 30 avis de vrais clients, avec une moyenne de 4,7 sur 5.</p>'
         '<p>Stalak a été fait par un rappeur pour ses propres snippets : l’exemple de cette page, ce sont 3 vraies prises de 99Sayso, montées par Stalak avec une prise par mesure. Avec les mêmes prises, Creator Plus fait 5 à 30 vidéos d’un coup, chacune montée différemment, à partir de 2 prises seulement.</p>'
         '<p class="small">Sources : le compteur d’exports de stalak.app et les avis de la page d’accueil, relevés le 02/12/2026.</p>'),
 },
}

# (15/12, plan SEO du Chef, point 2) the export counter read again on 15/12/2026: 595
OURS['lipsyncrap'] = {
  'en': ('<p>595 videos have been exported with Stalak since launch (our public counter, December 15, 2026). The example on this page is 3 real takes of 99Sayso, cut by Stalak one bar per take.</p>'
         '<p>Stalak was built by a rapper for his own snippets. Before it, he cut each snippet by hand in CapCut, which took him 30 to 40 minutes a video.</p>'
         '<p class="small">Source: the export counter of stalak.app, read on 15/12/2026, and the founder’s own account.</p>'),
}
STALAK = {
 'promote': {
  'en': 'Film your part once, in 3 or 4 takes with the song playing. Stalak lines every take up with the audio and cuts between them on the beat, with your lyrics on screen. Tap Shuffle for a new edit of the same takes: one session gives you a week of different snippets. With Creator Plus, the pack generator makes 5 to 30 differently cut videos at once.',
 },
 'lipsyncrap': {
  'en': 'Stalak is a web app that cuts your rap lip-sync takes on the beat. Upload your song and 2 to 4 takes filmed with it playing: Stalak lines each take up with the track, cuts between them on the beat, on your words or every bar, adds your lyrics on screen and exports in 9:16 for TikTok, Reels and Shorts.',
 },
 'lipsync': {
  'en': 'Upload your song and 2 to 4 takes filmed with it playing. Stalak lines each take up with the track, cuts between them on the beat, adds your lyrics on screen and exports in 9:16 for TikTok, Reels and Shorts. Tap Shuffle for a new edit of the same takes. Everything happens in your browser, on your device.',
  'fr': 'Ajoute ton son et 2 à 4 prises filmées avec le son qui tourne. Stalak cale chaque prise sur le son, passe de l’une à l’autre sur le rythme, met tes paroles à l’écran et exporte en 9:16 pour TikTok, Reels et Shorts. Touche « Régénérer » pour un nouveau montage des mêmes prises. Tout se passe dans ton navigateur, sur ton appareil.',
 },
}

TOOLS_EN = ('<ul class="tools">'
 '<li><b>A TikTok Artist Account</b>It unlocks TikTok for Artists: stats for your song and your videos, and pre-release tools to share a song before it drops.</li>'
 '<li><b>A distributor that delivers to TikTok</b>So your song is in TikTok’s sound library under your name, and every video made with it points back to it.</li>'
 '<li><b>Spotify for Artists</b>Pitch the song at least 7 days before release, so it lands in your followers’ Release Radar when the views come.</li>'
 '<li><b>A video editor for your takes</b>The part that eats your evenings. Stalak takes a few takes of you performing the song, cuts them on the beat with the lip sync locked and adds your lyrics: one filming session, a week of snippets.</li>'
 '<li><b>Your phone and a speaker</b>Film with the song playing out loud, from 3 or 4 different spots: close-up, wide, another wall or light.</li>'
 '</ul>')

PAGES = [
 dict(key='promote', en_slug='how-to-promote-your-rap-song-on-tiktok', fr_slug=None, mascot='hype', ref='seo-aeo-promote',
  src=['tt_reco', 'tt4a', 'spotify', 'impact26'],
  more={'en': [('/promote-your-music-on-tiktok', 'Promote your music on TikTok, step by step in Stalak'), ('/how-to-tease-a-song', 'How to tease a new song before it drops'),
               ('/rap-snippet-video', 'Make a rap snippet video cut on the beat'), ('/lip-sync-video-editor-for-rappers', 'Lip sync video editor for rappers: your real takes')]},
  en=dict(
   title='How to Promote Your Rap Song on TikTok (2026 Guide) | Stalak',
   desc='How to promote a rap song on TikTok in 2026: what to post, which part of the song, how often, which tools to use, and how to tell if it works. With our own numbers.',
   og=('Promote your rap song on TikTok', 'What to post, how often, which tools'), h1='How to promote your rap song on TikTok', crumb='Promote your rap song on TikTok',
   lead='To promote a rap song on TikTok, post short videos of you performing its strongest part, starting on the hook, several times a week for weeks. Each video should be a different edit of the same part, with lyrics on screen. Then judge every video by watch time, and make more of the version people watch to the end.',
   sections=[
    ('What kind of TikTok video works for a rap song?',
     'A video of you performing the song, not a cover picture with the audio. Start on the hook or the hardest bar in the first second, with your face on screen. Cut between a few takes on the beat so the picture moves with the music, and keep the lyrics on screen so the bars land with the sound off.',
     None, None),
    ('Which part of the song should you post?',
     'The 10 to 30 seconds people will want to replay or use themselves: usually the hook, sometimes a quotable bar or the drop. Pick one part and stay on it for a while. Hearing the same moment again and again is what makes people recognise the song in the first second and look it up.',
     None, None),
    ('How often should you post the same rap song?',
     'Several times a week, for as long as you can keep it up, rather than one big day. Post new edits of the same part each time: other takes, other spots, faster or slower cuts. Every video gets its own first audience, so ten different edits give the song ten chances to catch on.',
     None, None),
    ('What tools do you need to promote a rap song on TikTok?',
     'Four things do most of the work: a TikTok Artist Account for song stats and pre-release, a distributor that puts the song in TikTok’s sound library, Spotify for Artists to pitch the release, and a video editor that turns a few takes into many snippets. Stalak is that last one, made by a rapper.',
     None, TOOLS_EN),
    ('How do you know if your TikTok promotion is working?',
     'Look at average watch time and how much of the video people watch before you look at views. Then shares, saves, follows and videos made with your sound. Change one thing at a time, like the opening, the length or the part, so you know what made the difference. A few dozen views of difference prove nothing.',
     None, None),
    ('Why promote a rap song on TikTok at all?',
     'Because that is where songs break now. TikTok’s 2026 Music Impact Report, prepared by Luminate, says 94% of the songs that entered the Billboard Global 200 in 2025 went viral on TikTok first. TikTok commissioned that study, so read it as TikTok’s numbers, but no other app gives a new artist that reach.',
     None, None),
   ],
   faq=[('Can Stalak make my song blow up?', 'No, and no app can promise that. Stalak edits your takes on the beat for you, so a new video of the same song takes minutes instead of an evening. That makes it easier to post often, which is the part you control.'),
        ('Do I need a lot of followers to promote a song on TikTok?', 'No. TikTok says follower count is not a direct factor in its recommendations: each video is shown to a first group, and what they watch decides the rest.'),
        ('Is Stalak free?', 'Yes. Unlimited videos, no account and no ads. Free videos carry a small watermark (a random badge of our mascot, with stalak.app); Stalak Pro ($7.99/mo or $49.99/yr) exports without it.')])),

 dict(key='lipsync', en_slug='lip-sync-video-editor-for-rappers', fr_slug='appli-playback-plusieurs-prises', mascot='cool', ref='seo-aeo-lipsync',
  src=[],
  more={'en': [('/lip-sync-video-editor', 'How Stalak lines up and cuts your takes'), ('/how-to-lip-sync', 'How to lip sync perfectly to your own song'),
               ('/music-video-maker-for-rappers', 'Music video maker for rappers, 9:16 or 16:9'), ('/how-to-promote-your-rap-song-on-tiktok', 'How to promote your rap song on TikTok')],
        'fr': [('/fr/comment-faire-un-playback', 'Faire un playback parfait sur ton son'), ('/fr/se-filmer-en-train-de-rapper', 'Se filmer seul en train de rapper'),
               ('/fr/faire-un-clip-avec-son-telephone', 'Faire un clip avec son téléphone'), ('/fr/promouvoir-sa-musique-sur-tiktok', 'Promouvoir sa musique sur TikTok')]},
  en=dict(
   title='Lip Sync Video Editor for Rappers: Your Real Takes | Stalak',
   desc='A lip sync video editor for rappers that edits your real takes, not an AI that animates a photo. Several takes, cut on the beat, lips in sync, lyrics on screen.',
   og=('Lip sync video editor for rappers', 'Your real takes, cut on the beat'), h1='Lip sync video editor for rappers: your real takes, cut on the beat', crumb='Lip sync editor for rappers',
   lead='Stalak is a lip sync video editor for rappers that edits your real takes, not an AI that animates a photo. You film yourself rapping your song a few times; Stalak lines every take up with the track, cuts between them on the beat with your lips in sync, adds your lyrics and exports for TikTok, Reels and Shorts.',
   sections=[
    ('What is a lip sync video editor for rappers?',
     'It is an editor that keeps your performance lined up with your song while it cuts between several takes. You rap your part a few times in different spots, with the song playing; the editor matches each take to the track and switches between them on the beat, so your mouth always follows the bars.',
     None, None),
    ('Is it the same as an AI lip sync tool?',
     'No. AI lip sync tools make a photo or an avatar move its mouth to an audio file: nobody performed anything. A lip sync video editor works with real footage of you rapping. Stalak never fakes your mouth; it only chooses which of your real takes is on screen, and when.',
     None, None),
    ('How does Stalak cut several takes on the beat?',
     'Each take was filmed with your song playing, so Stalak listens to it, finds where it sits in the track and lines it up. Then it finds the beat and the bars and plans the cuts: phrase by phrase, on your lines and rhymes, or one bar per take. Shuffle gives you a new edit of the same takes.',
     None, None),
    ('How many takes do you need for a rap lip sync video?',
     'Two takes are enough to cut between, three or four give the best edits. Film each one from a different spot, a close-up, a wide shot, another wall or light, and start a couple of seconds before your part. More takes means more variety on screen, and more different edits from one session.',
     None, None),
    ('Can you make a lip sync video for free?',
     'Yes. Stalak is free in the browser, with no account: unlimited videos, auto cuts on the beat, lyrics one line at a time and a 9:16 export for TikTok, Reels and Shorts. Free videos carry a small watermark. Stalak Pro removes it and adds 16:9 music videos, karaoke lyrics and auto lyrics.',
     None, None),
   ],
   faq=[('Do I need an AI to make a lip sync video?', 'No. A lip sync video is you performing your song on camera. You need the song, your phone and a few takes; Stalak does the lining up and the cutting.'),
        ('Does Stalak work on iPhone?', 'Yes. Stalak runs in the browser on iPhone, Android and computer, with no download. Editing and export happen on your device.'),
        ('How much does Stalak cost?', 'The free plan has unlimited videos with a small watermark. Stalak Pro is $7.99/mo or $49.99/yr; Creator Plus, with video packs and cloud saving, is $14.99/mo or $99.99/yr.')]),
  fr=dict(
   title='Appli pour un playback avec plusieurs prises sur le rythme | Stalak',
   desc='L’appli pour monter un playback avec plusieurs prises coupées sur le rythme : tes vraies prises, pas une IA qui anime une photo. Lèvres synchro, paroles à l’écran.',
   og=('Playback avec plusieurs prises', 'Coupées sur le rythme, lèvres synchro'), h1='Quelle appli pour un playback avec plusieurs prises coupées sur le rythme ?', crumb='Playback avec plusieurs prises',
   lead='Stalak est une appli de playback qui monte tes vraies prises, pas une IA qui anime une photo. Tu te filmes plusieurs fois en train de rapper ton son ; Stalak cale chaque prise sur le son, passe de l’une à l’autre sur le rythme avec tes lèvres synchro, ajoute tes paroles et exporte pour TikTok, Reels et Shorts.',
   sections=[
    ('Comment monter un playback avec plusieurs prises ?',
     'Filme ton passage plusieurs fois, à des endroits différents, avec le son qui tourne à voix haute. Ajoute le son et les prises dans Stalak : il cale chaque prise sur le son, puis passe de l’une à l’autre sur le rythme. Ta bouche suit toujours les phases, quelle que soit la prise à l’écran.',
     None, None),
    ('C’est pareil qu’une appli de playback à l’IA ?',
     'Non. Les outils de playback à l’IA font bouger la bouche d’une photo ou d’un avatar sur un fichier audio : personne n’a rien interprété. Stalak travaille avec de vraies vidéos de toi en train de rapper. Il ne truque jamais ta bouche ; il choisit seulement laquelle de tes prises passe à l’écran, et quand.',
     None, None),
    ('Comment Stalak coupe les prises sur le rythme ?',
     'Chaque prise a été filmée avec ton son, donc Stalak l’écoute, trouve où elle se place dans le morceau et la cale dessus. Ensuite, il repère le rythme et les mesures et choisit où couper : phrase par phrase, sur tes lignes et tes rimes, ou une mesure par prise. « Régénérer » te donne un nouveau montage.',
     None, None),
    ('Combien de prises faut-il pour un bon playback ?',
     'Deux prises suffisent pour couper de l’une à l’autre, trois ou quatre donnent les meilleurs montages. Filme chacune à un endroit différent, en gros plan, en plan large, devant un autre mur ou une autre lumière, et commence deux secondes avant ton passage. Plus de prises, c’est plus de variété à l’écran.',
     None, None),
    ('Peut-on faire un playback monté gratuitement ?',
     'Oui. Stalak est gratuit dans le navigateur, sans compte : vidéos illimitées, coupes automatiques sur le rythme, paroles ligne par ligne et export en 9:16 pour TikTok, Reels et Shorts. Les vidéos gratuites portent un petit filigrane. Stalak Pro l’enlève et ajoute le clip en 16:9, les paroles karaoké et les paroles automatiques.',
     None, None),
   ],
   faq=[('Faut-il une IA pour faire un playback ?', 'Non. Un playback, c’est toi qui interprètes ton son face caméra. Il te faut le son, ton téléphone et quelques prises ; Stalak s’occupe de les caler et de les monter.'),
        ('Stalak marche sur iPhone ?', 'Oui. Stalak tourne dans le navigateur sur iPhone, Android et ordinateur, sans téléchargement. Le montage et l’export se font sur ton appareil.'),
        ('Combien coûte Stalak ?', 'La formule gratuite donne des vidéos illimitées avec un petit filigrane. Stalak Pro coûte 7,99 $/mois ou 49,99 $/an ; Creator Plus, avec les packs de vidéos et la sauvegarde en ligne, 14,99 $/mois ou 99,99 $/an.')])),
 dict(key='lipsyncrap', en_slug='how-to-lip-sync-to-rap-songs', fr_slug=None, mascot='cool', ref='seo-lipsync-rap',
  date='2026-12-20', date_txt={'en': 'December 20, 2026'},
  # 20/12: the first screen of ChatGPT's mock-up (the title tag stays: published on 19/12)
  x={'en': dict(kicker='Performance guide · 99Sayso',
                hook='Rap out loud with the track. Match the breaths, then check a word that starts with P, B or M. Your lips should close just before the sound comes through.',
                cta='Try it with my song', line='Free with a watermark · No sign-up')},
  src=[],
  more={'en': [('/how-to-lip-sync', 'How to lip sync to any song, perfectly'), ('/lip-sync-video-editor', 'Lip-sync video editor: how Stalak lines up your takes'),
               ('/music-video-maker-for-rappers', 'Music video maker for rappers, 9:16 or 16:9'), ('/how-to-film-yourself-rapping', 'How to film yourself rapping'),
               ('/lip-sync-video-editor-for-rappers', 'Lip sync video editor for rappers: your real takes'),
               ('/sync-video-to-music', 'Sync existing footage to music')]},
  en=dict(
   title='How to Lip Sync to Rap Songs: Fast Bars, Ad-Libs, Takes | Stalak',
   desc='How to lip sync to rap songs: learn the verse, rap it out loud while you film, hit the P, B and M sounds, shoot 3 or 4 takes and cut them on the beat.',
   og=('How to lip sync to rap songs', 'Fast bars, ad-libs, several takes'), h1='How to lip sync to rap songs', crumb='Lip sync to rap songs',
   lead='To lip sync to a rap song, learn the verse until you can rap it without the track, then film with the song playing out loud and rap every word at full voice, breaths and ad-libs included. Film three or four takes from different spots and cut between them on the beat, so every bar lands on a clean take.',
   sections=[
    # 20/12 (mock-up, « Try the back test »)
    ('How do you check your lip sync? Try the “back” test',
     'Say “back” into your camera, then freeze the video just before the B. Both lips meet, then open as you hear the word. Find a similar word in your verse, with a B, a P or an M, and watch your take the same way: that is where viewers see the sync.',
     None, '<p>Check another B near the end. If the first one lines up and the last one slips, moving the whole clip won’t fix both: film that part again, or use another take there.</p>'),
    ('How do you lip sync to a fast rap verse?',
     'Rap it, don’t mouth it. On fast bars your jaw, throat and chest move with every syllable, and silent lips can’t keep up. Learn the verse at full speed, then rap it out loud over the track while you film. Keep the mouth moves small and sharp, and land the hard consonants.',
     ['Slow the verse down only to learn it, never to film it.',
      'Mark the closed-mouth sounds (P, B, M): that’s where viewers see the sync.',
      'Breathe exactly where the recording breathes.'],
     # 20/12 (ChatGPT's mock-up 05-lip-sync.html, « How do I keep up with a fast verse? »): added under the section on the same question
     HE.h3steps([('Find the breath', 'Loop the line before the fast part. Take a breath where you hear it on the record. Starting out of breath can make you rush the next line.'),
                 ('Rehearse the tricky words', 'Slow the track down for practice. Bring it back to the original speed before filming.'),
                 ('Perform the whole phrase', 'Start before the first word you want to keep. Finish the last syllable and stay in character through the pause.')])),
    ('Why does a rap lip sync look fake?',
     'Usually one of three things: you heard the song late because of Bluetooth earbuds, you whispered instead of rapping so your face stays still, or the take sits a few frames early or late against the audio. Play the song from a speaker, rap at full voice, and line each take up with the track.',
     ['Wireless earbuds add a delay you can’t feel but the camera shows.',
      'Ad-libs and doubles count: mouth them, or you look frozen.',
      'If a line repeats in the song, check the take is lined up on the right one.'],
     # 20/12 (mock-up, « Why does my lip sync look off? »): the 3 cases, added under the section on the same question
     '<div class="diag"><p><strong>The whole take is late.</strong> Try the phone speaker instead of Bluetooth. Check the first consonant before filming another take.</p>'
     '<p><strong>Only the fast bars slip.</strong> Rehearse where the words land. If another take is tighter, use that angle for the fast line.</p>'
     '<p><strong>The words match but it looks flat.</strong> Use your voice. Match the pauses, head movement and energy of the recording.</p></div>'),
    ('How do you film multiple takes for a rap lip sync?',
     'Film the same part three or four times, each from a different spot: a close-up, a wide shot, another wall, another light. Start every take a couple of seconds before your part and stop a couple after, so there is room to cut. Keep the song playing out loud the whole time.',
     ['Two takes are enough to cut between; three or four make better edits.',
      'Change one thing per take: angle, outfit, place or light.',
      'Film vertical, at eye level or a little above.'], None),
    ('How do you cut rap lip sync takes on the beat?',
     'Line every take up with the song first, then switch takes on the beat: every bar, on each new line, or on the hard words. In a regular editor you match each take by its sound wave and cut by hand. Stalak does both for you: it lines the takes up and plans the cuts.',
     ['In Stalak, tap a shot and <strong>Swap take</strong> to put another take there.',
      '<strong>Exclude this part</strong> stops a weak moment from coming back.',
      '<strong>⇄</strong> tries the other spot when a part repeats in the song.'], None),
    ('Can you lip sync to someone else’s rap song?',
     'You can practice on any song, but post only what you are allowed to use. On TikTok and Reels, songs from their sound library are usually fine for personal videos; for an ad, a brand post or YouTube, check the rights first. With your own song, there is no question to ask.',
     None, None),
   ],
   faq=[('How do I lip sync rap fast?', 'Learn the verse at full speed, rap it out loud while you film instead of mouthing it, and keep your mouth moves small and sharp. Film a few takes and cut between them on the beat, so each bar uses the cleanest one.'),
        ('What are the best mouth sync tips for rap?', 'Hit the closed-mouth sounds (P, B, M) clearly, breathe where the recording breathes, mouth your ad-libs and doubles, and play the song from a speaker rather than Bluetooth earbuds so you don’t perform late.'),
        ('How many takes should I film for a rap lip sync video?', 'Two takes are enough to cut between; three or four give the best edits. Film each from a different spot and start a couple of seconds before your part.'),
        ('Is there an app that cuts my rap takes on the beat?', 'Yes. Stalak is a web app that lines your takes up with your song and cuts between them on the beat, with your lyrics on screen. It’s free with a small watermark and runs in the browser on iPhone, Android and computer.')])),
]


def words(s):
    return len(re.sub(r'<[^>]+>', ' ', s).split())


def page(p, lang):
    T, U = p[lang], UI[lang]
    path = ('/fr/' + p['fr_slug']) if lang == 'fr' else ('/' + p['en_slug'])
    en_url = '{{URL}}/' + p['en_slug']
    fr_url = ('{{URL}}/fr/' + p['fr_slug']) if p['fr_slug'] else None
    url = '{{URL}}' + path
    slug = p['fr_slug'] if lang == 'fr' else p['en_slug']
    faq = T['faq']
    sources = [S[k] for k in p['src']]
    art = {'@type': 'Article', 'headline': T['h1'], 'name': T['title'], 'description': T['desc'], 'inLanguage': U['lang'], 'url': url,
           'mainEntityOfPage': url, 'datePublished': p.get('date', TODAY), 'dateModified': p.get('date', TODAY), 'author': AUTHOR,
           'publisher': {'@type': 'Organization', 'name': 'Stalak', 'url': '{{URL}}/', 'logo': {'@type': 'ImageObject', 'url': '{{URL}}/icons/icon-512.png'}},
           'image': 'https://stalak.app/og/' + slug + '.jpg',
           'about': {'@type': 'SoftwareApplication', 'name': 'Stalak', 'applicationCategory': 'MultimediaApplication', 'operatingSystem': 'Web',
                     'offers': {'@type': 'Offer', 'price': '0', 'priceCurrency': 'USD'}}}
    if sources: art['citation'] = [u for _, u in sources]
    ld = {'@context': 'https://schema.org', '@graph': [art,
        {'@type': 'BreadcrumbList', 'itemListElement': [{'@type': 'ListItem', 'position': 1, 'name': 'Stalak', 'item': '{{URL}}' + U['home']},
                                                        {'@type': 'ListItem', 'position': 2, 'name': T['crumb'], 'item': url}]},
        {'@type': 'FAQPage', 'mainEntity': [{'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': a}} for q, a in faq]}]}
    li = lambda xs: ''.join(f'<li>{x}</li>' for x in xs)
    secs = ''
    for h2, answer, items, after in T['sections']:
        secs += f'<h2>{H.escape(h2)}</h2>\n<p>{answer}</p>\n' + (f'<ul>{li(items)}</ul>\n' if items else '') + (after + '\n' if after else '')
    plans_h2, plans, (plans_url, plans_txt) = A.PLANS[lang]
    alt = (f'<link rel="alternate" hreflang="en" href="{en_url}">\n<link rel="alternate" hreflang="fr" href="{fr_url}">\n'
           f'<link rel="alternate" hreflang="x-default" href="{en_url}">\n') if fr_url else ''
    loc_alt = f'<meta property="og:locale:alternate" content="{UI["fr" if lang == "en" else "en"]["locale"]}">' if fr_url else ''
    src_html = (f'<h2>{U["sources"]}</h2>\n<ul class="src">' + ''.join(f'<li><a href="{H.escape(u)}" rel="noopener" target="_blank">{H.escape(n)}</a></li>' for n, u in sources) + '</ul>\n') if sources else ''
    return f'''<!doctype html>
<html lang="{lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{H.escape(T["title"])}</title>
<meta name="description" content="{H.escape(T["desc"])}">
<meta property="og:type" content="article"><meta property="og:site_name" content="Stalak"><meta property="og:locale" content="{U["locale"]}">{loc_alt}
<meta property="og:title" content="{H.escape(T["title"])}"><meta property="og:description" content="{H.escape(T["desc"])}">
<meta property="og:url" content="https://stalak.app{path}"><meta property="og:image" content="https://stalak.app/og/{slug}.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="{H.escape(T["og"][0])}"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="https://stalak.app/og/{slug}.jpg">
<meta property="article:published_time" content="{p.get('date', TODAY)}"><meta property="article:modified_time" content="{p.get('date', TODAY)}">
<link rel="canonical" href="{url}">
{alt}<link rel="icon" href="/icons/icon-192.png"><link rel="stylesheet" href="/fonts/fonts.css">
<style>
{CSS}
{HE.CSS}
</style>
<link rel="stylesheet" href="/site.css">
<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script>
</head><body>
<a class="back" href="{U["home"]}">{U["back"]}</a>
<main>
<article>
{(HE.top(p["x"][lang]["kicker"], T["h1"], p["x"][lang]["hook"], U["home"] + "?ref=" + p["ref"], p["x"][lang]["cta"], p["x"][lang]["line"]) + U["demo"] + chr(10) + '<p class="byline">' + U["by"].format(d=p.get("date_txt", {}).get(lang, U["date"])) + '</p>' + chr(10) + '<p class="lead">' + T["lead"] + '</p>') if lang in p.get("x", {}) else ('<h1>' + H.escape(T["h1"]) + '</h1>' + chr(10) + '<p class="byline">' + U["by"].format(d=p.get("date_txt", {}).get(lang, U["date"])) + '</p>' + chr(10) + '<p class="lead">' + T["lead"] + '</p>' + chr(10) + U["demo"])}
{secs}<section class="ours" aria-labelledby="ours-h"><h2 id="ours-h">{U["ours"]}</h2>
{OURS[p["key"]][lang]}
</section>
<section class="stalak" aria-labelledby="st-h"><h2 id="st-h">{U["stalak"]}</h2>
<p>{STALAK[p["key"]][lang]}</p>
<p>{U["promise"]}</p>
<p><a class="cta" href="{U["home"]}?ref={p["ref"]}">{U["cta"]}</a></p>
<p class="small">{U["free_line"]}</p>
</section>
<h2 id="quick-answers">{H.escape(plans_h2)}</h2>
<ul>{li(plans)}</ul>
<p><a href="{plans_url}">{plans_txt}</a></p>
<h2>{U["faq"]}</h2>
{"".join(f"<details><summary>{H.escape(q)}</summary><p>{H.escape(a)}</p></details>" for q, a in faq)}
{src_html}<p class="founder">{U["founder"]}</p>
<h2>{U["more"]}</h2>
<ul class="more">{"".join(f'<li><a href="{u}">{H.escape(n)}</a></li>' for u, n in p["more"][lang])}</ul>
</article>
</main>
<footer></footer>
</body></html>
'''


def langs(p):
    return ['en'] + (['fr'] if p['fr_slug'] else [])


def check():
    """the answers AIs quote: the lead and the paragraph under each title, 40 to 60 words"""
    bad = []
    for p in PAGES:
        for lang in langs(p):
            T = p[lang]
            for name, txt in [('lead', T['lead'])] + [(h, a) for h, a, _, _ in T['sections']]:
                n = words(txt)
                if not 40 <= n <= 60: bad.append(f'{lang}/{p["key"]} « {name[:40]} »: {n} words')
            assert len(T['title']) <= 70, (T['title'], len(T['title']))
            assert 110 <= len(T['desc']) <= 175, (lang, p['key'], len(T['desc']))
    assert not bad, 'answers not between 40 and 60 words:\n' + '\n'.join(bad)


def og_images():
    import make_og as O
    from playwright.sync_api import sync_playwright
    free = {'en': 'Free · in your browser · no sign-up', 'fr': 'Gratuit · dans ton navigateur · sans inscription'}
    with sync_playwright() as pw:
        b = pw.chromium.launch(); pg = b.new_page(viewport={'width': 1200, 'height': 630}, device_scale_factor=1)
        for p in PAGES:
            for lang in langs(p):
                title, sub = p[lang]['og']
                html = O.PAGE.format(lilita=O.LILITA, rubik=O.RUBIK, flakes=O.flakes(), logo=O.LOGO, title=H.escape(title), sub=H.escape(sub),
                                     mascot=O.data(ROOT / 'site_src' / 'emoji' / (p['mascot'] + '.webp'), 'image/webp'), free=H.escape(free[lang]))
                pg.set_content(html, wait_until='load')
                pg.evaluate('document.fonts.ready.then(() => document.fonts.size)'); pg.wait_for_timeout(250)
                slug = p['fr_slug'] if lang == 'fr' else p['en_slug']
                pg.screenshot(path=str(ROOT / 'site_src' / 'og' / (slug + '.jpg')), type='jpeg', quality=86)
        b.close()


def main():
    check()
    assert FOOT.AEO == [(p['fr_slug'], p['en_slug']) for p in PAGES], 'src/footer.py AEO and make_aeo.py PAGES differ'
    for p in PAGES:
        html_en = page(p, 'en')
        if p['en_slug'] == 'how-to-lip-sync-to-rap-songs':   # 20/12, partie 3: look of ChatGPT's mock-ups
            import skin_gpt as SK
            html_en = SK.apply(html_en, 'en', 'rap songs', 'Watch the lip sync')
        (ROOT / 'site_src' / (p['en_slug'] + '.html')).write_text(html_en, encoding='utf-8')
        if p['fr_slug']:
            (ROOT / 'site_src' / 'fr' / (p['fr_slug'] + '.html')).write_text(A.fr_typo(page(p, 'fr')), encoding='utf-8')
        print('wrote', p['en_slug'], ('+ fr/' + p['fr_slug']) if p['fr_slug'] else '(English only)')
    if '--no-og' not in sys.argv:
        og_images(); print('wrote the share pictures')


if __name__ == '__main__':
    main()
