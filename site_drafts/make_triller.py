# Marketing & croissance — writes site_src/triller-alternative.html (EN) and site_src/fr/alternative-triller.html (FR).
# Run: python3 site_drafts/make_triller.py   (then python3 build_site.py …). Re-check every Triller fact and its date before a change.
# Owner's decision of 31/10 (option B): ONE neutral, true comparison page with Triller, in English and French, linked from
# nowhere else on the site (no link from the home page, the pricing page or the app). Facts about Triller are dated and sourced.
import json, html as H, pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import make_aide as A   # 15/12: the shared « quick answers » (price, devices, account, watermark)
import hero as HE      # 20/12: the top of the page and the blocks taken from ChatGPT's mock-up (site_drafts/hero.py)
REPO = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else pathlib.Path(__file__).resolve().parent.parent
DATE = '2026-11-01'       # first published
MODIFIED = '2026-12-27'   # 27/12: two questions asked under Triller's posts (get it back, new phone); 06/11: no more ads, new watermark; 02/12 (relevé AEO): short answer on top, questions as titles, longer FAQ, app schema;
                          # 15/12 (plan SEO du Chef, point 1): « What is the new Triller app? », « Triller replacement / apps like Triller » with a sourced table (owner, 05/12: competitors may be named)

SOURCES = {
 'en': [
  ('https://www.globenewswire.com/news-release/2026/06/29/3319212/0/en/triller-group-inc-responses-to-shareholder-questions-following-the-annual-meeting-held-on-june-10-2026.html',
   'Triller Group, “Responses to Shareholder Questions Following the Annual Meeting held on June 10, 2026”, GlobeNewswire, June 29, 2026', 'the legacy app was shut down; “the strategy is not to recreate old Triller”; planned new name: Eight Holdings'),
  ('https://www.sec.gov/Archives/edgar/data/1769624/000121390026067678/ea029444502ex99-2.htm',
   'Triller Group, shareholder update presentation, annual general meeting, June 2026 (SEC filing, exhibit 99.2)', '“Legacy app shut down”; no revenue from social media in 2025'),
  ('https://www.digitalmusicnews.com/2026/07/15/merlin-triller-lawsuit-default-judgment/',
   'Digital Music News, “Merlin Scores $3.2 Million Default Judgment Against Triller”, July 15, 2026', 'Triller shut down its video-sharing app earlier in 2026'),
  ('https://www.androidpolice.com/2015/12/19/hands-on-popular-lip-sync-music-video-app-triller-comes-to-google-play-its-actually-incredibly-fun-to-play-with/',
   'Android Police, hands-on with Triller on Google Play, December 19, 2015', 'how the app worked: a song, several takes, an automatic edit; free'),
  ('https://en.wikipedia.org/wiki/Triller_(app)', 'Wikipedia, “Triller (app)”', 'launch in 2015, the multi-take editing, the app’s history; as of August 2026, the app’s online services no longer work and it can no longer be downloaded from the App Store'),
  ('https://apps.apple.com/us/app/mshup/id6818698815', 'App Store (US), “MshUp” by James Bridges, read on December 15 and December 20, 2026', 'what it does, the free version (up to 3 takes, 45-second parts, watermark) and the prices of MshUp Pro'),
  ('https://www.appbrain.com/app/mshup/com.babydodge.mshup', 'AppBrain, “MshUp” on Google Play', 'the Android version'),
  ('https://cutz.cr4tes.lol/cutz/', 'CUTZ, “Music Video Maker” (cutz.cr4tes.lol), read on December 15 and December 20, 2026', 'a browser music video maker that calls itself a Triller alternative; free with a watermark, PRO at $7.50/mo; since December 2026 its site also says it is on the App Store, free on iPhone'),
 ],
}
SOURCES['fr'] = [(u, t, {
  0: 'l’ancienne appli a été arrêtée ; « the strategy is not to recreate old Triller » ; nouveau nom prévu : Eight Holdings',
  1: '« Legacy app shut down » ; aucun revenu des réseaux sociaux en 2025',
  2: 'Triller a fermé son appli de partage de vidéos plus tôt en 2026',
  3: 'le fonctionnement de l’appli : un son, plusieurs prises, un montage automatique ; gratuite',
  4: 'la sortie en 2015, le montage multi-prises, l’histoire de l’appli ; depuis août 2026, les services en ligne de l’appli ne marchent plus et elle n’est plus téléchargeable sur l’App Store',
  5: 'ce que fait l’appli, la version gratuite (3 prises au plus, passages de 45 secondes, filigrane) et les prix de MshUp Pro',
  6: 'la version Android',
  7: 'un outil de clip dans le navigateur qui se présente comme une alternative à Triller ; gratuit avec filigrane, PRO à 7,50 $/mois ; depuis décembre 2026, son site dit aussi qu’il est sur l’App Store, gratuit sur iPhone'}[i]) for i, (u, t, _) in enumerate(SOURCES['en'])]

T = {
 'en': dict(
  path='/triller-alternative', other='/fr/alternative-triller', home='/', pricing='/pricing', locale='en_US', lang='en',
  title='Triller Alternative & Replacement (2026): Apps Like Triller | Stalak',
  desc='Triller is no longer in the App Store. Stalak, MshUp and CUTZ now do its multi-take edit: compared here. Stalak cuts your takes on the beat, free.',
  crumb='Triller alternative', back='← Back to Stalak',
  h1_ld='Triller alternative: cut your lip-sync takes on the beat',   # kept in the structured data
  # 20/12 (mission Chef, ChatGPT's mock-up 01-triller.html): the first screen and 2 practical sections, ADDED to the page
  kicker='Multi-take video editor', h1='A Triller alternative for rap videos',
  hook='Miss the way Triller switched angles on the beat? Add your song and a few lip-sync takes. Stalak lines them up and cuts between them in your browser.',
  line='No sign-up · Free exports have a watermark',
  s_replace='What does Stalak replace?',
  replace=['Record several takes over your own track.', 'Switch angles on the beat while the song keeps playing.', 'Save a vertical video for TikTok, Reels or Shorts.'],
  replace_note='Looking for the old feed or your Triller account? Stalak is an editor. It can’t bring back your posts, followers or drafts.',
  s_look='How do I get that Triller look?',
  look=[('Pick the hook', 'Import your song and drag the handles around the part you want to post.'),
        ('Film it twice', 'Get close for one take. Step back for the next. Perform the same words both times.'),
        ('Listen for the switch', 'Preview the edit. Try <strong>Every bar</strong> for one cut per bar, then tap <strong>↻ Shuffle</strong> if you want a different edit of the hook.')],
  keep_h='Keep going', keep=[('/best-apps-for-rap-snippet-videos', 'Compare rap video apps'), ('/how-to-make-a-music-video-on-your-phone', 'Make a rap video on your phone'), ('/pricing', 'Compare Stalak plans')],
  end=('Got a hook in mind?', 'Start with the audio. You can film inside Stalak.'),
  updated='Updated December 20, 2026 · Written by the team that makes Stalak. Every fact about Triller on this page comes from a source listed at the bottom.',
  answer_h='Short answer',
  answer='Triller’s parent company says it shut down the original Triller app in 2026 and does not plan to bring it back as it was; since August 2026, the app can no longer be downloaded from the App Store. Stalak is a free alternative for Triller’s signature feature: it turns several takes of your song into one video cut on the beat, with your lips in sync, right in your browser.',
  lead='Upload your song, add a few takes of you performing it, and Stalak cuts between them on the beat, with your lyrics on screen if you want. Then post the video on TikTok, Reels or Shorts. There’s nothing to install, and the free plan needs no account.',
  cta1='Make my video for free', cta2='Make my video, free',
  s_what='What happened to Triller?',
  what=['In June 2026, Triller Group, Triller’s parent company, told its shareholders that the legacy Triller app had been shut down because it didn’t work economically, and that “the strategy is not to recreate old Triller”. In July 2026, Digital Music News also reported that Triller had shut down its video-sharing app earlier in the year.',
        'Triller launched in 2015 as a music video app. You picked a song, filmed yourself performing part of it a few times, and the app edited your takes into one clip timed to the music. You could then swap a shot for another take before sharing. Over the years, Triller grew into a social network and a media company.',
        'Triller Group’s shareholders also approved renaming the company Eight Holdings, which plans to focus on making money from social, sports and financial services rather than on the old app.',
        'So if Triller was how you edited your videos, you need another tool for that part.'],
  s_new='What is the new Triller app?',
  new=['There is no new Triller app. Triller Group shut down the original app, says it won’t recreate it, and is renaming itself Eight Holdings. When people search for “the new Triller”, they usually mean an app that does what Triller’s editor did: turn several takes of one song into one video cut on the beat.',
       'In December 2026, three tools do that: Stalak, in the browser; MshUp, an iPhone and Android app; and CUTZ, in the browser. The table below compares them with their own published facts.'],
  s_apps='Triller replacement: apps like Triller in 2026',
  apps_note='Facts about MshUp and CUTZ come from their own App Store and web pages, read on December 15 and checked again on December 20, 2026 (links in the sources). Prices can change: check them before you pay. We make Stalak, so read this table knowing that.',
  apps_cols=('', 'Stalak', 'MshUp', 'CUTZ'),
  apps_rows=[('Where it runs', 'In the browser: iPhone, Android, computer', 'iPhone app; Android app', 'In the browser; its site says it is also a free iPhone app on the App Store'),
             ('Your song', 'Your own file (MP3, WAV, M4A) or a video’s sound', 'Import your song', 'A song from your music library'),
             ('How it edits your takes', 'Lines each take up with the song, cuts on the beat, on your words or every bar', 'Cuts between your takes in sync with the music; shuffle, swap a take', 'Record selfie cuts to the beat; it lines them up on the song’s beats'),
             ('Lyrics on screen', 'Yes (karaoke with Pro)', 'Your own text on the video', 'Not mentioned'),
             ('Free version', 'Unlimited videos, small watermark', 'Up to 3 takes, parts up to 45 s, small watermark (first video without)', 'Free, with a watermark'),
             ('Paid plan', 'Pro $7.99/mo or $49.99/yr', 'Pro $4.99/mo, $39.99/yr or $99.99 once (US App Store)', 'PRO $7.50/mo')],
  more_vs='Side by side, in more detail: <a href="/stalak-vs-cutz">Stalak vs CUTZ</a> and <a href="/capcut-auto-cut-alternative-for-rappers">Stalak vs CapCut Auto Cut</a>. To cut on the beat, you need your song’s tempo: our free <a href="/song-bpm-finder">song BPM finder</a> gives it in seconds.',
  s_table='How does Stalak compare with Triller?',
  table_note='The Triller column describes the app as Android Police reviewed it in 2015 and as its parent company described it in 2026. Stalak’s prices and features are those of December 15, 2026.',
  cols=('', 'Triller', 'Stalak'),
  rows=[('Edits several takes of one song for you', 'Yes, it was its signature feature', 'Yes: cuts on the beat, phrase by phrase, on your lines or every bar'),
        ('Where it runs', 'iPhone and Android app', 'In the browser, on iPhone, Android or computer'),
        ('The song', 'Featured tracks, or music from your phone (2015)', 'Your own file: MP3, WAV, M4A, or the sound of a video'),
        ('Social feed', 'Yes, it was a social video app', 'No: you post your video on TikTok, Instagram or YouTube'),
        ('Price', 'Free (2015)', 'Free, with a small watermark; Pro $7.99/mo or $49.99/yr'),
        ('Status in December 2026', 'Original app shut down, according to its parent company; no longer in the App Store', 'Online')],
  s_adds='What does Stalak do that Triller didn’t?',
  adds=['Lyrics on screen: one line at a time for free; word-by-word and karaoke with Stalak Pro; lyrics written and synced from your vocals (Pro).',
        'You pick how it cuts: with the music, phrase by phrase (from Chill to Punchy), on your lines and rhymes (once your lyrics are synced), or every bar.',
        'A full 16:9 music video of the whole song for YouTube, with effects like flash, zoom, shake and slow-mo (for Stalak Pro and Creator Plus subscribers).',
        'Packs of 5 to 30 differently cut videos from one song, from just 2 takes (Creator Plus).',
        'Editing happens on your device, so your videos stay with you. The only exceptions: cloud projects (Creator Plus) and the audio sent for auto lyrics.',
        'English and French.'],
  s_not='What doesn’t Stalak do?',
  nots=['It isn’t a social network: no feed, no followers. You post where your audience already is.',
        'There’s no song catalog: you bring your own track. For a cover, only post songs you’re allowed to use.',
        'There’s no app to download: Stalak runs in the browser, and you can add it to your home screen.',
        'Free videos carry a small watermark (our mascot and stalak.app). To export without it, go Pro.'],
  s_who='Is Stalak the right fit?',
  who=['<strong>Yes</strong>, if you made Triller videos of your own songs and want the same multi-take edit for TikTok, Reels or Shorts, with your lyrics on screen.',
       '<strong>Probably not</strong>, if you mainly want an app to scroll and share videos with a community, or a library of licensed songs to lip-sync to.'],
  s_how='How do you make a Triller-style video with Stalak?',
  how=['Import your song (MP3, WAV, M4A, or a video’s sound) and pick the part you want to post.',
       'Add 2 or more takes of you performing it: videos filmed with the song playing out loud, or filmed right in Stalak.',
       'Pick how it cuts (Auto, On the words or Every bar), add your lyrics if you want, and export for TikTok, Reels or Shorts.'],
  s_faq='FAQ',
  faq=[('What is the new Triller app?', 'There is no new Triller app: Triller’s parent company shut down the original one and says it won’t recreate it. Apps that now do Triller’s multi-take edit include Stalak (in the browser), MshUp (iPhone and Android) and CUTZ (in the browser).'),
       ('Can I use a song I already recorded?', 'Yes. Import an MP3, WAV or M4A, or the audio from a video. Bring your own track.'),
       ('Can I use old takes?', 'Yes, if you still have the files. Use takes in which the same version of the song can be heard.'),
       ('Is Triller still working?', 'Triller Group, Triller’s parent company, said in June 2026 that the legacy Triller app had been shut down, and that it doesn’t plan to recreate it as it was. For the latest, check the app store on your phone.'),
       ('How do I get Triller back?', 'You can’t get the original app back: Triller Group says it shut it down and won’t recreate it as it was, and the App Store no longer has it. If it still opens on your phone, save your videos to your camera roll. For new edits, Stalak cuts several takes of your song on the beat, in your browser.'),
       ('New phone, no Triller: what can I use instead?', 'Triller can no longer be downloaded from the App Store, so changing phones can leave you without it. Stalak needs no download: open stalak.app in Safari or Chrome, on iPhone or Android, add your song and a few takes, and it cuts them on the beat. One limit: Stalak can’t recover videos or drafts that stayed in Triller.'),
       ('What app does what Triller did?', 'Triller’s signature feature was turning several takes of one song into one video cut to the music. Stalak does that in your browser: upload the song, add your takes, and it cuts between them on the beat, on your lines or every bar, with your lyrics on screen if you want.'),
       ('Is Stalak free?', 'Yes, with no account and no ads: unlimited videos, lyrics one line at a time, 3 filters and 9:16 export. Free videos carry a small watermark (a random badge of our mascot, with stalak.app). Stalak Pro ($7.99/mo or $49.99/yr) removes it, and adds 16:9 music videos, karaoke lyrics, every filter and auto lyrics. Creator Plus ($14.99/mo or $99.99/yr) adds video packs, automatic cloud saving (100 GB) and “Talk to a human”.'),
       ('Do I need to download an app?', 'No. Stalak runs in the browser on iPhone, Android or computer, at stalak.app. Editing and export happen on your device.'),
       ('What is the best Triller alternative in 2026?', 'It depends on what you used Triller for. To scroll and share videos with a community, people moved to the big social apps. To turn several takes of your song into one video cut to the music, the way Triller’s editor did, Stalak does it in your browser with lyrics on screen, MshUp does it in an iPhone or Android app, and CUTZ in the browser. All three have a free version with a watermark.'),
       ('Can I make a Triller-style video on iPhone?', 'Yes. Open stalak.app in Safari on your iPhone, import your song, film or add 2 or more takes, and Stalak cuts them on the beat. You can add Stalak to your home screen like an app. It also works on Android and on a computer.'),
       ('Does Stalak use AI to fake my lip sync?', 'No. Stalak never generates a face or moves your mouth. It edits your real takes: you perform the song, Stalak lines every take up with the audio and chooses which one is on screen, so your lips always follow the track.'),
       ('Is Stalak related to Triller?', 'No. Stalak is an independent tool made by 99Sayso, a rapper from the Alaska collective. It isn’t affiliated with Triller or Triller Group.')],
  founder='Stalak is made by 99Sayso, an independent rapper from the Alaska collective. He coded it to cut his own takes to the beat.',
  s_src='Sources', src_note='Checked on November 1, 2026, then on December 2, December 15 and December 20, 2026.',
  tm='Triller, MshUp and CUTZ are trademarks of their owners. Stalak is an independent product, not affiliated with, endorsed or sponsored by any of them.',
  lang_link=('Version française', 'fr'),
  footer=[('/pricing', 'Pricing'), ('/terms', 'Terms'), ('/refunds', 'Refunds'), ('/privacy', 'Privacy'), ('/legal-notice', 'Legal notice'), ('/privacy#cookies', 'Cookie settings'), ('/privacy#choices', 'Your Privacy Choices')],
 ),
 'fr': dict(
  path='/fr/alternative-triller', other='/triller-alternative', home='/fr/', pricing='/fr/tarifs', locale='fr_FR', lang='fr',
  title='Alternative à Triller (2026) : les applis qui remplacent Triller | Stalak',
  desc='Triller n’est plus sur l’App Store. Stalak, MshUp et CUTZ font son montage multi-prises : on les compare. Stalak coupe tes prises sur le rythme, gratuit.',
  crumb='Alternative à Triller', back='← Retour à Stalak',
  h1_ld='Alternative à Triller : tes prises de playback montées sur le rythme',   # gardé dans les données structurées
  kicker='Montage multi-prises', h1='Une alternative à Triller pour tes vidéos de rap',
  hook='Tu regrettes Triller qui changeait d’angle sur le rythme ? Ajoute ton son et quelques prises de playback. Stalak les cale et coupe de l’une à l’autre, dans ton navigateur.',
  line='Sans compte · Les exports gratuits ont un filigrane',
  s_replace='Que remplace Stalak ?',
  replace=['Enregistrer plusieurs prises sur ton propre son.', 'Changer d’angle sur le rythme pendant que le son continue.', 'Sortir une vidéo verticale pour TikTok, Reels ou Shorts.'],
  replace_note='Tu cherches l’ancien fil d’actualité ou ton compte Triller ? Stalak est un outil de montage. Il ne peut pas récupérer tes posts, tes abonnés ni tes brouillons.',
  s_look='Comment retrouver le style Triller ?',
  look=[('Choisis le refrain', 'Importe ton son et tire les poignées autour du passage que tu veux poster.'),
        ('Filme-le deux fois', 'Une prise de près, la suivante en reculant. Les mêmes paroles les deux fois.'),
        ('Écoute le changement', 'Regarde le montage. Essaie <strong>Par mesure</strong> pour une coupe par mesure, puis touche <strong>↻ Régénérer</strong> pour un autre montage du refrain.')],
  keep_h='Pour aller plus loin', keep=[('/fr/meilleures-applis-clip-rap-plusieurs-prises', 'Comparer les applis de clip rap'), ('/fr/faire-un-clip-avec-son-telephone', 'Faire un clip de rap avec ton téléphone'), ('/fr/tarifs', 'Comparer les formules de Stalak')],
  end=('Un refrain en tête ?', 'Commence par le son. Tu peux filmer directement dans Stalak.'),
  updated='Mis à jour le 20 décembre 2026 · Écrit par l’équipe qui fait Stalak. Chaque information sur Triller vient d’une source citée en bas de page.',
  answer_h='En bref',
  answer='La société mère de Triller dit avoir arrêté l’appli Triller d’origine en 2026, et ne pas vouloir la refaire telle qu’elle était ; depuis août 2026, l’appli n’est plus téléchargeable sur l’App Store. Stalak est une alternative gratuite pour la fonction phare de Triller : il transforme plusieurs prises de ton son en une vidéo montée sur le rythme, lèvres synchro, directement dans ton navigateur.',
  lead='Tu importes ton son, tu ajoutes quelques prises où tu le chantes, et Stalak coupe de l’une à l’autre sur le rythme, avec tes paroles à l’écran si tu veux. Ensuite, tu postes ta vidéo sur TikTok, Reels ou Shorts. Rien à installer, et la formule gratuite ne demande pas de compte.',
  cta1='Monter ma vidéo, gratuit', cta2='Monter ma vidéo, gratuit',
  s_what='Que s’est-il passé avec Triller ?',
  what=['En juin 2026, Triller Group, la société mère de Triller, a expliqué à ses actionnaires avoir arrêté l’ancienne appli Triller, faute de modèle économique viable, et que sa stratégie n’était pas de recréer l’ancien Triller. En juillet 2026, Digital Music News a aussi écrit que Triller avait fermé son appli de partage de vidéos plus tôt dans l’année.',
        'Triller est sortie en 2015 : c’était une appli de clips musicaux. Tu choisissais un son, tu te filmais plusieurs fois sur un passage, et l’appli montait tes prises en une seule vidéo calée sur la musique. Tu pouvais ensuite remplacer un plan par une autre prise avant de partager. Avec les années, Triller est devenue un réseau social et une entreprise de médias.',
        'Les actionnaires ont aussi approuvé le nouveau nom de la société, Eight Holdings, qui veut gagner de l’argent avec les réseaux sociaux, le sport et les services financiers plutôt qu’avec l’ancienne appli.',
        'Si Triller te servait à monter tes vidéos, il te faut donc un autre outil pour ça.'],
  s_new='Quelle est la nouvelle appli Triller ?',
  new=['Il n’y a pas de nouvelle appli Triller. Triller Group a arrêté l’appli d’origine, dit ne pas vouloir la recréer, et prend le nom d’Eight Holdings. Quand on cherche « le nouveau Triller », on cherche en général une appli qui fait ce que faisait l’éditeur de Triller : transformer plusieurs prises d’un même son en une vidéo montée sur le rythme.',
       'En décembre 2026, trois outils le font : Stalak, dans le navigateur ; MshUp, une appli iPhone et Android ; et CUTZ, dans le navigateur. Le tableau ci-dessous les compare avec ce qu’ils publient eux-mêmes.'],
  s_apps='Remplacer Triller : les applis comme Triller en 2026',
  apps_note='Les infos sur MshUp et CUTZ viennent de leurs propres pages App Store et web, lues le 15 décembre et vérifiées de nouveau le 20 décembre 2026 (liens dans les sources). Les prix peuvent changer : vérifie-les avant de payer. Nous faisons Stalak : lis ce tableau en le sachant.',
  apps_cols=('', 'Stalak', 'MshUp', 'CUTZ'),
  apps_rows=[('Où ça marche', 'Dans le navigateur : iPhone, Android, ordinateur', 'Appli iPhone ; appli Android', 'Dans le navigateur ; son site dit qu’il est aussi une appli iPhone gratuite sur l’App Store'),
             ('Ton son', 'Ton propre fichier (MP3, WAV, M4A) ou le son d’une vidéo', 'Tu importes ton son', 'Un son de ta bibliothèque musicale'),
             ('Comment il monte tes prises', 'Cale chaque prise sur le son, coupe sur les temps, sur les mots ou par mesure', 'Coupe entre tes prises en rythme avec la musique ; mélanger, changer une prise', 'Tu enregistres des plans selfie sur le rythme ; il les place sur les temps du son'),
             ('Paroles à l’écran', 'Oui (karaoké avec Pro)', 'Ton propre texte sur la vidéo', 'Pas indiqué'),
             ('Version gratuite', 'Vidéos sans limite, petit filigrane', '3 prises au plus, passages de 45 s au plus, petit filigrane (1re vidéo sans)', 'Gratuit, avec filigrane'),
             ('Formule payante', 'Pro 7,99 $/mois ou 49,99 $/an', 'Pro 4,99 $/mois, 39,99 $/an ou 99,99 $ une fois (App Store US)', 'PRO 7,50 $/mois')],
  more_vs='En détail, côte à côte (en anglais) : <a href="/stalak-vs-cutz" hreflang="en">Stalak vs CUTZ</a> et <a href="/capcut-auto-cut-alternative-for-rappers" hreflang="en">Stalak vs CapCut Auto Cut</a>. Pour couper sur le rythme, il faut le tempo de ton son : notre <a href="/song-bpm-finder" hreflang="en">détecteur de BPM</a> gratuit te le donne en quelques secondes.',
  s_table='Comment Stalak se compare à Triller ?',
  table_note='La colonne Triller décrit l’appli telle qu’Android Police l’a testée en 2015 et telle que sa société mère la décrit en 2026. Les prix et fonctions de Stalak sont ceux du 15 décembre 2026.',
  cols=('', 'Triller', 'Stalak'),
  rows=[('Monte pour toi plusieurs prises d’un même son', 'Oui, c’était sa fonction phare', 'Oui : coupes sur les temps, sur les mots ou par mesure'),
        ('Où ça marche', 'Appli iPhone et Android', 'Dans le navigateur, sur iPhone, Android ou ordinateur'),
        ('Le son', 'Des titres proposés, ou la musique de ton téléphone (2015)', 'Ton propre fichier : MP3, WAV, M4A, ou le son d’une vidéo'),
        ('Fil social', 'Oui, c’était une appli sociale de vidéos', 'Non : tu postes ta vidéo sur TikTok, Instagram ou YouTube'),
        ('Prix', 'Gratuite (2015)', 'Gratuit, avec un petit filigrane ; Pro à 7,99 $/mois ou 49,99 $/an'),
        ('État en décembre 2026', 'Appli d’origine arrêtée, selon sa société mère ; plus sur l’App Store', 'En ligne')],
  s_adds='Que fait Stalak de plus que Triller ?',
  adds=['Les paroles à l’écran : en phrase entière en gratuit ; mot par mot et karaoké avec Stalak Pro ; paroles écrites et calées à partir de ta voix (Pro).',
        'Tu choisis comment ça coupe : avec la musique, phrase par phrase (de Posé à Nerveux), sur tes phrases et tes rimes (une fois tes paroles calées), ou à chaque mesure.',
        'Un clip 16:9 de tout le son pour YouTube, avec des effets : flash, zoom, secousse, ralenti… (pour les abonnés Stalak Pro et Creator Plus).',
        'Des packs de 5 à 30 vidéos aux coupes différentes du même son, dès 2 prises (Creator Plus).',
        'Le montage se fait sur ton appareil : tes vidéos restent chez toi, sauf tes projets en ligne (Creator Plus) et le son envoyé pour les paroles automatiques.',
        'En français et en anglais.'],
  s_not='Qu’est-ce que Stalak ne fait pas ?',
  nots=['Ce n’est pas un réseau social : pas de fil, pas d’abonnés. Tu postes là où ton public est déjà.',
        'Pas de catalogue de sons : tu apportes ton propre morceau. Pour une reprise, poste seulement ce que tu as le droit d’utiliser.',
        'Pas d’appli à télécharger : Stalak marche dans le navigateur, et tu peux l’ajouter à ton écran d’accueil.',
        'Les vidéos gratuites ont un petit filigrane (la mascotte et stalak.app). Pour tes vidéos sans filigrane, passe à Pro.'],
  s_who='Stalak est-il fait pour toi ?',
  who=['<strong>Oui</strong>, si tu faisais des vidéos Triller sur tes propres sons et que tu veux le même montage multi-prises pour TikTok, Reels ou Shorts, avec tes paroles à l’écran.',
       '<strong>Sans doute pas</strong>, si tu cherches surtout une appli pour regarder et partager des vidéos avec une communauté, ou un catalogue de titres sous licence pour faire du playback.'],
  s_how='Comment refaire une vidéo façon Triller avec Stalak ?',
  how=['Importe ton son (MP3, WAV, M4A, ou le son d’une vidéo) et choisis le passage à poster.',
       'Ajoute au moins 2 prises où tu chantes dessus : des vidéos filmées avec le son qui joue à voix haute, ou filmées directement dans Stalak.',
       'Choisis comment ça coupe (Auto, Sur les mots ou Par mesure), ajoute tes paroles si tu veux, et exporte pour TikTok, Reels ou Shorts.'],
  s_faq='Questions fréquentes',
  faq=[('Quelle est la nouvelle appli Triller ?', 'Il n’y a pas de nouvelle appli Triller : la société mère a arrêté l’appli d’origine et dit ne pas vouloir la recréer. Les applis qui font aujourd’hui le montage multi-prises de Triller : Stalak (dans le navigateur), MshUp (iPhone et Android) et CUTZ (dans le navigateur).'),
       ('Puis-je utiliser un son déjà enregistré ?', 'Oui. Importe un MP3, un WAV, un M4A ou le son d’une vidéo. Tu apportes ton propre morceau.'),
       ('Puis-je utiliser d’anciennes prises ?', 'Oui, si tu as encore les fichiers. Prends des prises où l’on entend la même version du morceau.'),
       ('Triller marche-t-elle encore ?', 'Triller Group, la société mère de Triller, a indiqué en juin 2026 avoir arrêté l’ancienne appli Triller, et ne pas vouloir la recréer telle qu’elle était. Pour l’état le plus récent, regarde le magasin d’applis de ton téléphone.'),
       ('Comment récupérer Triller ?', 'Tu ne peux pas récupérer l’appli d’origine : Triller Group dit l’avoir arrêtée et ne pas vouloir la recréer telle qu’elle était, et l’App Store ne l’a plus. Si elle s’ouvre encore sur ton téléphone, enregistre tes vidéos dans ta galerie. Pour tes prochains montages, Stalak coupe plusieurs prises de ton son sur le rythme, dans ton navigateur.'),
       ('Nouveau téléphone, plus de Triller : que prendre à la place ?', 'Triller n’est plus téléchargeable sur l’App Store, donc tu peux te retrouver sans en changeant de téléphone. Stalak ne se télécharge pas : ouvre stalak.app dans Safari ou Chrome, sur iPhone ou Android, ajoute ton son et quelques prises, et il les coupe sur le rythme. Une limite : Stalak ne récupère pas les vidéos ou les brouillons restés dans Triller.'),
       ('Quelle appli fait ce que faisait Triller ?', 'La fonction phare de Triller, c’était de transformer plusieurs prises d’un même son en une seule vidéo montée sur la musique. Stalak le fait dans ton navigateur : tu importes ton son, tu ajoutes tes prises, et il coupe de l’une à l’autre sur les temps, sur les mots ou par mesure, avec tes paroles à l’écran si tu veux.'),
       ('Stalak est-il gratuit ?', 'Oui, sans compte et sans pub : montage illimité, paroles en phrase entière, 3 filtres et export 9:16. Les vidéos gratuites ont un petit filigrane (un badge de la mascotte au hasard, avec stalak.app). Stalak Pro (7,99 $/mois ou 49,99 $/an) l’enlève, et ajoute le clip 16:9, le karaoké, tous les filtres et les paroles automatiques. Creator Plus (14,99 $/mois ou 99,99 $/an) ajoute les packs de vidéos, la sauvegarde en ligne automatique (100 Go) et « Parler à un humain ».'),
       ('Faut-il télécharger une appli ?', 'Non. Stalak marche dans le navigateur sur iPhone, Android ou ordinateur, sur stalak.app. Le montage et l’export se font sur ton appareil.'),
       ('Quelle est la meilleure alternative à Triller en 2026 ?', 'Ça dépend de ce que tu faisais sur Triller. Pour regarder et partager des vidéos avec une communauté, les gens sont partis vers les grands réseaux sociaux. Pour transformer plusieurs prises de ton son en une vidéo montée sur la musique, comme l’éditeur de Triller, Stalak le fait dans ton navigateur avec tes paroles à l’écran, MshUp dans une appli iPhone ou Android, et CUTZ dans le navigateur. Les trois ont une version gratuite avec filigrane.'),
       ('Peut-on faire une vidéo façon Triller sur iPhone ?', 'Oui. Ouvre stalak.app dans Safari sur ton iPhone, importe ton son, filme ou ajoute au moins 2 prises, et Stalak les coupe sur le rythme. Tu peux ajouter Stalak à ton écran d’accueil comme une appli. Ça marche aussi sur Android et sur ordinateur.'),
       ('Stalak utilise-t-il une IA pour truquer mon playback ?', 'Non. Stalak ne crée jamais de visage et ne fait jamais bouger ta bouche. Il monte tes vraies prises : tu chantes ton son, Stalak cale chaque prise sur l’audio et choisit laquelle passe à l’écran, donc tes lèvres suivent toujours le morceau.'),
       ('Stalak a-t-il un lien avec Triller ?', 'Non. Stalak est un outil indépendant fait par 99Sayso, rappeur du collectif Alaska. Il n’est affilié ni à Triller ni à Triller Group.')],
  founder='Stalak est fait par 99Sayso, rappeur indépendant du collectif Alaska. Il l’a codé pour monter ses propres prises sur le rythme.',
  s_src='Sources', src_note='Vérifiées le 1er novembre 2026, puis le 2, le 15 et le 20 décembre 2026 (en anglais).',
  tm='Triller, MshUp et CUTZ sont des marques de leurs propriétaires. Stalak est un produit indépendant, sans lien avec eux, ni approuvé ou sponsorisé par eux.',
  lang_link=('English version', 'en'),
  footer=[('/fr/tarifs', 'Tarifs'), ('/fr/conditions', 'Conditions'), ('/fr/remboursement', 'Remboursement'), ('/fr/confidentialite', 'Confidentialité'), ('/fr/mentions-legales', 'Mentions légales'), ('/fr/confidentialite#cookies', 'Gérer les cookies')],
 ),
}

CSS = """:root{--sky:#1f6fd6;--ink:#0a0d14;--frost:#eef7ff}
body{margin:0;background:var(--sky);color:var(--ink);font:400 16px/1.6 Rubik,system-ui,sans-serif;padding:24px 16px 60px}
main{max-width:860px;margin:0 auto;background:#fff;border:3px solid var(--ink);border-radius:24px;box-shadow:0 6px 0 var(--ink);padding:28px 24px}
h1{font:400 clamp(28px,6vw,38px)/1.1 'Lilita One',system-ui,sans-serif;margin:0 0 14px} h2{font-size:21px;line-height:1.25;margin:30px 0 8px}
a{color:#1a64c8} .back{display:inline-block;margin-bottom:16px;color:#fff;font-weight:600}
.lead{font-size:17px} .answer{border:3px solid var(--ink);border-radius:18px;background:#fff8e1;padding:12px 16px;margin:6px 0 14px}
.answer h2{margin:0 0 4px;font-size:17px}.answer p{margin:0;font-size:17px} .updated{font-size:13px;opacity:.75;margin:0 0 14px}
.cta-top{margin:0 0 6px} .trust{font-size:14px;font-weight:600;margin:0 0 14px;opacity:.85}
@media (max-width:480px){.answer{padding:10px 14px}.answer p{font-size:16px;line-height:1.45}}   /* 20/12: the button above the fold on an iPhone */
.tbl{overflow-x:auto;-webkit-overflow-scrolling:touch;margin:12px 0;border:2px solid var(--ink);border-radius:14px}
table{border-collapse:collapse;width:100%;min-width:520px;font-size:14.5px}
th,td{padding:9px 10px;border-bottom:1px solid #d5dbe6;text-align:left;vertical-align:top}
thead th{background:var(--frost);font-weight:700} tbody th{font-weight:600;width:30%} td.us{background:#f2f8ff}
tr:last-child th,tr:last-child td{border-bottom:0}
.note{font-size:13.5px;opacity:.8}
ol li,ul li{margin:4px 0}
details{border:2px solid var(--ink);border-radius:14px;padding:10px 14px;margin:10px 0;background:var(--frost)} summary{font-weight:700;cursor:pointer}
.cta{display:inline-block;margin-top:10px;background:var(--ink);color:#fff!important;text-decoration:none;font-weight:700;border-radius:14px;padding:12px 18px}
.founder{background:var(--frost);border-radius:14px;padding:12px 14px;margin-top:22px;font-size:15px}
video{width:100%;max-width:340px;display:block;margin:12px auto;border:3px solid var(--ink);border-radius:18px;background:#000}
.demo{margin:14px 0}.demo video{max-width:210px;height:auto}.demo figcaption{text-align:center;font-size:14px}
.src{font-size:13.5px} .src li{margin:3px 0} .tm{font-size:12.5px;opacity:.7;margin-top:18px}
footer{max-width:860px;margin:18px auto 0;color:#fff;font-size:13px;text-align:center}footer a{color:#fff}"""
CSS += HE.CSS   # 20/12

def page(L):
    P = T[L]; url = '{{URL}}' + P['path']; abs_url = 'https://stalak.app' + P['path']
    og = 'https://stalak.app/' + ('og-en.png' if L == 'en' else 'og.png')   # 13/11: the share picture in the page's language
    src = SOURCES[L]
    ld = {'@context': 'https://schema.org', '@graph': [
        {'@type': 'Article', 'headline': P['h1_ld'], 'description': P['desc'], 'inLanguage': P['lang'], 'datePublished': DATE, 'dateModified': MODIFIED,
         'mainEntityOfPage': abs_url, 'image': og,
         'author': {'@type': 'Organization', 'name': 'Stalak', 'url': 'https://stalak.app' + P['home']}, 'publisher': {'@id': 'https://stalak.app/#organization'},
         'about': [{'@type': 'SoftwareApplication', 'name': 'Triller'}, {'@type': 'WebApplication', 'name': 'Stalak', 'url': 'https://stalak.app' + P['home']}],
         'abstract': P['answer'], 'citation': [u for u, _, _ in src]},
        {'@type': 'WebApplication', '@id': 'https://stalak.app/#app', 'name': 'Stalak', 'url': 'https://stalak.app' + P['home'],
         'applicationCategory': 'MultimediaApplication', 'operatingSystem': 'Web browser (iPhone, Android, Windows, macOS)', 'inLanguage': ['en', 'fr'],
         'description': P['answer'], 'creator': {'@type': 'Person', 'name': '99Sayso'},
         'offers': [{'@type': 'Offer', 'name': 'Free', 'price': '0', 'priceCurrency': 'USD'},
                    {'@type': 'Offer', 'name': 'Stalak Pro', 'price': '7.99', 'priceCurrency': 'USD', 'url': 'https://stalak.app' + P['pricing']},
                    {'@type': 'Offer', 'name': 'Creator Plus', 'price': '14.99', 'priceCurrency': 'USD', 'url': 'https://stalak.app' + P['pricing']}]},
        {'@type': 'BreadcrumbList', 'itemListElement': [{'@type': 'ListItem', 'position': 1, 'name': 'Stalak', 'item': 'https://stalak.app' + P['home']},
                                                        {'@type': 'ListItem', 'position': 2, 'name': P['crumb'], 'item': abs_url}]},
        {'@type': 'FAQPage', 'mainEntity': [{'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': a}} for q, a in P['faq']]}]}
    o = 'fr' if L == 'en' else 'en'
    alt = (f'<link rel="alternate" hreflang="{L}" href="{url}"><link rel="alternate" hreflang="{o}" href="{{{{URL}}}}{P["other"]}">'
           f'<link rel="alternate" hreflang="x-default" href="{{{{URL}}}}{T["en"]["path"]}">')
    li = lambda xs: ''.join(f'<li>{x}</li>' for x in xs)
    rows = ''.join(f'<tr><th scope="row">{a}</th><td>{b}</td><td class="us">{c}</td></tr>' for a, b, c in P['rows'])
    apps = ''.join(f'<tr><th scope="row">{r[0]}</th><td class="us">{r[1]}</td>' + ''.join(f'<td>{x}</td>' for x in r[2:]) + '</tr>' for r in P['apps_rows'])
    return f'''<!doctype html>
<html lang="{P["lang"]}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{H.escape(P["title"])}</title>
<meta name="description" content="{H.escape(P["desc"])}">
<meta property="og:type" content="article"><meta property="og:site_name" content="Stalak"><meta property="og:locale" content="{P["locale"]}">
<meta property="og:title" content="{H.escape(P["title"])}"><meta property="og:description" content="{H.escape(P["desc"])}">
<meta property="og:url" content="{abs_url}"><meta property="og:image" content="{og}"><meta name="twitter:card" content="summary_large_image">
<link rel="canonical" href="{url}">
{alt}
<link rel="icon" href="/icons/icon-192.png"><link rel="stylesheet" href="/fonts/fonts.css">
<style>
{CSS}
</style>
<link rel="stylesheet" href="/site.css">
<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script>
</head><body>
<a class="back" href="{P["home"]}">{P["back"]}</a>
<main>
{HE.top(P["kicker"], P["h1"], P["hook"], P["home"] + "?ref=seo-triller", P["cta1"], P["line"])}<!--DEMO--><figure class="demo"><video src="/demo/edit.mp4" poster="/demo/edit.jpg" width="432" height="768" controls muted loop playsinline preload="none" aria-label="{"A video Stalak edited from three takes by 99Sayso" if L == "en" else "Une vidéo montée par Stalak à partir de trois prises de 99Sayso"}"></video><figcaption>{"A real Stalak edit: three takes by 99Sayso, one cut per bar. Play it with the sound on." if L == "en" else "Un vrai montage Stalak : trois prises de 99Sayso, une coupe par mesure. Lance-le avec le son."}</figcaption></figure><!--/DEMO-->
<section class="answer" aria-labelledby="answer-h"><h2 id="answer-h">{P["answer_h"]}</h2><p>{P["answer"]}</p></section>
<p class="updated">{P["updated"]}</p>
<p class="lead">{P["lead"]}</p>
<h2>{P["s_what"]}</h2>
{"".join(f"<p>{x}</p>" for x in P["what"])}
<h2>{P["s_replace"]}</h2>
<ul>{li(P["replace"])}</ul>
<p>{P["replace_note"]}</p>
{HE.steps(P["s_look"], P["look"])}<h2 id="new-triller-app">{P["s_new"]}</h2>
{"".join(f"<p>{x}</p>" for x in P["new"])}
<h2 id="apps-like-triller">{P["s_apps"]}</h2>
<p class="note">{P["apps_note"]}</p>
<div class="tbl"><table>
<thead><tr><td></td>{"".join(f'<th scope="col">{c}</th>' for c in P["apps_cols"][1:])}</tr></thead>
<tbody>{apps}</tbody></table></div>
<p>{P["more_vs"]}</p>
<h2>{P["s_table"]}</h2>
<p class="note">{P["table_note"]}</p>
<div class="tbl"><table>
<thead><tr><td></td><th scope="col">{P["cols"][1]}</th><th scope="col">{P["cols"][2]}</th></tr></thead>
<tbody>{rows}</tbody></table></div>
<h2>{P["s_adds"]}</h2>
<ul>{li(P["adds"])}</ul>
<h2>{P["s_not"]}</h2>
<ul>{li(P["nots"])}</ul>
<h2>{P["s_who"]}</h2>
<ul>{li(P["who"])}</ul>
<h2>{P["s_how"]}</h2>
<ol>{li(P["how"])}</ol>
<p><a class="cta" href="{P["home"]}?ref=seo-triller">{P["cta2"]}</a></p>
{A.plans_html(L)}<h2>{P["s_faq"]}</h2>
{"".join(f"<details><summary>{H.escape(q)}</summary><p>{H.escape(a)}</p></details>" for q, a in P["faq"])}
<p class="founder">{P["founder"]}</p>
<h2>{P["s_src"]}</h2>
<p class="note">{P["src_note"]}</p>
<ul class="src">{"".join(f'<li><a href="{H.escape(u)}" rel="noopener">{H.escape(t)}</a>: {H.escape(n)}.</li>' for u, t, n in src)}</ul>
<p class="tm">{P["tm"]}</p>
{HE.keep(P["keep_h"], P["keep"])}{HE.end(P["end"][0], P["end"][1], P["home"] + "?ref=seo-triller", P["cta1"])}<p><a href="{P["other"]}" hreflang="{P["lang_link"][1]}" lang="{P["lang_link"][1]}">{P["lang_link"][0]}</a></p>
</main>
<footer>{" · ".join(f'<a href="{u}">{n}</a>' for u, n in P["footer"])}</footer>
</body></html>
'''

import skin_gpt as SK   # 20/12, partie 3: look of ChatGPT's mock-ups
# 27/12: a link to this page that has its own label (?ref=anciens of the short address stalak.app/triller, a partner's code) hands it to
# the buttons, in place of the page's own seo-triller: the dashboard and the partners' page then count that link, up to the export.
CARRY = """<script>(function(){var m=/[?&]ref=([a-z0-9_-]{1,24})(?:&|$)/i.exec(location.search);if(!m)return;
document.querySelectorAll('a[href*="ref=seo-triller"]').forEach(function(a){a.setAttribute('href',a.getAttribute('href').replace('ref=seo-triller','ref='+m[1].toLowerCase()))})})();</script>"""
def skinned(*args):
    out = SK.apply(*args)
    assert out.count('</body>') == 1
    return out.replace('</body>', CARRY + '</body>')
(REPO / 'site_src' / 'triller-alternative.html').write_text(skinned(page('en'), 'en', 'rap videos', 'Play the edit'), encoding='utf-8')
(REPO / 'site_src' / 'fr' / 'alternative-triller.html').write_text(skinned(page('fr'), 'fr', 'vidéos de rap', 'Voir le montage'), encoding='utf-8')
print('ok')
