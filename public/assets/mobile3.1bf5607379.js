/* App & montage, refonte mobile, lot 3 (24/11): the editor in 4 steps and the camera (demo n° 7 and 11 of
   docs/audit/maquettes/mobile-2026-11-23/, validated by the owner on 23/11). Phones only (under 900 px), stalak.app only.
   Loaded by the app after itself, never on a computer: /assets/mobile3.<hash>.js. It carries its own style and its own
   words (FR / EN) and talks to the app through window.StalakM.ed (src/app.js).
   No setting of the editor disappears: the same controls (same ids, same listeners) are dressed and put in other places:
   - a top bar (back, 4 steps, the help ice cube), « Étape n sur 4 » and the step's question, one blue button at the bottom;
   - Son: TikTok / Clip, the song card (wave, handles, listen), « Changer de son »; start, end, length and the beat in a fold;
   - Prises: the takes as pictures (stars, sync, its buttons), « + », « Filmer une prise »;
   - the camera: its own full screen (song's progress, take number, timer, flash, big red button, « Terminer »);
   - Paroles: three big choices; the language, the .txt, the timing as before under them; the text's style goes to Montage;
   - Montage: the preview, the shots, 6 tools (Coupes, Effets, Filtres, Paroles, Remixer, Format) opening sheets.
   The yellow bubble of the mascot: the first time only. Under test (navigator.webdriver) it stays off unless the test asks
   (window.__stalakM3on), so the older tests keep the layout they know. */
(function(){
'use strict';
var M = window.StalakM, E = M && M.ed, D = document, W = window;
if (!M || !E || W.__stalakM3) return;
if (navigator.webdriver && !W.__stalakM3on) return;
W.__stalakM3 = 1;
var $ = function(s, r){ return (r || D).querySelector(s); }, $$ = function(s, r){ return Array.prototype.slice.call((r || D).querySelectorAll(s)); };
var root = D.documentElement;
function el(tag, cls, html){ var e = D.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
var store = { get: function(k){ try { return localStorage.getItem(k); } catch(e){ return null; } }, set: function(k, v){ try { localStorage.setItem(k, v); } catch(e){} } };

/* ---- words (the demo's own, word for word in French) ------------------------------------------------------------------ */
var TX = {
fr: { kick: 'Étape {n} sur 4', h1: 'Choisis ton passage', h1g: 'Choisis ton meilleur passage', bn0s: 'Essaie d’autres angles ou d’autres endroits\u00a0!', tk: 'Prise {n}', lis: 'Écouter ce passage', lisStop: 'Arrêter',
  sonT2: 'Ajoute ton son', sonUp: 'Importer mon son', sonVid: 'Prendre le son d’une vidéo', sonVidP: 'Choisis une vidéo de ta galerie, on garde le son', sonLost: 'Tu ne trouves pas ton son ?', sonLostP: 'On te montre où chercher', sonLostH: 'Ton son doit d’abord aller dans Fichiers.', tabVo: 'Dictaphone', h2: 'Ajoute tes prises', s2: 'Au moins 2 prises : Stalak coupe entre elles sur le rythme.', h3: 'Des paroles à l’écran ?',
  kick3: 'Étape {n} sur 3', tipT: 'Appuie, rappe ton passage, appuie encore.', nudge: 'Ça rend bien. Exporte-la !', gdX: 'Fermer le guide', tipR: 'J’ai choisi ton refrain. Écoute-le\u00a0!', tipP: 'J’ai choisi un passage pour toi. Écoute-le\u00a0!', tip2: 'Filme le même passage sous plusieurs angles.',
  lyA: 'Automatiques', lyAs: 'Stalak écoute ton son et écrit tout.', lyP: 'Je colle mon texte', lyPs: 'Puis tu tapes le rythme avec ton pouce.',
  lyN: 'Sans paroles', lyNs: 'Tu pourras en ajouter plus tard.', rec: 'Filmer une prise', add: 'Importer des vidéos', more: 'Plus de réglages',
  sonT: 'Où est ton son ?', sonP: 'Choisis où il se trouve, on t’aide à le retrouver.', sonFi: 'Dans Fichiers', sonFiP: 'MP3, WAV, M4A… sur ton iPhone ou iCloud',
  sonWa: 'Reçu par AirDrop ou WhatsApp', sonWaP: 'On te montre où le retrouver', sonVi: 'Le son d’une vidéo', sonViP: 'Une vidéo de ta galerie : on garde le son',
  sonVo: 'Une note vocale', sonVoP: 'Enregistrée dans Dictaphone', sonOr: 'ou', sonDemoT: 'Pas ton son sous la main ?', sonDemoP: 'Essaie tout de suite avec notre son d’exemple.',
  sonDemo: 'Essayer avec le son d’exemple', sonBack: 'Où est ton son ?', sonOpen: 'Ouvrir Fichiers', sonWaT: 'AirDrop ou WhatsApp', sonWaH: 'Ton son doit d’abord aller dans Fichiers.',
  sonWa1: 'Dans la conversation, appuie longtemps sur ton son.', sonWa2: 'Touche « Partager » puis « Enregistrer dans Fichiers ».', sonWa3: 'Reviens ici et touche « Ouvrir Fichiers » : ton son est dans « Récents ».',
  sonAd1: 'Accepte le son reçu par AirDrop : il va dans « Téléchargements », dans Fichiers.', sonAd2: 'Reviens ici et touche « Ouvrir Fichiers ».',
  sonVoT: 'Une note vocale', sonVoH: 'Ta note doit d’abord aller dans Fichiers.', sonVo1: 'Dans Dictaphone, touche ta note, puis « … ».', sonVo2: 'Touche « Enregistrer dans Fichiers ».', sonVo3: 'Reviens ici et touche « Ouvrir Fichiers ».',
  sonViT: 'On garde le son', sonViH: 'De ta vidéo, seul le son est utilisé.', sonViW: 'On récupère le son…', tabWa: 'WhatsApp', tabAd: 'AirDrop', igT: 'Stalak construit ton igloo', igD: 'Igloo terminé ! Ta vidéo est prête',
  cuts: 'Coupes', fx: 'Effets', filt: 'Filtres', ly: 'Paroles', mix: 'Remixer', fmt: 'Format', exp: 'Exporter ma vidéo', wmi: 'avec filigrane',
  lqH: 'Colle les paroles de ton passage, puis tape au début de chaque phrase pour les caler sur ta voix.', lqTapGo: 'Caler en tapant', lqP: 'Seulement ce que tu rappes dans ton passage ({p}).', lqPh: 'Une phrase par ligne…', lqOk: 'Terminé', lqAu: 'Écris-les pour moi',
  lqBusy: 'Je cale tes paroles sur ta voix…', lqBusyA: 'J’écoute ton son…', lqOn: 'Tes paroles sont sur la vidéo', lqSee: 'Voir', lqCh: 'Changer', lqRm: 'Retirer', lqRetap: 'Caler en tapant', lqEmpty: 'Colle d’abord tes paroles.',
  lqFail: 'Ça n’a pas marché. Réessaie.', lqSt: 'Le style', lqTp: 'Ou cale-les toi-même en tapant', lqTapH: 'Le son se lance. Touche TAP pile quand chaque phrase commence.', lqTap: 'TAP', lqTapNx: 'Ensuite : {x}', lqTapEnd: 'C’est tout !',
  lqStop: 'Arrêter', lqTapNo: 'Aucune phrase calée. Réessaie.', lqList: 'Touche une phrase pour la corriger.', lqEarly: 'Plus tôt', lqLate: 'Plus tard', lqDel: 'Supprimer', lqChk: 'À vérifier : écoute-la', lqOut: 'Hors de ton passage', lqNoT: 'Pas encore calée',
  lqPlay: 'Écouter cette phrase', lqLine: 'Phrase {n}', fxNo: 'Les effets se posent dans un clip 16:9 (mode Clip).', back: 'Retour', help: 'Aide', close: 'Fermer',
  // (7/12, Sprint conversion, screens 4 and 5) the banner of the takes (green only once they are synced), the two ways to add one
  bn0: 'Rappe le même passage dans 2 vidéos différentes.', bn1: 'Bien\u00a0! Encore une prise et je fais ma magie.', bnS: 'Je cale tes prises sur le rythme…', bnOk: 'T’es prêt\u00a0! On fait ton snippet.', bn3: 'Parfait\u00a0! Plus d’angles, de meilleures coupes.', rdy: 'Ton snippet est prêt\u00a0!', drag: 'Fais glisser le cadre bleu pour choisir ton passage préféré.', film: 'Filmer', gal: 'Ma galerie', opt: 'Facultatif', rm: 'Retirer la prise {n}', addA: 'Ajouter une prise',
  // (23/12, audit n° 1 and 2) a video that does not fit, the passage moved to the videos, the sound kept back by the phone
  odSound: 'Je n’entends pas ton son dans la prise {n}.', odNone: 'La prise {n} n’a pas de son : je ne peux pas la caler.', odPic: 'Je n’arrive pas à lire l’image de la prise {n}.', odFar: 'La prise {n} montre un autre moment de ta chanson.', odGo: 'Choisir une autre vidéo',
  mvS: 'J’ai pris le moment que tes vidéos montrent.', rdyB: 'Il manque une image', rdyBs: 'Ajoute une prise qui montre tout ton passage.', hear: 'Écouter',
  g0: '3 prises conseillées', g1: '1 prise · encore 1 pour continuer', g2: '2 prises · tu peux continuer', gN: '{n} prises ✓',
  b1: 'Belle prise ! Encore 1 et je coupe entre elles.', b1s: 'Pour la prochaine : un autre endroit ou un plan plus serré.',
  b2: 'Tu peux continuer ! Une 3e prise, c’est encore mieux.', b2s: 'Plus elles sont différentes, plus les coupes sont belles.',
  b3: '{n} prises ! Je coupe entre elles sur le rythme.', b3s: 'Tu peux en filmer d’autres si tu veux.', recN: 'Filmer la prise {n}',
  done: 'Terminer', steps: 'Étapes', take: 'Prise {n}', timer: 'Minuteur', timerOff: 'Sans', takes: 'Tes prises', play: 'Lecture',
  fs: 'Plein écran', fsx: 'Quitter le plein écran', plan: 'Plan {n}', pause: 'Pause', seek: 'Position dans la vidéo',
  tkH: 'Plan {n} · {a} – {b} s', tkP: 'Choisis la prise de ce passage : l’aperçu change tout de suite.', tkUsedW: 'utilisée', tkOff: 'Pas à ce moment', tkMore: 'Plus de réglages' },
en: { kick: 'Step {n} of 4', h1: 'Pick your part', h1g: 'Pick your best part', bn0s: 'Try different angles or locations!', tk: 'Take {n}', lis: 'Listen to this part', lisStop: 'Stop',
  sonT2: 'Add your song', sonUp: 'Upload my song', sonVid: 'Use audio from a video', sonVidP: 'Pick a video from your gallery, we’ll keep the sound', sonLost: 'Can’t find your song?', sonLostP: 'We’ll show you where to look', sonLostH: 'Your song first has to go to Files.', tabVo: 'Voice Memos', h2: 'Add your takes', s2: 'At least 2 takes: Stalak cuts between them on the beat.', h3: 'Lyrics on screen?',
  kick3: 'Step {n} of 3', tipT: 'Tap, rap your part, tap again.', nudge: 'Looks fire. Export it!', gdX: 'Close the guide', tipR: 'I picked your chorus. Give it a listen!', tipP: 'I picked a part for you. Give it a listen!', tip2: 'Film the same part from several angles.',
  lyA: 'Automatic', lyAs: 'Stalak listens to your song and writes it all.', lyP: 'I paste my lyrics', lyPs: 'Then you tap the rhythm with your thumb.',
  lyN: 'No lyrics', lyNs: 'You can add some later.', rec: 'Film a take', add: 'Import videos', more: 'More settings',
  sonT: 'Where is your song?', sonP: 'Pick where it is, we’ll help you find it.', sonFi: 'In Files', sonFiP: 'MP3, WAV, M4A… on your iPhone or iCloud',
  sonWa: 'Received by AirDrop or WhatsApp', sonWaP: 'We show you where to find it', sonVi: 'The sound of a video', sonViP: 'A video from your gallery: we keep the sound',
  sonVo: 'A voice memo', sonVoP: 'Recorded in Voice Memos', sonOr: 'or', sonDemoT: 'Song not at hand?', sonDemoP: 'Try right now with our example song.',
  sonDemo: 'Try with the example song', sonBack: 'Where is your song?', sonOpen: 'Open Files', sonWaT: 'AirDrop or WhatsApp', sonWaH: 'Your song first has to go to Files.',
  sonWa1: 'In the chat, press and hold your song.', sonWa2: 'Tap “Share”, then “Save to Files”.', sonWa3: 'Come back here and tap “Open Files”: your song is in “Recents”.',
  sonAd1: 'Accept the song sent by AirDrop: it goes to “Downloads”, in Files.', sonAd2: 'Come back here and tap “Open Files”.',
  sonVoT: 'A voice memo', sonVoH: 'Your memo first has to go to Files.', sonVo1: 'In Voice Memos, tap your memo, then “…”.', sonVo2: 'Tap “Save to Files”.', sonVo3: 'Come back here and tap “Open Files”.',
  sonViT: 'We keep the sound', sonViH: 'From your video, only the sound is used.', sonViW: 'Getting the sound…', tabWa: 'WhatsApp', tabAd: 'AirDrop', igT: 'Stalak is building your igloo', igD: 'Igloo finished! Your video is ready',
  cuts: 'Cuts', fx: 'Effects', filt: 'Filters', ly: 'Lyrics', mix: 'Remix', fmt: 'Format', exp: 'Export my video', wmi: 'with watermark',
  lqH: 'Paste the lyrics of your part, then tap at the start of each line to put them on your voice.', lqTapGo: 'Place them by tapping', lqP: 'Only what you rap in your part ({p}).', lqPh: 'One line of the song per line…', lqOk: 'Done', lqAu: 'Write them for me',
  lqBusy: 'Placing your lyrics on your voice…', lqBusyA: 'Listening to your song…', lqOn: 'Your lyrics are on the video', lqSee: 'Watch', lqCh: 'Change', lqRm: 'Remove', lqRetap: 'Place by tapping', lqEmpty: 'Paste your lyrics first.',
  lqFail: 'That didn’t work. Try again.', lqSt: 'The style', lqTp: 'Or place them yourself by tapping', lqTapH: 'The song starts. Hit TAP right when each line begins.', lqTap: 'TAP', lqTapNx: 'Then: {x}', lqTapEnd: 'That’s all!',
  lqStop: 'Stop', lqTapNo: 'No line was placed. Try again.', lqList: 'Touch a line to fix it.', lqEarly: 'Earlier', lqLate: 'Later', lqDel: 'Delete', lqChk: 'Check this one: listen to it', lqOut: 'Outside your part', lqNoT: 'Not placed yet',
  lqPlay: 'Listen to this line', lqLine: 'Line {n}', fxNo: 'Effects are added in a 16:9 clip (Music video mode).', back: 'Back', help: 'Help', close: 'Close',
  bn0: 'Rap the same part in 2 different videos.', bn1: 'Nice! One more take and I’ll do my magic.', bnS: 'Syncing your takes to the beat…', bnOk: 'You’re ready! Let’s make your snippet.', bn3: 'Perfect! More angles, better cuts.', rdy: 'Your snippet is ready!', drag: 'Drag the blue box to select your favorite part.', film: 'Film now', gal: 'My gallery', opt: 'Optional', rm: 'Remove take {n}', addA: 'Add a take',
  odSound: 'I can’t hear your song in take {n}.', odNone: 'Take {n} has no sound, so I can’t sync it.', odPic: 'I can’t read the picture of take {n}.', odFar: 'Take {n} shows another part of your song.', odGo: 'Pick another video',
  mvS: 'I picked the part your videos show.', rdyB: 'A picture is missing', rdyBs: 'Add a take that shows your whole part.', hear: 'Tap to hear it',
  g0: '3 takes recommended', g1: '1 take · 1 more to continue', g2: '2 takes · you can continue', gN: '{n} takes ✓',
  b1: 'Nice take! 1 more and I cut between them.', b1s: 'For the next one: another spot or a closer angle.',
  b2: 'You can continue! A 3rd take is even better.', b2s: 'The more different they are, the better the cuts.',
  b3: '{n} takes! I cut between them on the beat.', b3s: 'You can film more if you like.', recN: 'Film take {n}',
  done: 'Done', steps: 'Steps', take: 'Take {n}', timer: 'Timer', timerOff: 'Off', takes: 'Your takes', play: 'Play',
  fs: 'Full screen', fsx: 'Exit full screen', plan: 'Shot {n}', pause: 'Pause', seek: 'Position in the video',
  tkH: 'Shot {n} · {a} – {b} s', tkP: 'Pick the take for this part: the preview changes right away.', tkUsedW: 'in use', tkOff: 'Not at this moment', tkMore: 'More settings' }
};
/* (23/12, audit mobile, owner's « 7 ») the words of an Android phone, where they are not the iPhone's: no iCloud, no AirDrop, no Voice
   Memos. A song received on WhatsApp is on the phone once touched; Quick Share puts it in « Downloads »; the recorder in « Recordings »
   (Samsung: My Files > Recordings > Voice Recorder; Pixel: the Recorder app keeps them there too, or shares them). */
var DROID = /Android/i.test(navigator.userAgent || '');
var TXA = {
fr: { sonFiP: 'MP3, WAV, M4A… sur ton téléphone ou Google Drive', sonLostH: 'Il est souvent déjà dans les fichiers de ton téléphone.', sonOpen: 'Ouvrir mes fichiers', tabAd: 'Quick Share', tabVo: 'Enregistreur vocal',
  sonWa1: 'Dans la conversation, touche ton son une fois pour le télécharger.', sonWa2: 'Reviens ici et touche « Ouvrir mes fichiers ».', sonWa3: 'Ton son est dans « Récents » ou « Audio ». Tu peux aussi chercher son nom.',
  sonAd1: 'Accepte le son reçu : il va dans « Téléchargements ».', sonAd2: 'Reviens ici, touche « Ouvrir mes fichiers », puis « Téléchargements ».',
  sonVo1: 'Touche « Ouvrir mes fichiers », puis le dossier « Recordings » (« Enregistrements »).', sonVo2: 'Il n’y est pas ? Dans ton enregistreur, touche ton audio, puis « Partager ».', sonVo3: 'Enregistre-le dans tes fichiers ou dans Drive, puis reviens ici.' },
en: { sonFiP: 'MP3, WAV, M4A… on your phone or Google Drive', sonLostH: 'It’s often already in your phone’s files.', sonOpen: 'Open my files', tabAd: 'Quick Share', tabVo: 'Voice recorder',
  sonWa1: 'In the chat, tap your song once to download it.', sonWa2: 'Come back here and tap “Open my files”.', sonWa3: 'Your song is in “Recent” or “Audio”. You can also search its name.',
  sonAd1: 'Accept the song you’re sent: it goes to “Downloads”.', sonAd2: 'Come back here, tap “Open my files”, then “Downloads”.',
  sonVo1: 'Tap “Open my files”, then the “Recordings” folder.', sonVo2: 'Not there? In your recorder app, tap your audio, then “Share”.', sonVo3: 'Save it to your files or to Drive, then come back here.' }
};
/* (23/12, audit mobile, owner's « 6 ») a song but no video yet: film now, pick videos, or keep the song for later. An iPhone's
   browser forgets a site not opened for 7 days: said there. */
var TXL = {
fr: { filmN: 'Filmer maintenant', filmS: 'Ton son se lance, tu rappes dessus', galN: 'Choisir mes vidéos', galS: 'Déjà filmées ? Stalak les cale sur ton son', later: 'Garder mon son pour plus tard',
  kH: 'Ton son est gardé\u00a0!', kP: '« {name} » et ton passage restent sur ce téléphone.', kP2: 'Quand tu es prêt à filmer, reviens sur stalak.app et touche « Créer mon snippet ».', kPi: 'Reviens dans les 7 jours : après, l’iPhone peut l’effacer.',
  kGo: 'Retour à l’accueil', kNo: 'Finalement, je filme', kKo: 'Ton téléphone n’a pas pu le garder', kKoP: 'Il manque de place, ou tu es en navigation privée. Ton son est encore là : tu peux filmer maintenant.',
  kpT: 'Continuer avec « {name} »', kpS: 'Ton passage est déjà choisi', kpW: 'On remet ton son…', kpKo: 'Ton son n’est plus sur ce téléphone. Ajoute-le à nouveau.' },
en: { filmN: 'Film now', filmS: 'Your song plays, you rap over it', galN: 'Pick my videos', galS: 'Already filmed? Stalak syncs them', later: 'Keep my song for later',
  kH: 'Your song is saved!', kP: '“{name}” and your part stay on this phone.', kP2: 'When you’re ready to film, come back to stalak.app and tap “Make my snippet”.', kPi: 'Come back within 7 days: after that, iPhone may delete it.',
  kGo: 'Back to home', kNo: 'Film it now instead', kKo: 'Your phone couldn’t keep it', kKoP: 'It’s low on space, or you’re in private browsing. Your song is still here: you can film now.',
  kpT: 'Continue with “{name}”', kpS: 'Your part is already picked', kpW: 'Getting your song back…', kpKo: 'Your song is no longer on this phone. Add it again.' }
};
function nb(x){ return M.lang() === 'fr' ? x.replace(/« /g, '«\u00a0').replace(/ ([»:?!])/g, '\u00a0$1') : x; }   // no « » » alone at the start of a line
function esc(x){ return String(x == null ? '' : x).replace(/[&<>"']/g, function(c){ return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function t(k, v){ var l = M.lang() === 'fr' ? 'fr' : 'en', s = (DROID && TXA[l][k]) || TXL[l][k] || TX[l][k] || TX.en[k] || k; if (v) for (var x in v) s = s.split('{' + x + '}').join(v[x]); return s; }

/* ---- style: phones only, and only while this editor is on (html.m3) ---------------------------------------------------- */
var INK = '#0a0d14', BLUE = '#1f6fd6';
var CSS = '@media (max-width:899px),(hover:none) and (pointer:coarse) and (max-height:500px){'
+ '.m3-bar,.m3-head,.m3-fade,.m3-tools,.m3-ly,.m3-tip,.m3-play,.m3-fsb,.m3-fs,.m3-tk,.m3-cam,.m3-sheet,.m3-scrim,.m3-more > summary{display:none}'
+ 'html.m3,html.m3 body{background:#d6ecff !important}html.m3 body{background-image:none !important}'
+ 'html.m3 .wrap > header,html.m3 .help-cube,html.m3 .nav [data-back],html.m3 #demoBtn,html.m3 .proof,html.m3 body > .ft,html.m3 body > .bands{display:none !important}'
+ 'html.m3 .wrap{padding-top:calc(70px + env(safe-area-inset-top,0px));padding-bottom:128px}'
/* the top bar */
+ 'html.m3 .m3-bar{display:flex;position:fixed;z-index:60;top:0;left:0;right:0;align-items:center;gap:10px;padding:max(10px,env(safe-area-inset-top,0px)) 16px 12px;background:linear-gradient(#d6ecff 72%,rgba(214,236,255,0))}'
+ '.m3-rd{flex:none;width:44px;height:44px;margin:0;padding:0;border-radius:50%;border:3px solid ' + INK + ';background:#fff;box-shadow:0 3px 0 ' + INK + ';display:grid;place-items:center;color:' + INK + ';cursor:pointer}'
+ '.m3-rd:active{transform:translateY(2px);box-shadow:0 1px 0 ' + INK + '}.m3-rd svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:3;stroke-linecap:round;stroke-linejoin:round}'
+ '.m3-segs{flex:1;display:flex;gap:6px;margin:0;padding:0;list-style:none}.m3-segs li{flex:1;height:10px;border-radius:10px;border:2.5px solid ' + INK + ';background:#fff;transition:background-color .2s ease}.m3-segs li.on{background:' + BLUE + '}'
+ '.m3-cube{border-radius:13px;background:#eaf5ff;position:relative}.m3-cube::before,.m3-cube::after{content:"";position:absolute;top:15px;width:7px;height:10px;border-radius:4px;background:' + INK + '}.m3-cube::before{left:12px}.m3-cube::after{right:12px}'
/* the step's question, and the bottom button */
+ 'html.m3 .m3-head{display:block;margin:2px 2px 16px}.m3-k{margin:0;font:800 12.5px/1 var(--body);letter-spacing:.07em;text-transform:uppercase;color:' + BLUE + '}'
+ '.m3-h{margin:7px 0 0;font:400 28px/1.08 var(--display);color:' + INK + ';text-shadow:none;-webkit-text-stroke:0;text-wrap:balance}.m3-s{margin:7px 0 0;font:500 15px/1.4 var(--body);color:#3d4a63}.m3-s:empty{display:none}'
+ 'html.m3 .m3-fade{display:block;position:fixed;z-index:54;left:0;right:0;bottom:0;height:118px;background:linear-gradient(rgba(214,236,255,0),#d6ecff 42%);pointer-events:none}'
+ '.m3-nav{display:none !important}html.m3.m3s1 .m3-nav[data-m3="1"],html.m3.m3s2 .m3-nav[data-m3="2"],html.m3.m3s3 .m3-nav[data-m3="3"]{display:block !important}'
+ 'html.m3cam .m3-nav,html.m3cam .m3-fade,html.m3cam .m3-bar{display:none !important}'
+ 'html.m3 .m3-nav{position:fixed;z-index:55;left:16px;right:16px;bottom:max(16px,env(safe-area-inset-bottom,0px));margin:0;padding:0;display:block}'
+ 'html.m3 #p4 > .nav{display:none}html.m3 .nav{background:none !important;border:0 !important;box-shadow:none !important}html.m3 .nav::before,html.m3 .nav::after{display:none !important}html.m3 .installtip{display:none !important}'
+ 'html.m3 #next1,html.m3 #next2,html.m3 #next3,html.m3 #expFab .expbar-go{display:block;width:100%;min-height:60px;margin:0;border:3.5px solid ' + INK + ';border-radius:20px;background:' + BLUE + ';color:#fff;box-shadow:0 6px 0 ' + INK + ';font:400 21px/1 var(--display);letter-spacing:.01em;text-shadow:none}'
+ 'html.m3 #next1::before,html.m3 #next1::after,html.m3 #next2::before,html.m3 #next2::after,html.m3 #next3::before,html.m3 #next3::after,html.m3 #expFab .expbar-go::before,html.m3 #expFab .expbar-go::after{display:none !important}'
+ 'html.m3 #next1:active,html.m3 #next2:active,html.m3 #next3:active,html.m3 #expFab .expbar-go:active{transform:translateY(4px);box-shadow:0 2px 0 ' + INK + '}'
+ 'html.m3 #next1:disabled,html.m3 #next2:disabled{opacity:.45;box-shadow:0 6px 0 ' + INK + ';transform:none}'
+ 'html.m3 #expFab{position:fixed;z-index:55;left:16px;right:16px;bottom:max(16px,env(safe-area-inset-bottom,0px));display:flex;flex-direction:column-reverse;gap:6px;margin:0;padding:0;background:none;border:0;box-shadow:none}'
+ 'html.m3 #expFabI[data-wm]::after{content:" · " attr(data-wm)}'
+ 'html.m3 #expFab[hidden]{display:none}html.m3 #expFab .expbar-go > span{display:none}html.m3 #expFab .expbar-go > .m3-el{display:inline}'
+ 'html.m3 #expFab .expbar-i{align-self:center;white-space:nowrap;font:600 12.5px/1.2 var(--body);color:#3d4a63;text-shadow:none}html.m3 #expFab .expbar-i br{display:none}'
// (4/12) on a narrow phone (iPhone SE) nothing is cut: the line under the export wraps, « Refrain » fits its button
+ 'html.m3 #expFab .expbar-i{max-width:100%;white-space:normal;text-align:center}@media (max-width:360px){html.m3 #segQuick.seg > button{font-size:13px;letter-spacing:-.01em}}'
/* cards without their chrome: the screen is the card */
+ 'html.m3 #p1 > .card:not(.lpoffer),html.m3 #p2 > .card,html.m3 #p3 > .card:not(#lyStyle),html.m3 #p4 > .card:not(:has(#expRow)){background:none;border:0;box-shadow:none;padding:0;margin:0 0 6px}'
+ 'html.m3 #p1 > .card:not(.lpoffer)::before,html.m3 #p1 > .card:not(.lpoffer)::after,html.m3 #p2 > .card::before,html.m3 #p2 > .card::after,html.m3 #p3 > .card:not(#lyStyle)::before,html.m3 #p3 > .card:not(#lyStyle)::after,html.m3 #p4 > .card:not(:has(#expRow))::before,html.m3 #p4 > .card:not(:has(#expRow))::after{display:none}'
+ 'html.m3 #p1 > .card:not(.lpoffer) > :is(h2,x-h2),html.m3 #p2 > .card > :is(h2,x-h2),html.m3 #p2 > .card > .hint:first-of-type,html.m3 #p3 > .card:not(#lyStyle) > :is(h2,x-h2),html.m3 #p4 > .card:not(:has(#expRow)) > :is(h2,x-h2){display:none}'
/* 1. Son */
+ 'html.m3 #p1 > .card:not(.lpoffer){display:flex;flex-direction:column}'
+ 'html.m3 #p1 .kindpick{display:none}'
+ 'html.m3 #kindSeg{display:flex;width:100%;box-sizing:border-box}html.m3 #kindSeg button{flex:1;min-height:46px}'
+ 'html.m3 #songNear{order:1}html.m3 #songBox{order:3}html.m3 .m3-more{display:none !important}html.m3 #p1 .m3-tip{order:2}html.m3 #songDrop{order:5}'
+ 'html.m3 #songBox:not([hidden]){display:block;background:#fff;border:3px solid ' + INK + ';border-radius:22px;box-shadow:0 5px 0 ' + INK + ';padding:14px 14px 12px}'
+ 'html.m3 #songBox:not([hidden]){display:flex !important;flex-direction:column}html.m3 #songMeta{order:0;margin:0 !important;font-weight:700}html.m3 #songBox .wavebox{order:1}html.m3 #songBox .listen{display:none !important}html.m3 #segQuick{order:1;display:flex;flex-wrap:nowrap;box-sizing:border-box;width:100%;gap:7px;margin:12px 0 0;background:none;border:0;border-radius:0;box-shadow:none;padding:0 0 4px;overflow:visible}html.m3 #segQuick[hidden]{display:none}'
+ 'html.m3 #segQuick button{flex:1 1 0;min-width:0;padding:0 2px;white-space:nowrap;min-height:46px;border:2.5px solid ' + INK + ';border-radius:14px;background:#fff;box-shadow:0 3px 0 ' + INK + ';font:700 15.5px/1 var(--body);color:' + INK + '}html.m3 #segQuick button[data-q="ref"]{order:-1}'
+ 'html.m3 #segQuick button[aria-pressed="true"]{background:' + BLUE + ';color:#fff}html.m3 #segQuick button:disabled{opacity:.45;box-shadow:none}'
+ 'html.m3 #songBox .wavebox{order:2;margin:14px 0 0;touch-action:none}html.m3 canvas#wave{height:84px}html.m3.m3s1 .wrap{padding-top:calc(58px + env(safe-area-inset-top,0px))}html.m3.m3s1.m3song .m3-head{margin-bottom:6px}html.m3 #songMeta{display:none !important}html.m3.m3s1 #status:not(:empty){margin-bottom:6px}html.m3 #p1 .m3-tip{margin:0 0 12px}html.m3 #songMeta span:nth-child(2){display:none}html.m3 #songBox:not([hidden]){padding-top:2px}html.m3 #songBox .wgrip{display:none}html.m3 #songBox .wph::before{display:none}html.m3 #songBox .wph{z-index:2}html.m3 #waveHint{display:none}'
+ 'html.m3 .wframe:not([hidden]){display:block;position:absolute;top:-7px;bottom:-7px;box-sizing:border-box;min-width:26px;border:4px solid ' + BLUE + ';border-radius:14px;box-shadow:0 0 0 2.5px ' + INK + ',0 5px 0 2.5px ' + INK + ';pointer-events:none;z-index:1}'
+ 'html.m3 .wframe i{position:absolute;left:50%;top:-13px;width:38px;height:20px;margin-left:-19px;border-radius:10px;background:' + BLUE + ';border:2.5px solid ' + INK + ';background-image:radial-gradient(circle,#fff 2px,transparent 2.5px);background-size:9px 20px;background-position:center;background-repeat:repeat-x}'
+ 'html.m3 .wpart:not([hidden]){display:block;order:3;margin:16px 0 2px;text-align:center;font:700 15px/1 var(--body);color:#0e3f8f}'
+ 'html.m3 #songPlay,html.m3 #segPlay{min-height:44px;margin:0;padding:0 14px;border-width:2.5px;border-radius:14px;box-shadow:0 3px 0 ' + INK + ';font:700 15px/1 var(--body)}html.m3 #songPlay::before,html.m3 #songPlay::after,html.m3 #segPlay::before,html.m3 #segPlay::after{display:none !important}'
+ 'html.m3 #songBox .listen{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:10px 0 0}html.m3 #songBox .listen .btn{min-height:44px;padding:0 14px;font-size:15px}'
+ 'html.m3.m3song #songDrop{border:0 !important;background:none !important;box-shadow:none !important;padding:14px 0 4px;min-height:0;text-align:center}'
+ 'html.m3.m3song #songDrop > span,html.m3.m3song #songDrop .drop-eq,html.m3.m3song #songDrop .drop-dash{display:none}html.m3.m3song #songDrop strong{color:' + BLUE + ';font:700 16px/1.2 var(--body);text-decoration:underline;text-underline-offset:3px}'
+ 'html.m3 .m3-more{display:block;margin:14px 0 0;background:#fff;border:3px solid ' + INK + ';border-radius:18px;box-shadow:0 4px 0 ' + INK + ';padding:0 14px}'
+ 'html.m3 .m3-more > summary{display:flex;align-items:center;justify-content:space-between;min-height:50px;cursor:pointer;font:700 15.5px/1.2 var(--body);color:' + INK + ';list-style:none}'
+ 'html.m3 .m3-more > summary::-webkit-details-marker{display:none}html.m3 .m3-more > summary::after{content:"";width:9px;height:9px;border-right:3px solid ' + INK + ';border-bottom:3px solid ' + INK + ';transform:rotate(45deg) translate(-2px,-2px);transition:transform .2s ease}'
+ 'html.m3 .m3-more[open] > summary::after{transform:rotate(225deg)}html.m3 .m3-more[open]{padding-bottom:12px}html.m3 .m3-more .row{flex-wrap:wrap;row-gap:8px}'
/* the mascot's yellow bubble */
+ 'html.m3 .m3-tip{display:flex;align-items:flex-end;gap:10px;margin:18px 0 0;padding:0 2px 0 16px}'
+ 'html.gd.m3 #p2 .m3-tip{order:0;margin:0 0 14px}html.gd.m3 .m3-grid li.empty{display:none}html.gd.m3.m3s2 .m3-s{display:none}html.m3 .m3-nudge{position:fixed;z-index:56;right:14px;padding:0 12px 0 2px;bottom:calc(98px + env(safe-area-inset-bottom,0px));margin:0;pointer-events:none}html.m3 .m3-nudge p{font-size:16.5px}html.m3 .m3-nudge p::after{left:auto;right:-10px;border-left:0;border-bottom:0;border-right:3px solid ' + INK + ';border-top:3px solid ' + INK + ';border-radius:0 5px 0 0}html.m3 .m3-nudge i{animation-name:gdFlyR,gdLive}@keyframes gdFlyR{0%{transform:translate(-60px,-130px) rotate(-40deg) scale(.5);opacity:0}30%{opacity:1}55%{transform:translate(-4px,8px) rotate(10deg) scale(1.08)}100%{transform:none}}html.m3cam .m3-nudge{display:none}'
+ '.m3-tip i{flex:none;width:58px;height:68px;background:var(--mascot) center bottom/contain no-repeat;transform-origin:50% 90%;animation:gdFly .75s cubic-bezier(.215,.61,.355,1) both,gdLive 4.6s ease-in-out .75s infinite}'
+ '@media (prefers-reduced-motion:reduce){.m3-tip i,.m3-tip p{animation:none !important}}'
+ '.m3-tip.m3-gx p,.m3-nudge p{padding-right:26px}.m3-tip:not(.m3-gx):not(.m3-nudge) .gd-x{display:none}'
+ '.m3-tip p{margin:0 0 6px;max-width:230px;padding:10px 13px;border:3px solid ' + INK + ';border-radius:24px;background:#bfe3ff;box-shadow:0 5px 0 ' + INK + ';font:400 16px/1.2 var(--display);color:' + INK + ';position:relative;margin-bottom:12px;min-width:0;animation:gdPop .35s cubic-bezier(.165,.84,.44,1) .4s both}'
+ '.m3-tip p::after{content:"";position:absolute;left:-10px;bottom:12px;width:14px;height:14px;background:#bfe3ff;border-left:3px solid ' + INK + ';border-bottom:3px solid ' + INK + ';border-radius:0 0 0 5px;transform:rotate(45deg)}'
/* 2. Prises */
+ 'html.m3 #p2 > .card{display:flex;flex-direction:column}html.m3 #takesNear{order:0}html.m3 .m3-grid{order:1}html.m3 #p2 .m3-tip{order:2}html.m3 #takeChoices{order:3}html.m3 #wSteps{order:4}html.m3 #p2 .brollbox{order:5}'
+ 'html.m3 .m3-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}html.m3 .m3-grid #takeList{display:contents}'
+ 'html.m3 .m3-grid > #wSteps{grid-column:1/-1;order:9;margin:6px 0 0}html.m3 .m3-grid > .m3-add{order:8}html.m3 .m3-grid > .nearbox{grid-column:1/-1}'
+ 'html.m3 .m3-grid li.empty{grid-column:1/-1;list-style:none;font:500 15px/1.4 var(--body);color:#3d4a63}'
+ 'html.m3 .m3-grid li.take{position:relative;list-style:none;aspect-ratio:9/16;min-height:0;margin:0;display:flex;flex-direction:column;justify-content:flex-end;gap:4px;padding:6px;border:3px solid ' + INK + ';border-radius:16px;overflow:hidden;background:linear-gradient(170deg,#1f4f9e,#0e1a33);box-shadow:0 4px 0 ' + INK + ';color:#fff}'
+ 'html.m3 .m3-grid li.take > *{position:relative;z-index:1}html.m3 .m3-grid li.take > .m3-th{position:absolute;inset:0;z-index:0;width:100%;height:100%;object-fit:cover}'
+ 'html.m3 .m3-grid li.take::after{content:"";position:absolute;inset:28% 0 0;z-index:0;background:linear-gradient(rgba(10,13,20,0),rgba(10,13,20,.6) 35%,rgba(10,13,20,.92))}html.m3 .m3-grid li.take .name,html.m3 .m3-grid li.take .st{text-shadow:0 1px 2px rgba(0,0,0,.8)}html.m3 .m3-grid li.take .st *:not(.qual):not(.qual *){color:inherit !important}'
+ 'html.m3 .m3-grid li.take > div{width:100%;min-width:0;overflow:hidden}html.m3 .m3-grid li.take .dot{display:none}html.m3 .m3-grid li.take .name{font:800 13px/1.1 var(--body);color:#fff}'
+ 'html.m3 .m3-grid li.take .st{font:500 10.5px/1.25 var(--body);color:rgba(255,255,255,.85);display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}'
+ 'html.m3 .m3-grid li.take .qual{color:#ffd23f}html.m3 .m3-grid li.take .qual .off{color:rgba(255,255,255,.35)}'
+ 'html.m3 .m3-grid li.take .ctl{display:flex;flex-wrap:wrap;gap:4px}html.m3 .m3-grid li.take .ctl .btn{min-width:30px;min-height:30px;padding:0 6px;border-width:2px;border-radius:10px;font-size:14px;box-shadow:none}'
+ 'html.m3 .m3-add{aspect-ratio:9/16;display:grid;place-items:center;margin:0;padding:0;border:3px dashed ' + INK + ' !important;border-radius:16px;background:rgba(255,255,255,.6) !important;box-shadow:none !important;cursor:pointer;min-height:0}'
+ 'html.m3 .m3-add > *{display:none}html.m3 .m3-add::before{content:"+";font:400 44px/1 var(--display);color:' + BLUE + '}'
+ 'html.m3 #takeChoices{display:none}html.m3.m3s2:not(.m3cam) body > #takeChoices:not([hidden]){display:block;position:fixed;z-index:55;left:16px;right:16px;bottom:calc(max(16px,env(safe-area-inset-bottom,0px)) + 74px);margin:0}html.m3 #takeChoices[hidden]{display:none}'
+ 'html.m3.m3s2 .wrap{padding-bottom:200px}html.m3.m3s2 .m3-fade{height:190px}'
+ 'html.m3 #recOpen{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;min-height:56px;margin:0;padding:0 16px;border:3px solid ' + INK + ' !important;border-radius:18px;background:#fff !important;box-shadow:0 5px 0 ' + INK + ' !important}'
+ 'html.m3 #recOpen > strong,html.m3 #recOpen > span:not(.m3-rl){display:none}html.m3 #recOpen .m3-rl{font:400 20px/1 var(--display);color:' + INK + '}html.m3 #recOpen .m3-rl::before{content:"";display:inline-block;width:12px;height:12px;margin-right:9px;border-radius:50%;background:#e53935;vertical-align:1px}'
/* the camera: its own full screen */
+ 'html.m3cam body{overflow:hidden}html.m3cam #recPanel{position:fixed;inset:0;z-index:200;margin:0;padding:0;background:#0a0d14;display:block}'
// (25/11, owner: the bottom of the camera went under Safari's bar and the page showed below) the camera ends where the screen is
// always visible (Safari's bars shown), black under it; the « take saved » message is a bubble at the top that goes away
+ ':root.m3.m3cam,html.m3cam body{background:#000 !important}html.m3cam #recPanel{bottom:auto;height:100vh;height:100svh}'
+ 'html.m3cam #recPanel .recdone{top:calc(max(10px,env(safe-area-inset-top,0px)) + 74px);bottom:auto;left:76px;right:76px;margin:0 auto;max-width:300px;padding:9px 14px;z-index:6;background:#fff;color:#0a0d14;border:2.5px solid #0a0d14;border-radius:999px;box-shadow:0 4px 0 rgba(10,13,20,.35);font:800 14px/1.3 var(--body);animation:m3toast .32s cubic-bezier(.165,.84,.44,1) both}'
+ '@keyframes m3toast{from{opacity:0;transform:translateY(-14px)}to{opacity:1;transform:none}}html.m3cam #recPanel:has(.recdone:not([hidden])) > .hint{display:none}'
+ 'html.m3cam #recPanel .recbox{position:absolute;inset:0;margin:0;max-width:none;width:auto;height:auto;aspect-ratio:auto;border:0;border-radius:0;box-shadow:none;background:#000}'
+ 'html.m3cam #recVideo{width:100%;height:100%;object-fit:cover;border-radius:0}'
+ 'html.m3cam #recPanel.flashring .recbox::after{content:"";position:absolute;inset:0;z-index:2;pointer-events:none;border:26px solid #fff;box-shadow:inset 0 0 60px 26px rgba(255,255,255,.9)}'
+ 'html.m3cam #recPanel .rectimer,html.m3cam #recPanel > .row{display:contents}html.m3cam #recPanel .rectimer > *{display:none}'
+ 'html.m3cam #recPanel > .hint{position:absolute;z-index:3;left:76px;right:76px;top:calc(env(safe-area-inset-top,0px) + 86px);margin:0 auto;max-width:300px;text-align:center;font:600 13px/1.35 var(--body);color:#fff;text-shadow:0 1px 3px rgba(0,0,0,.7)}'
+ 'html.m3cam #recPanel[data-st="rec"] > .hint,html.m3cam #recPanel[data-st="cd"] > .hint{display:none}'
+ 'html.m3cam .m3-cam{display:block}'
+ '.m3-cp{position:absolute;z-index:4;left:16px;right:16px;top:max(10px,env(safe-area-inset-top,0px));height:6px;border-radius:6px;background:rgba(255,255,255,.3);overflow:hidden}.m3-cp i{display:block;height:100%;width:100%;background:#fff;transform-origin:0 50%;transform:scaleX(0)}'
+ '.m3-cb{position:absolute;z-index:4;width:48px;height:48px;margin:0;padding:0;border-radius:50%;border:2.5px solid #fff;background:rgba(10,13,20,.35);color:#fff;display:grid;place-items:center;font:700 14px/1 var(--body);cursor:pointer}'
+ '.m3-cb svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round}'
+ '.m3-cb[aria-pressed="true"]{background:#ffd23f;color:' + INK + ';border-color:#ffd23f}.m3-cb:disabled{opacity:.4}'
+ '.m3-cx{left:16px;top:calc(max(10px,env(safe-area-inset-top,0px)) + 20px)}'
// (3/12, owner's « ok » on docs/audit/maquettes/prises-export-2026-12-02/prises-3.mp4) the goal of the takes: rounds that fill
// up (3 recommended, more if filmed, never a limit), the mascot's bubble after the 1st take, « Film take 2 » as the main button
// until 2 takes (the minimum to go on); the same rounds in the camera
+ '.m3-goal{order:0;margin:2px 0 12px}.m3-goal[hidden]{display:none}'
+ '.m3-gr{display:flex;align-items:center;gap:10px;flex-wrap:wrap}.m3-dots{display:flex;gap:6px;align-items:center}'
+ '.m3-dots i{position:relative;width:22px;height:22px;flex:none;border-radius:50%;border:2.5px solid #fff;font:900 12px/17px var(--body);color:#fff;text-align:center;font-style:normal}'
+ '.m3-dots i.on{background:#2ecc71}.m3-gl{font:800 15px/1.2 var(--body);color:#fff}'
+ '.m3-gb{position:relative;display:flex;align-items:center;gap:9px;margin:12px 0 0;padding:9px 12px 9px 9px;border:3.5px solid ' + INK + ';border-radius:20px;background:#fff;color:' + INK + ';box-shadow:0 5px 0 ' + INK + ';transform-origin:20% 100%}'
+ '.m3-gb[hidden]{display:none}.m3-gb img{flex:none;width:42px;height:42px}.m3-gb b{display:block;font:400 16px/1.15 var(--display)}.m3-gb small{display:block;margin-top:2px;font:600 13px/1.3 var(--body);color:#3d4a63}'
+ 'html.m3 #recOpen.m3-main{background:' + BLUE + ' !important}html.m3 #recOpen.m3-main .m3-rl{color:#fff;-webkit-text-stroke:2.5px ' + INK + ';paint-order:stroke fill}'
+ 'html.m3 #next2:disabled{opacity:1;font-size:18px;background:#d6ecff;color:#22304a;-webkit-text-stroke:0;text-shadow:none}'   // readable while it waits (owner: no text lost in the background)
+ '.m3-cdots{position:absolute;z-index:4;left:50%;transform:translateX(-50%);bottom:calc(max(16px,env(safe-area-inset-bottom,0px)) + 118px);padding:6px 9px;border-radius:999px;background:rgba(10,13,20,.45)}.m3-cdots[hidden]{display:none}'
+ '.m3-pill{position:absolute;z-index:4;left:50%;transform:translateX(-50%);top:calc(max(10px,env(safe-area-inset-top,0px)) + 26px);padding:8px 16px;border:2.5px solid #fff;border-radius:999px;background:rgba(10,13,20,.45);color:#fff;font:800 14px/1 var(--body);white-space:nowrap}'
+ '.m3-pill::before{content:"";display:inline-block;width:9px;height:9px;margin-right:8px;border-radius:50%;background:#e53935;vertical-align:1px}'
+ 'html.m3cam #recFlip{position:absolute;z-index:4;right:16px;top:calc(max(10px,env(safe-area-inset-top,0px)) + 20px);width:48px;height:48px;min-height:0;margin:0;padding:0;border-radius:50%;border:2.5px solid #fff;background:rgba(10,13,20,.35);box-shadow:none;color:transparent;font-size:0;overflow:hidden}'
+ 'html.m3cam #recFlip::after{content:"⟲";color:#fff;font:700 24px/44px var(--body)}'
+ '.m3-ct{right:16px;top:calc(max(10px,env(safe-area-inset-top,0px)) + 84px)}'
+ 'html.m3cam #recFlash{position:absolute;z-index:4;right:16px;top:calc(max(10px,env(safe-area-inset-top,0px)) + 144px);width:48px;height:48px;min-height:0;margin:0;padding:0;border-radius:50%;border:2.5px solid #fff;background:rgba(10,13,20,.35);box-shadow:none;color:transparent;font-size:0;overflow:hidden}'
+ 'html.m3cam #recFlash::after{content:"⚡";color:#fff;font:700 21px/44px var(--body)}html.m3cam #recFlash[aria-pressed="true"]{background:#ffd23f;border-color:#ffd23f}html.m3cam #recFlash[aria-pressed="true"]::after{color:' + INK + '}'
+ 'html.m3cam #recGo,html.m3cam #recStop,html.m3cam #recCancel{position:absolute;z-index:4;left:50%;bottom:max(26px,env(safe-area-inset-bottom,0px));transform:translateX(-50%);width:86px;height:86px;min-height:0;margin:0;padding:0;border-radius:50%;border:6px solid #fff;box-shadow:0 0 0 3px rgba(10,13,20,.5);color:transparent;font-size:0;overflow:hidden}'
+ 'html.m3cam #recGo{background:#e53935}html.m3cam #recGo:active{transform:translateX(-50%) scale(.94)}'
+ 'html.m3cam #recStop{background:rgba(10,13,20,.35)}html.m3cam #recStop::after{content:"";position:absolute;left:50%;top:50%;width:30px;height:30px;margin:-15px 0 0 -15px;border-radius:7px;background:#e53935}'
+ 'html.m3cam #recCancel{background:rgba(10,13,20,.35)}html.m3cam #recCancel::after{content:"✕";color:#fff;font:700 28px/74px var(--body)}'
+ 'html.m3cam #recClose{position:absolute;z-index:4;right:16px;bottom:calc(max(26px,env(safe-area-inset-bottom,0px)) + 22px);min-height:44px;margin:0;padding:0 18px;border:2.5px solid ' + INK + ';border-radius:999px;background:#fff;color:' + INK + ';box-shadow:0 3px 0 ' + INK + ';font:800 15px/1 var(--body);font-size:0}html.m3cam #recClose::after{content:attr(data-m3t);font:800 15px/1 var(--body)}'
+ 'html.m3cam #recPanel.busy #recClose,html.m3cam #recPanel.busy .m3-stack{display:none}'
+ '.m3-stack{position:absolute;z-index:4;left:20px;bottom:calc(max(26px,env(safe-area-inset-bottom,0px)) + 14px);width:50px;height:62px;margin:0;padding:0;border:3px solid #fff;border-radius:12px;background:linear-gradient(170deg,#1f4f9e,#0e1a33);box-shadow:5px -5px 0 -1px rgba(255,255,255,.55);cursor:pointer}'
+ '.m3-stack b{position:absolute;right:-10px;top:-10px;min-width:24px;height:24px;padding:0 5px;box-sizing:border-box;border-radius:12px;background:' + BLUE + ';border:2px solid #fff;color:#fff;font:800 12px/20px var(--body);text-align:center}'
+ 'html.m3cam #recCd{z-index:5}html.m3cam #recTime,html.m3cam #recN,html.m3cam #recCount{display:none !important}'
/* 3. Paroles */
+ 'html.m3.m3s3 #work .stage{display:none}'
/* (5/12, owner's video: the preview sat small on the left of a big empty blue block, stuck over the page, and the page jumped)
   the preview of the lyrics step: in the page (not stuck), centred, no card behind it, the picture whole in its own frame */
+ 'html.m3.m3s3.m3lyw #work .stage{display:block;position:relative;top:auto;z-index:auto;width:100%;max-width:none;margin:0 auto 14px;padding:0;background:none;border:0;box-shadow:none;text-align:center;animation:none}html.m3.m3s3.m3lyw #work .stage > *{margin-left:auto;margin-right:auto}'
+ 'html.m3.m3s3.m3lyw #view{max-height:30svh;width:auto !important;max-width:100%;border-radius:20px}'
+ 'html.m3.m3s3 #tlHint,html.m3.m3s3 #pvNote{display:none}'
/* nothing of the page stays under the fixed « Continue » */
+ 'html.m3.m3s3 .wrap{padding-bottom:calc(150px + env(safe-area-inset-bottom,0px))}'
/* « Sync by tapping »: one screen that does not move: the preview, the line to tap, TAP, and one « Stop » (the preview's own
   play / stop button, the question, the three choices and « Continue » wait until the tapping is over) */
+ 'html.m3.m3s3.m3tap .m3-head,html.m3.m3s3.m3tap .m3-ly,html.m3.m3s3.m3tap #playBtn,html.m3.m3s3.m3tap .m3-play,html.m3.m3s3.m3tap .m3-nav,html.m3.m3s3.m3tap .m3-fade,html.m3.m3s3.m3tap .m3-tip{display:none !important}'
+ 'html.m3.m3s3.m3tap .wrap{padding-bottom:calc(24px + env(safe-area-inset-bottom,0px))}html.m3.m3s3.m3tap #view{max-height:clamp(12svh,calc(100svh - 455px),30svh)}'
+ 'html.m3.m3s3.m3tap #tapZone{gap:8px}html.m3.m3s3.m3tap #tapZone .hint{font-size:13px;line-height:1.3}html.m3.m3s3.m3tap .tapnow{font-size:22px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}html.m3.m3s3.m3tap .tapnext{font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-height:17px}html.m3.m3s3.m3tap .tapbtn{padding:clamp(18px,4.2svh,34px)}html.m3.m3s3.m3tap #work .stage{margin-bottom:8px}html.m3.m3s3.m3tap #work{margin-top:0;padding-top:0;row-gap:8px;gap:8px}html.m3.m3s3.m3tap #status{display:none !important}html.m3.m3s3.m3tap #tapZone .hint{margin:0}'
+ 'html.m3.m3s3.m3tap #tapZone .hint{margin:0 0 8px}html.m3.m3s3.m3tap #tapCancel{width:100%;margin-top:10px;justify-content:center;text-align:center}'
+ 'html.m3 #lyrMode{display:none}html.m3.m3s3 #lyStyle{display:none}'
+ 'html.m3 .m3-ly{display:flex;flex-direction:column;gap:12px;margin:0 0 16px}'
+ '.m3-ly button{display:flex;align-items:center;gap:14px;width:100%;margin:0;padding:14px;text-align:left;border:3px solid ' + INK + ';border-radius:20px;background:#fff;box-shadow:0 5px 0 ' + INK + ';color:' + INK + ';cursor:pointer}'
+ '.m3-ly button[aria-pressed="true"]{background:#eaf5ff;box-shadow:0 0 0 3px ' + BLUE + ',0 5px 0 ' + INK + '}.m3-ly button:active{transform:translateY(3px);box-shadow:0 2px 0 ' + INK + '}'
+ '.m3-ly i{flex:none;width:48px;height:48px;border-radius:14px;border:2.5px solid ' + INK + ';background:#eaf5ff;display:grid;place-items:center;font-size:22px;font-style:normal}'
+ '.m3-ly span{flex:1;min-width:0}.m3-ly b{display:block;font:400 19px/1.1 var(--display)}.m3-ly small{display:block;margin-top:4px;font:500 13.5px/1.35 var(--body);color:#3d4a63}'
+ '.m3-ly em{flex:none;align-self:center;padding:3px 7px;border-radius:7px;background:' + INK + ';color:#fff;font:800 10.5px/1 var(--body);font-style:normal;letter-spacing:.04em}'
/* 4. Montage */
+ 'html.m3.m3s4 #work .stage{position:relative;margin:0 auto 12px;text-align:center}html.m3.m3s4 #work .stage{background:none;border:0;box-shadow:none;padding:0}html.m3.m3s4 #tlHint,html.m3.m3s4 #pvNote{display:none}html.m3.m3s4 #view{max-height:clamp(27svh,calc(100svh - 362px),54svh);width:auto !important;max-width:100%;border-radius:20px}'
// (3/12) the preview as big as the screen allows with the timeline still in sight above « Exporter » (a message at the top takes its place)
+ 'html.m3.m3s4:has(#status:not(:empty)) #view{max-height:clamp(27svh,calc(100svh - 472px),54svh)}'
+ 'html.m3.m3s4 #status:empty{display:none}html.m3.m3s4 #work{row-gap:18px}html.m3.m3s4 #work .stage{margin-bottom:4px}'
+ 'html.m3.m3s4 #work .transport{display:none}'
+ 'html.m3.m3s4 .m3-play{display:grid;place-items:center;position:absolute;z-index:3;left:50%;top:calc(var(--pvy,0px) + var(--pvh,34svh) / 2 - 32px);transform:translateX(-50%);width:64px;height:64px;margin:0;padding:0;border-radius:50%;border:3px solid ' + INK + ';background:#fff;box-shadow:0 4px 0 ' + INK + ';cursor:pointer;transition:opacity .2s ease}'
+ '.m3-play svg{width:24px;height:24px;fill:' + INK + '}html.m3.m3playing .m3-play{opacity:0}html.m3.m3playing .m3-play:focus-visible{opacity:1}'
// (3/12, owner's « parfait », screens 3-4 of the mockup) the shot's sheet: its takes as big pictures at this moment of the song,
// the one in use outlined in blue with ✓; one tap puts a take on the shot; the rest folds under « Plus de réglages »
+ 'html.m3 #cutBar .m3-tk{display:block;grid-column:1/-1}html.m3 #cutBar #cutInfo{display:none}html.m3 #cutBar:not(.m3open) > .btn{display:none !important}'
+ '.m3-tkh{margin:0;padding:0 48px 0 2px;font:400 22px/1.15 var(--display);color:' + INK + '}.m3-tkp{margin:6px 0 14px 2px;font:500 14.5px/1.35 var(--body);color:#3d4a63}'
+ '.m3-tkl{display:flex;gap:10px;overflow-x:auto;scrollbar-width:none;margin:0 -16px;padding:4px 16px 10px;scroll-padding:0 16px}.m3-tkl::-webkit-scrollbar{display:none}'
+ '.m3-tki{position:relative;flex:0 0 calc((100% - 20px) / 3);max-width:150px;margin:0;padding:0;border:3px solid ' + INK + ';border-radius:16px;overflow:hidden;background:' + INK + ';box-shadow:0 4px 0 ' + INK + ';cursor:pointer;transition:transform .12s ease}'
+ '.m3-tki canvas{display:block;width:100%;height:auto}.m3-tki:active{transform:translateY(2px)}'
+ '.m3-tki.used{border-color:' + BLUE + ';box-shadow:0 0 0 3px ' + BLUE + ',0 4px 0 ' + INK + '}'
+ '.m3-tki span{position:absolute;left:50%;bottom:8px;transform:translateX(-50%);max-width:calc(100% - 12px);box-sizing:border-box;width:max-content;padding:5px 9px;border:2px solid ' + INK + ';border-radius:12px;background:#fff;color:' + INK + ';font:700 12.5px/1.15 var(--body);text-align:center}.m3-tki small{display:block;font:600 11px/1.15 var(--body)}'
+ '.m3-tki.used span{background:' + BLUE + ';border-color:#fff;color:#fff}'
+ '.m3-tki i{display:none}.m3-tki.used i{display:grid;place-items:center;position:absolute;top:6px;right:6px;width:26px;height:26px;border-radius:50%;background:' + BLUE + ';border:2px solid #fff;color:#fff;font:800 14px/1 var(--body);font-style:normal}'
+ '.m3-tki.off{cursor:default;box-shadow:none}.m3-tki.off canvas{opacity:.35}.m3-tki.off span{background:#e6ebf2;color:#3d4a63;border-color:#c7d3e3}'
+ '.m3-tkm{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;min-height:50px;margin:6px 0 2px;border:3px solid ' + INK + ';border-radius:16px;background:#fff;box-shadow:0 4px 0 ' + INK + ';font:700 16px/1 var(--body);color:' + INK + ';cursor:pointer}'
+ '.m3-tkm svg{width:16px;height:16px;fill:none;stroke:' + INK + ';stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round;transition:transform .18s cubic-bezier(.645,.045,.355,1)}#cutBar.m3open .m3-tkm svg{transform:rotate(180deg)}'
+ '@media (prefers-reduced-motion:reduce){.m3-tki,.m3-tkm svg{transition:none}}'
/* (3/12, owner's « ok » on docs/audit/maquettes/import-montage-ios-2026-12-03) the full-screen button in the preview's corner, and
   the full screen: the preview's own drawing over the whole screen, ✕, play / pause in the middle, the bar to move in the video,
   the shot and the take (skill motion-design: it opens with --ease-out-quart in 240 ms, the controls fade with ease in 150 ms) */
+ 'html.m3.m3s4 .m3-fsb{display:grid;place-items:center;position:absolute;z-index:3;left:calc(var(--pvx,0px) + var(--pvw,0px) - 52px);top:calc(var(--pvy,0px) + var(--pvh,0px) - 52px);width:44px;height:44px;margin:0;padding:0;border:2.5px solid #fff;border-radius:50%;background:rgba(10,13,20,.45);cursor:pointer;transition:opacity .15s ease}'
+ '.m3-fsb svg{width:20px;height:20px;fill:none;stroke:#fff;stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round}html.m3.m3s4.m3playing .m3-fsb{opacity:.55}.m3-fsb:active{transform:scale(.94)}html.m3 .m3-fsb[hidden]{display:none !important}'
+ 'html.m3.m3fs{overflow:hidden}html.m3.m3fs .m3-fs{display:block;position:fixed;inset:0;z-index:400;background:#000;color:#fff;animation:m3fsIn .24s cubic-bezier(.165,.84,.44,1) both;touch-action:none;-webkit-user-select:none;user-select:none}'
+ '@keyframes m3fsIn{from{opacity:0;transform:scale(.96)}to{opacity:1;transform:none}}'
+ '.m3-fsv{position:absolute;left:0;right:0;bottom:0;top:calc(max(14px,env(safe-area-inset-top,0px)) + 56px)}html.m3.m3fs .m3-fsv #view{position:absolute;inset:0;width:100% !important;height:100% !important;max-width:none !important;max-height:none !important;aspect-ratio:auto !important;margin:0;border:0 !important;border-radius:0 !important;box-shadow:none !important;object-fit:contain;background:#000}'
+ '.m3-fsx{position:absolute;z-index:2;top:max(14px,env(safe-area-inset-top,0px));left:14px;display:grid;place-items:center;width:46px;height:46px;margin:0;padding:0;border:2.5px solid #fff;border-radius:50%;background:rgba(10,13,20,.45);cursor:pointer}'
+ '.m3-fsx svg{width:20px;height:20px;fill:none;stroke:#fff;stroke-width:2.8;stroke-linecap:round}'
+ '.m3-fsp{position:absolute;z-index:2;left:50%;top:50%;display:grid;place-items:center;width:84px;height:84px;margin:-42px 0 0 -42px;padding:0;border:3px solid #fff;border-radius:50%;background:rgba(10,13,20,.45);cursor:pointer;transition:opacity .15s ease}'
+ '.m3-fsp svg{width:32px;height:32px;fill:#fff}.m3-fs.pl .m3-fsp{opacity:0}.m3-fs.pl.show .m3-fsp,.m3-fsp:focus-visible{opacity:1}'
+ '.m3-fsc{position:absolute;z-index:2;left:0;right:0;bottom:0;padding:44px 18px max(18px,env(safe-area-inset-bottom,0px));background:linear-gradient(transparent,rgba(10,13,20,.6))}'
+ '.m3-fsl{display:inline-block;margin:0 0 12px;padding:6px 12px;border:2px solid #fff;border-radius:999px;background:rgba(10,13,20,.45);font:700 14px/1.1 var(--body)}.m3-fsl:empty{display:none}'
+ '.m3-fsr{position:relative;height:28px;cursor:pointer;touch-action:none}.m3-fsr::before{content:"";position:absolute;left:0;right:0;top:12px;height:4px;border-radius:4px;background:rgba(255,255,255,.35)}'
+ '.m3-fsr i{position:absolute;left:0;top:12px;height:4px;width:var(--p,0%);border-radius:4px;background:#fff}'
+ '.m3-fsr b{position:absolute;top:5px;left:calc(var(--p,0%) - 9px);width:18px;height:18px;border-radius:50%;background:#fff;box-shadow:0 0 0 2.5px ' + INK + '}'
+ '.m3-fst{display:flex;justify-content:space-between;margin-top:4px;font:600 13.5px/1 var(--body);font-variant-numeric:tabular-nums}'
+ '@media (prefers-reduced-motion:reduce){html.m3.m3fs .m3-fs{animation:none}}'
+ 'html.m3 #p4 .grid2:not(:has(> *)){display:none}'
+ 'html.m3 .m3-tools button[hidden]{display:none !important}'
+ 'html.m3 .m3-tools{display:flex;gap:6px;justify-content:space-between;overflow-x:auto;scrollbar-width:none;margin:12px -4px 8px;padding:4px 4px 8px}html.m3 .m3-tools::-webkit-scrollbar{display:none}'
+ '.m3-tools button{flex:1 0 54px;display:flex;flex-direction:column;align-items:center;gap:6px;margin:0;padding:0;background:none;border:0;box-shadow:none;color:' + INK + ';font:700 12px/1.1 var(--body);cursor:pointer}'
+ '.m3-tools i{width:50px;height:50px;border-radius:16px;border:3px solid ' + INK + ';background:#fff;box-shadow:0 3px 0 ' + INK + ';display:grid;place-items:center;font-size:22px;font-style:normal}'
+ '.m3-tools button[aria-expanded="true"] i{background:' + BLUE + '}.m3-tools button:active i{transform:translateY(2px);box-shadow:0 1px 0 ' + INK + '}'
+ 'html.m3 .m3-scrim.on{display:block;position:fixed;inset:0;z-index:118;background:rgba(10,13,20,.35)}'
+ 'html.m3 .m3-sheet.on{display:block;position:fixed;z-index:120;left:0;right:0;bottom:0;max-height:74svh;overflow:auto;overscroll-behavior:contain;box-sizing:border-box;padding:12px 16px max(22px,env(safe-area-inset-bottom,0px));background:#fff;border-top:3px solid ' + INK + ';border-radius:26px 26px 0 0;box-shadow:0 -6px 0 rgba(10,13,20,.12)}'
+ '.m3-sh{display:flex;align-items:center;justify-content:space-between;gap:12px;margin:0 0 12px}.m3-sh h3{margin:0;font:400 23px/1.1 var(--display);color:' + INK + '}'
+ '.m3-sheet .m3-rows > .label{display:block;margin:14px 0 7px;font:800 12.5px/1 var(--body);letter-spacing:.05em;text-transform:uppercase;color:#3d4a63}.m3-sheet .m3-rows > .label[hidden]{display:none}'
+ '.m3-sheet .m3-rows > .seg{display:flex;flex-wrap:wrap;width:100%;box-sizing:border-box}.m3-sheet .m3-rows > .seg[hidden]{display:none}.m3-sheet .m3-rows > .seg button{flex:1 1 auto;min-height:44px}'
+ '.m3-sheet #lyStyle{margin:0;padding:0;border:0;background:none;box-shadow:none}.m3-sheet #lyStyle::before,.m3-sheet #lyStyle::after,.m3-sheet #lyStyle > h2{display:none}'
+ '.m3-sheet #filtBox{margin:0}.m3-sheet .m3-note{margin:6px 0 0;font:500 15px/1.4 var(--body);color:#3d4a63}.m3-sheet .m3-note[hidden]{display:none}'
/* (7/12, owner: « l'ajout de lyrics complique la tâche, ça ouvre une fenêtre différente ») the lyrics in the edit's own panel */
+ '.m3-lq-h{margin:2px 0 10px;font:600 15px/1.35 var(--body);color:#3d4a63}.m3-lq-t{display:block;box-sizing:border-box;width:100%;height:132px;margin:0;padding:12px 14px;border:3px solid ' + INK + ';border-radius:16px;background:#f4f9ff;font:500 16px/1.4 var(--body);color:' + INK + ';resize:none}.m3-lq-t:focus{outline:3px solid #4a93ea;outline-offset:2px}'
+ '.m3-lq .m3-lq-ok{margin-top:12px;min-height:54px;background:#ffd23f;font:400 20px/1 var(--display)}.m3-lq button:disabled{opacity:.55}.m3-lq-ok:active,.m3-lq-au:active{transform:translateY(3px);box-shadow:0 1px 0 ' + INK + '}'
+ '.m3-lq-au{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;min-height:48px;margin:12px 0 0;border:3px solid ' + INK + ';border-radius:16px;background:#e6f0ff;box-shadow:0 4px 0 ' + INK + ';font:800 15px/1 var(--body);color:' + INK + ';cursor:pointer}.m3-lq-au[hidden]{display:none}'
+ '.m3-lq-au em{padding:3px 7px;border:2px solid ' + INK + ';border-radius:8px;background:#ffd23f;font:800 11px/1 var(--body);font-style:normal;letter-spacing:.04em}.m3-lq-au em[hidden]{display:none}'
+ '.m3-lq-on{display:flex;align-items:center;gap:10px;margin:2px 0 12px;padding:12px 14px;border:3px solid ' + INK + ';border-radius:16px;background:#d9f7e3;font:800 16px/1.25 var(--body);color:' + INK + '}.m3-lq-on i{flex:none;display:grid;place-items:center;width:26px;height:26px;border-radius:50%;background:#1faa59;color:#fff;font:800 15px/1 var(--body);font-style:normal}'
+ '.m3-lq-r{display:flex;gap:10px}.m3-lq-r button{flex:1;min-height:48px;border:3px solid ' + INK + ';border-radius:14px;background:#fff;box-shadow:0 3px 0 ' + INK + ';font:800 15px/1 var(--body);color:' + INK + ';cursor:pointer}.m3-lq-r .m3-lq-rm{flex:0 0 34%;background:#ffe3e3}'
+ '.m3-lq-st{min-height:20px;margin:10px 0 0;font:700 14px/1.35 var(--body);color:#1f6fd6;text-align:center}.m3-lq-st:empty{display:none}.m3-lq-st.err{color:#c62828}'
+ '.m3-lq:not(.v-a) .m3-lq-a,.m3-lq:not(.v-b) .m3-lq-b,.m3-lq:not(.v-c) .m3-lq-c{display:none}.m3-lq.v-b ~ #lyStyle{margin-top:16px}.m3-lq:not(.v-b) ~ #lyStyle{display:none}'
+ 'html.m3 .m3-sheet.m3-low{max-height:min(47svh,420px) !important}'
+ '.m3-lq-p{margin:-4px 0 10px;font:700 13.5px/1.3 var(--body);color:#1f6fd6}.m3-lq-lk{display:block;width:100%;min-height:44px;margin:8px 0 0;border:0;background:none;font:700 14.5px/1.2 var(--body);color:#1f6fd6;text-decoration:underline;cursor:pointer}'
+ '.m3-lq-on{margin-bottom:8px}.m3-lq-on span{flex:1}.m3-lq-see{flex:none;min-height:36px;padding:0 12px;border:2.5px solid ' + INK + ';border-radius:11px;background:#fff;font:800 13.5px/1 var(--body);color:' + INK + ';cursor:pointer}'
+ '.m3-lq-n{margin:0 0 8px;font:600 13.5px/1.3 var(--body);color:#3d4a63}.m3-lq-l{list-style:none;margin:0 0 12px;padding:0;display:grid;gap:8px}'
+ '.m3-lq-l li{border:2.5px solid ' + INK + ';border-radius:14px;background:#f4f9ff;overflow:hidden}.m3-lq-l li.sel{background:#fff;box-shadow:0 3px 0 ' + INK + '}'
+ '.m3-lq-li{display:flex;align-items:center;gap:6px;padding:5px 8px 5px 5px}.m3-lq-li button{flex:none;width:40px;height:40px;border:2.5px solid ' + INK + ';border-radius:50%;background:#ffd23f;font:800 13px/1 var(--body);color:' + INK + ';padding:0 0 0 2px;cursor:pointer}'
+ '.m3-lq-li input{flex:1;min-width:0;height:40px;border:0;background:none;font:600 16px/1.2 var(--body);color:' + INK + ';padding:0 2px;outline:none}.m3-lq-li .tm{flex:none;font:700 12px/1 var(--body);color:#6b7890}'
+ '.m3-lq-ck{margin:-2px 10px 6px 51px;font:700 12.5px/1.3 var(--body);color:#b3541e}'
+ '.m3-lq-x{display:none;gap:8px;padding:0 8px 8px}.m3-lq-l li.sel .m3-lq-x{display:flex}.m3-lq-x button{flex:1;min-height:42px;border:2.5px solid ' + INK + ';border-radius:12px;background:#e6f0ff;font:800 14px/1 var(--body);color:' + INK + ';cursor:pointer}.m3-lq-x .del{flex:0 0 30%;background:#ffe3e3}'
+ '.m3-lq-r button{font-size:13.5px;padding:0 4px}'
+ '.m3-lq-th{margin:2px 0 10px;font:600 15px/1.35 var(--body);color:#3d4a63;text-align:center}.m3-lq-now{min-height:52px;margin:0;display:grid;place-items:center;padding:8px 12px;border:3px solid ' + INK + ';border-radius:16px;background:#fff;font:800 18px/1.25 var(--body);color:' + INK + ';text-align:center}'
+ '.m3-lq-nx{min-height:18px;margin:6px 0 10px;font:600 13.5px/1.3 var(--body);color:#6b7890;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
+ '.m3-lq-tap{display:block;width:100%;height:92px;border:3px solid ' + INK + ';border-radius:22px;background:#ffd23f;box-shadow:0 6px 0 ' + INK + ';font:400 34px/1 var(--display);color:' + INK + ';cursor:pointer;touch-action:manipulation;-webkit-user-select:none;user-select:none}'
+ '.m3-lq-tap.hit{animation:m3tap .16s ease-out}.m3-lq-tap:disabled{opacity:.5}@keyframes m3tap{0%{transform:translateY(5px);box-shadow:0 1px 0 ' + INK + ';background:#fff2b8}100%{transform:none}}@media (prefers-reduced-motion:reduce){.m3-lq-tap.hit{animation:none}}'
+ '.m3-go{display:block;width:100%;min-height:52px;margin:18px 0 0;border:3px solid ' + INK + ';border-radius:16px;background:#fff;box-shadow:0 4px 0 ' + INK + ';font:800 16px/1 var(--body);color:' + INK + ';cursor:pointer}'
// (25/11, owner: the panel of a shot never closed and moved everything below) the shot and the effect open in a sheet from the
// bottom, over a veil: it closes with ✕, by sliding it down or by touching beside it, and nothing under it moves
+ 'html.m3 #cutBar,html.m3 #fxBar{display:none !important}'
+ 'html.m3.m3s4 #cutBar:not([hidden]),html.m3.m3s4 #fxBar:not([hidden]){display:grid !important;grid-template-columns:1fr 1fr;gap:10px;position:fixed;z-index:121;left:0;right:0;bottom:0;margin:0;padding:30px 16px calc(18px + env(safe-area-inset-bottom,0px));background:#fff;border:0;border-top:3.5px solid ' + INK + ';border-radius:26px 26px 0 0;box-shadow:0 -6px 30px rgba(10,13,20,.25);animation:m3up .26s cubic-bezier(.165,.84,.44,1) both;touch-action:pan-x}'
// (25/11, owner: after the export the screen scrolled down to the site's footer, with bits of the editor on top) the end of the
// export is a screen of the app: nothing of the site under it, nothing of the editor over it
+ 'html.m3fin .ft,html.m3fin .bands,html.m3fin .proof,html.m3fin .installtip,html.m3fin .byalaska,html.m3fin .about,html.m3fin body > #takeChoices,html.m3fin body > #recPanel,html.m3fin body > #cutBar,html.m3fin body > #fxBar,html.m3fin [data-m3],html.m3fin .m3-bar,html.m3fin .m3-cutveil{display:none !important}'
+ 'html.m3fin body{overscroll-behavior-y:none}html.m3fin .wrap{padding-bottom:calc(28px + env(safe-area-inset-bottom,0px))}'
// (25/11, owner's rule: no screen on a dull background) each step its own sky, in the family of the home's gradient A, with the
// white flakes falling (set with the home's, mobile.css): night blue at the top, a different light at the bottom
+ 'html.m3,html.m3fin{background-attachment:fixed !important}'
+ 'html.m3.m3s1{background:radial-gradient(80vw 30vh at 50% 0,rgba(255,255,255,.22),transparent 70%) fixed,linear-gradient(180deg,#0b2f73 0%,#1f6fd6 48%,#6fb6ff 80%,#cfe8ff 100%) fixed !important}'
+ 'html.m3.m3s2{background:radial-gradient(80vw 30vh at 50% 0,rgba(140,230,255,.25),transparent 70%) fixed,linear-gradient(180deg,#0a2f5c 0%,#1679c9 46%,#4fc3f0 78%,#d4f3ff 100%) fixed !important}'
+ 'html.m3.m3s3{background:radial-gradient(80vw 30vh at 50% 0,rgba(200,170,255,.28),transparent 70%) fixed,linear-gradient(180deg,#14246b 0%,#3a55d1 46%,#8f9cf5 78%,#e6e6ff 100%) fixed !important}'
+ 'html.m3.m3s4{background:radial-gradient(80vw 30vh at 50% 0,rgba(255,255,255,.2),transparent 70%) fixed,linear-gradient(180deg,#081f52 0%,#1a5bc2 46%,#5aa8f5 78%,#cfe6ff 100%) fixed !important}'
+ 'html.m3fin{background:radial-gradient(90vw 36vh at 50% 18%,rgba(255,210,63,.35),transparent 70%) fixed,linear-gradient(180deg,#0b2f73 0%,#1f6fd6 52%,#7fc4ff 82%,#e0f1ff 100%) fixed !important}'
+ 'html.m3 body,html.m3fin body{background:transparent !important}'
// the texts set on the sky: white, titles with an ink outline; the status line is a white bubble (never pale on light)
+ 'html.m3 .m3-k{color:#ffd23f !important}html.m3 .m3-h{color:#fff !important;-webkit-text-stroke:6px ' + INK + ';paint-order:stroke fill;text-shadow:0 3px 0 ' + INK + '}html.m3 .m3-s{color:rgba(255,255,255,.92) !important}'
+ 'html.m3 #status:not(:empty),html.m3fin #status:not(:empty){margin:0 16px 10px;padding:10px 14px;background:#fff !important;color:' + INK + ' !important;border:2.5px solid ' + INK + ';border-radius:16px;box-shadow:0 3px 0 ' + INK + ';font:600 14px/1.35 var(--body);text-shadow:none}'
+ 'html.m3 #verLbl,html.m3 #tlMeta,html.m3 .m3-tools button,html.m3 #p3 > .hint,html.m3 #p3 .hint{color:#fff !important;text-shadow:0 1px 2px rgba(10,13,20,.6)}html.m3 #verLbl{-webkit-text-stroke:0}'
+ 'html.m3 #songDrop:not(.has){background:rgba(255,255,255,.14);border-color:#fff}html.m3 #songDrop strong,html.m3 #songDrop span{color:#fff !important}'
+ 'html.m3 .m3-bar{background:linear-gradient(#0a2a66 70%,rgba(10,42,102,0)) !important}html.m3 .m3-fade{background:linear-gradient(rgba(207,230,255,0),#d3ebff 42%) !important}'
// (25/11, owner: « les étapes grises sont illisibles sur le bleu, c'est moche ») the export: the steps in a white card, each one
// readable (to do: grey on white; now: bold ink with a blue dot; done: ticked); the sentences under it in white
+ 'html.m3 #expScreen{background:radial-gradient(90vw 40vh at 50% 22%,rgba(120,190,255,.35),transparent 70%),linear-gradient(180deg,#061a44 0%,#0b2f73 45%,#1f6fd6 100%)}'
+ 'html.m3 #expScreen .xsteps{margin:16px auto 6px;max-width:420px;padding:12px 14px;background:#fff;border:3px solid ' + INK + ';border-radius:18px;box-shadow:0 4px 0 ' + INK + ';color:' + INK + '}'
+ 'html.m3 #expScreen .xsteps li{font:500 15px/1.35 var(--body);color:' + INK + '}html.m3 #expScreen .xsteps li[data-st="todo"]{color:#5b6884}html.m3 #expScreen .xsteps li[data-st="todo"] i{border-color:#b8cde8}'
+ 'html.m3 #expScreen .xsteps li[data-st="now"] span{font-weight:700}html.m3 #expScreen .expstay,html.m3 #expScreen .expeta{color:#fff;opacity:1;text-shadow:0 1px 2px rgba(10,13,20,.5)}'
// (25/11, owner: « Vidéo d'export j'aime pas… igloo, banquise » then « oui mais enlève l'ours » on the mock-up
// docs/audit/maquettes/export-igloo-2026-11-25, HyperFrames source there) the export on a phone: a night sky with a soft aurora
// and falling snow, the mascot carrying the blocks, the igloo built block by block with the real progress; at the end the door
// glows gold, the mascot cheers, confetti (GSAP, never with « reduce motion »)
+ 'html.m3 #expScreen{place-items:start center;padding:max(18px,env(safe-area-inset-top,0px)) 16px max(18px,env(safe-area-inset-bottom,0px));background:radial-gradient(110vw 40vh at 50% 46%,rgba(160,210,255,.35),transparent 70%),linear-gradient(180deg,#041434 0%,#0b2f73 42%,#1f6fd6 72%,#8fd0ff 100%)}'
+ '.m3-aur{display:none}html.m3 #expScreen .m3-aur{display:block;position:absolute;left:-30%;right:-30%;top:6%;height:22%;pointer-events:none;background:linear-gradient(90deg,transparent,rgba(95,224,160,.38),rgba(143,208,255,.42),rgba(190,150,255,.32),transparent);filter:blur(22px);border-radius:50%;animation:m3aur 9s ease-in-out infinite alternate}'
+ '@keyframes m3aur{from{transform:translateX(-4%) scaleY(1)}to{transform:translateX(5%) scaleY(1.15)}}'
+ 'html.m3 #expTitle{margin:6px 0 0;font:400 28px/1.08 var(--display);color:#fff;-webkit-text-stroke:7px ' + INK + ';paint-order:stroke fill;text-shadow:0 4px 0 ' + INK + '}'
+ 'html.m3 #expScreen .expscene{aspect-ratio:600/270;margin:4px -8px 0;width:calc(100% + 16px)}html.m3 #expScreen .expscene svg *{stroke-width:3.4}html.m3 #expScreen .ex-flag{display:none}'
+ 'html.m3 #expScreen .ex-blk{transform:translateY(-26px) scale(.7);transform-origin:50% 50%;transition:opacity .2s ease-out,transform .34s cubic-bezier(.34,1.7,.64,1)}html.m3 #expScreen .ex-blk.on{transform:none}'
+ 'html.m3 #expScreen .ex-door{transition:opacity .3s ease-out,fill .5s ease-out}html.m3 #expScreen.done .ex-door{fill:#ffd23f;filter:drop-shadow(0 0 8px rgba(255,210,63,.9))}'
// (26/11, owner: « la mascotte doit travailler ») round trips: she takes a block from the pile, walks to the igloo with it on her
// head, puts it down, turns, walks back empty-handed; the igloo itself grows with the real progress. transform and opacity only,
// no bounce, nothing moves with « reduce motion »
+ 'html.m3 #expScreen .ex-pile{display:inline}html.m3 #expScreen .ex-mascot{left:22%;bottom:15%;width:15%;transform-origin:50% 100%;animation:m3trip 2.6s linear infinite}'
+ '@keyframes m3trip{0%{transform:translateX(0) scaleX(1)}6%{transform:translateX(6%) translateY(-3%) scaleX(1)}12%{transform:translateX(14%) scaleX(1)}18%{transform:translateX(24%) translateY(-3%) scaleX(1)}24%{transform:translateX(36%) scaleX(1)}30%{transform:translateX(50%) translateY(-3%) scaleX(1)}36%{transform:translateX(66%) scaleX(1)}42%{transform:translateX(82%) translateY(-3%) scaleX(1)}48%,52%{transform:translateX(96%) scaleX(1)}52.01%{transform:translateX(96%) scaleX(-1)}58%{transform:translateX(82%) translateY(-3%) scaleX(-1)}64%{transform:translateX(66%) scaleX(-1)}70%{transform:translateX(50%) translateY(-3%) scaleX(-1)}76%{transform:translateX(36%) scaleX(-1)}82%{transform:translateX(24%) translateY(-3%) scaleX(-1)}88%{transform:translateX(14%) scaleX(-1)}94%{transform:translateX(6%) translateY(-3%) scaleX(-1)}97.99%{transform:translateX(0) scaleX(-1)}98%,100%{transform:translateX(0) scaleX(1)}}'
+ 'html.m3 #expScreen .ex-block{left:22%;top:-8%;width:56%;height:22%;animation:m3carry 2.6s linear infinite}@keyframes m3carry{0%,49%{opacity:1}50%,97%{opacity:0}98%,100%{opacity:1}}'
+ 'html.m3 #expScreen.done .ex-mascot{left:24%;animation:none;transform:none;background-image:url(/emoji/hype.webp)}html.m3 #expScreen.done .ex-block{display:none}'
// (26/11, Chef) « Encore environ 1 s » in white: always readable on the blue
+ 'html.m3 #expScreen .expeta{color:#fff;font-weight:700;text-shadow:0 1px 2px rgba(10,13,20,.55)}'
+ 'html.m3 #expScreen .exppct{margin-top:2px;font-size:52px;color:#fff;-webkit-text-stroke:8px ' + INK + ';paint-order:stroke fill;text-shadow:0 4px 0 ' + INK + '}'
+ 'html.m3 #expScreen .progress{width:min(300px,80%);height:20px;border:3.5px solid ' + INK + ';border-radius:14px;background:#0b2f73;overflow:hidden}html.m3 #expScreen .progress i{background:linear-gradient(90deg,#8fd0ff,#fff)}'
+ 'html.m3 #expScreen .expmsg{display:none}html.m3 #expCancel{margin-top:6px;background:#fff;color:' + INK + '}'
+ '.m3-igfx{position:absolute;inset:0;pointer-events:none;overflow:hidden}.m3-igfx i{position:absolute;width:9px;height:14px;border-radius:3px;border:1.5px solid rgba(10,13,20,.35)}'
+ '@media (max-height:700px){html.m3 #expTitle{font-size:24px}html.m3 #expScreen .exppct{font-size:40px}html.m3 #expScreen .expbox{gap:6px}html.m3 #expScreen .xsteps{margin-top:8px;padding:9px 12px}html.m3 #expScreen .xsteps li{font-size:13.5px;line-height:1.28}html.m3 #expScreen .ws-list{gap:6px}html.m3 #expScreen .expstay{font-size:12.5px;margin:2px 0}}'
+ '@media (prefers-reduced-motion:reduce){html.m3 #expScreen .ex-mascot,html.m3 #expScreen .ex-block{animation:none}html.m3 #expScreen .m3-aur{animation:none}html.m3 #expScreen .ex-blk{transition:opacity .2s}}'
+ '@keyframes m3up{from{transform:translateY(100%)}to{transform:none}}'
+ 'html.m3 #cutBar::before,html.m3 #fxBar::before{content:"";position:absolute;top:10px;left:50%;width:44px;height:5px;margin-left:-22px;border-radius:9px;background:#c7d3e3}'
+ 'html.m3 #cutInfo,html.m3 #fxInfo{grid-column:1/-1;padding:0 46px 4px 2px;font:400 21px/1.15 var(--display);color:' + INK + '}html.m3 #fxBar .fxbtns{display:contents}'
+ 'html.m3 #cutBar .btn,html.m3 #fxBar .btn{width:100%;min-height:52px;margin:0;padding:8px 10px;border:2.5px solid ' + INK + ';border-radius:14px;background:#fff;box-shadow:0 3px 0 ' + INK + ';font:700 15px/1.2 var(--body);color:' + INK + ';white-space:normal}'
+ 'html.m3 #cutBar .btn:disabled,html.m3 #fxBar .btn:disabled{opacity:.45;box-shadow:none}html.m3 #cutBar [hidden],html.m3 #fxBar [hidden]{display:none !important}html.m3 #cutExcl{color:#b3261e}'
+ 'html.m3 #cutBar .tip::before,html.m3 #cutBar .tip::after,html.m3 #fxBar .tip::before,html.m3 #fxBar .tip::after{display:none !important}'
+ '.m3-shx{display:none}html.m3.m3s4 #cutBar:not([hidden]) .m3-shx,html.m3.m3s4 #fxBar:not([hidden]) .m3-shx{display:grid;place-items:center;position:absolute;top:16px;right:14px;width:40px;height:40px;padding:0;border:2.5px solid ' + INK + ';border-radius:50%;background:#fff;font:800 18px/1 var(--body);color:' + INK + '}'
+ '.m3-cutveil{display:none}html.m3.m3s4.m3cut .m3-cutveil{display:block;position:fixed;inset:0;z-index:120;background:rgba(10,13,20,.18)}'
+ '@media (prefers-reduced-motion:reduce){html.m3 #cutBar,html.m3 #fxBar{animation:none !important}}'
+ 'html.m3.m3s4 .wrap{padding-top:calc(62px + env(safe-area-inset-top,0px))}html.m3.m3s4 #work{margin-top:0;padding-top:0}'
+ '@media (max-height:600px){html.m3.m3s4 .m3-play{top:calc(var(--pvy,0px) + var(--pvh,27svh) / 2 - 28px);width:56px;height:56px}}'
+ '@media (prefers-reduced-motion:reduce){.m3-segs li,.m3-play,.m3-more > summary::after{transition:none}}'
+ '}';

/* ---- the pieces --------------------------------------------------------------------------------------------------------- */
var SVG_BACK = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M15 5l-7 7 7 7"/></svg>';
var SVG_X = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6 6l12 12M18 6L6 18"/></svg>';
var SVG_PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M8 5.5v13l11-6.5z"/></svg>';
var SVG_SND = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 9.5v5h3.6l4.9 4v-13l-4.9 4z"/><path class="w" d="M15.5 9.2a4 4 0 0 1 0 5.6M18 6.7a7.5 7.5 0 0 1 0 10.6"/></svg>';
var SVG_FS = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/></svg>';
var SVG_PAUSE = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
var CSS_SC = ''
/* ==== (7/12, Sprint conversion, lot 2: docs/handoff/chef-sprint-conversion.md, screens 4, 5 and 7 of the target picture) ====
   Takes: « Add your takes », a banner (green only when the takes are synced), 3 places (the 3rd « Optional »), each take with
   its number, its length and one small cross (no + and −: owner, 7/12), « Film now » and « My gallery » side by side, one
   yellow button « Make my snippet ». Edit: the preview, the shots and the tools on one screen (no « Version 1 », no count of
   shots, no « Zoom + »), a yellow « Export my video ». */
+ 'html.m3 .m3-goal{order:0;margin:0 0 14px}html.m3 .m3-bn{display:flex;align-items:center;gap:10px;margin:0;padding:10px 14px;border:3px solid ' + INK + ';border-radius:16px;background:#fff;color:' + INK + ';box-shadow:0 4px 0 ' + INK + ';font:700 clamp(13px,4vw,15.5px)/1.25 var(--body);text-wrap:balance}'
+ 'html.m3 .m3-goal{display:flex;align-items:flex-end;gap:8px}html.m3 .m3-goal[hidden]{display:none}.m3-gm{flex:none;width:54px;height:64px;margin-left:4px;background:url(/img/mascot.webp) center bottom/contain no-repeat;transform-origin:50% 90%;animation:gdLive 4.6s ease-in-out infinite}'
+ 'html.m3 .m3-goal[data-st="ok"] .m3-gm{background-image:url(/img/mascot-pouce.webp)}html.m3 .m3-goal .m3-bn{flex:1;position:relative;margin-bottom:10px;border-radius:18px 18px 18px 6px;background:#dff0ff}html.m3 .m3-goal .m3-bn[data-st="zero"] i{display:none}'
+ 'html.gd.m3 #p2 .m3-tip{display:none !important}@media (prefers-reduced-motion:reduce){.m3-gm{animation:none}}'
+ '@media (max-height:620px){html.m3 .m3-goal{margin-bottom:6px;gap:6px}.m3-gm{width:38px;height:46px}html.m3 .m3-goal .m3-bn{margin-bottom:4px;padding:6px 10px;font-size:12.5px;box-shadow:0 3px 0 ' + INK + '}}@media (max-height:600px){html.m3.m3s4 .m3-rdy{display:none !important}html.m3.m3s4 #view{max-height:clamp(24svh,calc(100svh - 382px),56svh) !important}html.m3.m3s4:has(#status:not(:empty)) #view{max-height:clamp(27svh,calc(100svh - 486px),54svh) !important}html.m3.m3s4 #work{row-gap:12px !important}}'   /* the smallest phones: the video keeps its size, no title above it */
/* (7/12 evening) « Your snippet is ready! » above the video of the edit; the instruction under the title of the passage step; the big Export card of the page is not shown on a phone (the yellow button at the bottom is the export) */
+ '.m3-rdy{display:none}html.m3.m3s4 .m3-rdy{display:block;margin:-6px 0 5px;font:400 clamp(18px,5.2vw,21px)/1.1 var(--display);color:#fff;text-align:center;-webkit-text-stroke:4px ' + INK + ';paint-order:stroke fill}html.m3.m3fs .m3-rdy{display:none}'
+ 'html.m3.m3s4 .m3-expc{display:none !important}'
+ 'html.m3 .m3-bn i{flex:none;width:24px;height:24px;border-radius:50%;border:2.5px solid ' + INK + ';background:#fff;box-sizing:border-box}'
+ 'html.m3 .m3-bn[data-st="ok"]{background:#8ef0a4}html.m3 .m3-bn[data-st="ok"] i{background:#2fbf5b url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 24 24\' fill=\'none\' stroke=\'%23fff\' stroke-width=\'3.4\' stroke-linecap=\'round\' stroke-linejoin=\'round\'%3E%3Cpath d=\'M6.5 12.5l3.5 3.5 7.5-8\'/%3E%3C/svg%3E") center/100% no-repeat}'
+ 'html.m3 .m3-bn[data-st="sync"] i{border-color:' + BLUE + ';border-top-color:transparent;animation:m3turn .9s linear infinite}@keyframes m3turn{to{transform:rotate(360deg)}}'
+ 'html.m3 .m3-bn[data-st="one"] i{background:' + BLUE + ';box-shadow:inset 0 0 0 4px #fff}'
+ 'html.m3.m3s2 .m3-s{display:none}html.m3 .m3-grid li.empty{display:none}'
+ 'html.m3 .m3-grid li.take{padding:6px 4px 8px;align-items:center;text-align:center;border-radius:18px}html.m3 .m3-grid li.take .st{display:none}'
+ 'html.m3 .m3-grid li.take .name{font:400 16px/1.1 var(--display);letter-spacing:.01em}html.m3 .m3-du{display:block;margin-top:2px;font:700 12.5px/1.1 var(--body);color:#fff;text-shadow:0 1px 2px rgba(0,0,0,.8);font-variant-numeric:tabular-nums}'
+ 'html.m3 .m3-grid li.take .ctl{position:absolute;z-index:2;top:0;right:0;width:auto;margin:0;gap:0}html.m3 .m3-grid li.take .ctl .btn:not(:last-child){display:none !important}'
+ 'html.m3 .m3-grid li.take .ctl .btn{display:grid;place-items:center;width:44px;height:44px;min-width:0;min-height:0;margin:0;padding:0;border:0 !important;background:none !important;box-shadow:none !important;color:transparent;font-size:0}'
+ 'html.m3 .m3-grid li.take .ctl .btn::before{content:"";width:26px;height:26px;border-radius:50%;border:2.5px solid ' + INK + ';background:#fff url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 24 24\' fill=\'none\' stroke=\'%230a0d14\' stroke-width=\'3.6\' stroke-linecap=\'round\'%3E%3Cpath d=\'M7.5 7.5l9 9M16.5 7.5l-9 9\'/%3E%3C/svg%3E") center/78% no-repeat;box-sizing:border-box}'
+ 'html.m3 .m3-grid li.take[data-pend="1"] .m3-th{opacity:.55}html.m3 .m3-grid li.take[data-pend="1"]::before{content:"";position:absolute;z-index:1;left:50%;top:38%;width:30px;height:30px;margin:-15px 0 0 -15px;border-radius:50%;border:4px solid #fff;border-top-color:transparent;animation:m3turn .9s linear infinite}'
+ 'html.m3 .m3-add,html.m3 .m3-ph{aspect-ratio:9/16;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;margin:0;padding:0;border:3px dashed ' + INK + ' !important;border-radius:18px;background:rgba(214,236,255,.92) !important;box-shadow:none !important;cursor:pointer;min-height:0}'
+ 'html.m3 .m3-ph{order:7}html.m3 .m3-ph[hidden]{display:none}.m3-ph{display:none}html.m3 .m3-add::before,html.m3 .m3-ph::before{content:"+";font:400 44px/.8 var(--display);color:' + BLUE + '}'
+ 'html.m3 .m3-add::after,html.m3 .m3-ph::after{content:attr(data-opt);font:800 13px/1 var(--body);color:' + INK + '}html.m3 .m3-add{background:rgba(190,214,236,.92) !important}html.m3 .m3-goal .m3-bn small{display:block;margin-top:3px;font:600 0.86em/1.25 var(--body);color:#3d4a63}html.m3 .m3-add:active,html.m3 .m3-ph:active{transform:scale(.97)}'
+ 'html.m3.m3s2:not(.m3cam) body > #takeChoices:not([hidden]){display:flex;gap:10px;bottom:calc(max(16px,env(safe-area-inset-bottom,0px)) + 78px)}'
+ 'html.m3 #recOpen,html.m3 .m3-gal{flex:1 1 0;display:flex;align-items:center;justify-content:center;gap:9px;box-sizing:border-box;width:auto;min-width:0;min-height:54px;margin:0;padding:0 8px;border:3px solid ' + INK + ' !important;border-radius:18px;background:#fff !important;box-shadow:0 5px 0 ' + INK + ' !important;color:' + INK + ';font:400 clamp(15px,4.6vw,18px)/1 var(--display);cursor:pointer}'
+ '.m3-gal{display:none}html.m3 #recOpen:active,html.m3 .m3-gal:active{transform:translateY(3px);box-shadow:0 2px 0 ' + INK + ' !important}'
+ 'html.m3 #recOpen .m3-rl{font:inherit;color:' + INK + ' !important;-webkit-text-stroke:0 !important}html.m3 #recOpen .m3-rl::before{display:none}'
+ 'html.m3 #recOpen::before,html.m3 .m3-gal::before{content:"";flex:none;width:26px;height:26px;background:url(\"data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 24 24\' fill=\'none\' stroke=\'%230a0d14\' stroke-width=\'2.4\' stroke-linecap=\'round\' stroke-linejoin=\'round\'%3E%3Cpath d=\'M3 8.5h3.5l1.8-2.5h7.4l1.8 2.5H21v10.5H3z\'/%3E%3Ccircle cx=\'12\' cy=\'13.5\' r=\'3.3\'/%3E%3C/svg%3E\") center/contain no-repeat}html.m3 .m3-gal::before{background-image:url(\"data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 24 24\' fill=\'none\' stroke=\'%230a0d14\' stroke-width=\'2.4\' stroke-linecap=\'round\' stroke-linejoin=\'round\'%3E%3Crect x=\'3\' y=\'4.5\' width=\'18\' height=\'15\' rx=\'3\'/%3E%3Ccircle cx=\'8.5\' cy=\'10\' r=\'1.6\'/%3E%3Cpath d=\'M4 17.5l5-4.5 3.5 3 3-2.5 4.5 4\'/%3E%3C/svg%3E\")}'
+ 'html.m3 #recOpen.m3-main{background:#fff !important}'
+ 'html.m3.m3s2 #next2,html.m3 #expFab .expbar-go{display:flex;align-items:center;justify-content:center;gap:10px;background:#ffd23f;color:' + INK + ';font-size:22px}'
+ 'html.m3.m3s2 #next2:not(:disabled)::after{display:block !important;content:"";position:static;flex:none;width:24px;height:24px;margin:0;border:0;border-radius:0;transform:none;opacity:1;animation:none;background:url(\"data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 24 24\' fill=\'none\' stroke=\'%230a0d14\' stroke-width=\'2.4\' stroke-linecap=\'round\' stroke-linejoin=\'round\'%3E%3Cpath d=\'M4 12h15M13 6l6 6-6 6\' stroke-width=\'3\'/%3E%3C/svg%3E\") center/contain no-repeat}'
+ 'html.m3.m3s2 #next2:disabled{background:#d6ecff;color:#5b6884;font-size:22px;box-shadow:0 6px 0 #5b6884;border-color:#5b6884}'
+ 'html.m3.m3s2 .wrap{padding-bottom:210px}html.m3.m3s2 .m3-fade{height:196px}'
/* the edit: nothing but the preview, the shots, the tools and the export on one screen */
+ 'html.m3.m3s4 #p4 .row:has(> #verLbl){display:none !important}html.m3.m3s4 #tlZoom{display:none !important}'
+ 'html.m3.m3s4 #view{max-height:clamp(24svh,calc(100svh - 404px),56svh)}html.m3.m3s4:has(#status:not(:empty)) #view{max-height:clamp(24svh,calc(100svh - 502px),54svh)}html.m3.m3s4 #work{row-gap:8px}'
+ 'html.m3.m3s4 #work{row-gap:12px}html.m3 .m3-tools{margin:10px -4px 0;padding:2px 4px 6px}html.m3.m3s4 .m3-tools{margin-bottom:136px}html.m3 .m3-tools button{flex:1 1 0;min-width:0;gap:5px;font-size:12.5px}'
+ 'html.m3 .m3-tools i svg{width:27px;height:27px;fill:none;stroke:' + INK + ';stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}html.m3 .m3-tools button[aria-expanded="true"] i svg{stroke:#fff}'
+ 'html.m3 #recOpen{flex-direction:row;flex-wrap:nowrap}html.m3 #recOpen::before,html.m3 #recOpen::after{position:static;transform:none;opacity:1;animation:none;border:0;border-radius:0;margin:0}html.m3 #recOpen::after{display:none !important}'
/* the banner says where the takes are: the news line of the top stays for the other steps; the edit keeps the screen for the video */
+ 'html.m3.m3s2 #status,html.m3.m3s2 #wSteps{display:none !important}html.m3.m3s4 #wsSlot4,html.m3.m3s4 #lyState{display:none !important}'
/* the guide's bubble before the first take: shorter places, so the whole screen stays in sight */
+ 'html.m3 #p2 > .card:has(.m3-tip) .m3-ph,html.m3 #p2 > .card:has(.m3-tip) .m3-add{aspect-ratio:1/1.2}'
/* a small phone: the takes never go under the two buttons */
+ 'html.m3 .m3-grid li.take,html.m3 .m3-ph,html.m3 .m3-add{max-height:max(112px,calc(100svh - 436px - var(--bnx,0px)))}'
  // (23/12) the bubble with a second line or its button is taller: the cards give the room back, never under the two buttons
+ 'html.m3 #p2:has(.m3-bn small){--bnx:58px}html.m3 #p2:has(.m3-bn[data-st="warn"]){--bnx:74px}'
/* (lot 3, screen 9) the export: one line under the bar (« About 12 s left · Keep Stalak open »), the 4 short steps */
+ 'html.m3 #expScreen .expstay{display:none}html.m3 #expScreen .expeta{margin:10px 0 0;font:700 15px/1.3 var(--body)}html.m3 #expScreen .xsteps li{font-size:15.5px}'
/* (lot 4, screens 2 and 3) the song step of the guided journey: « Pick your best part » (23/12: the length is on the buttons), 15 / 30 / 60 s (no « Chorus » button:
   the chorus is where the 15 s start by themselves), the play button and the place of the passage, « Change song », a yellow
   « Use this part » */
+ 'html.gd.m3 #segQuick button[data-q="ref"]{display:none}html.gd.m3.m3s1 #status{display:none !important}'
+ 'html.m3 .m3-lis{order:3;display:flex;align-items:center;justify-content:space-between;gap:10px;margin:12px 0 2px}html.m3 .m3-lis[hidden]{display:none}'
+ 'html.m3 .m3-lis button{display:flex;align-items:center;gap:10px;min-height:48px;margin:0;padding:0;border:0;background:none;box-shadow:none;color:' + INK + ';font:800 15.5px/1.15 var(--body);text-align:left;cursor:pointer}'
+ 'html.m3 .m3-lis button i{flex:none;display:grid;place-items:center;width:46px;height:46px;border-radius:50%;background:' + INK + '}html.m3 .m3-lis button i svg{width:22px;height:22px;fill:#fff}html.m3 .m3-lis button:active i{transform:scale(.94)}'
+ 'html.m3 .m3-lis #wPart{margin:0;font:800 14.5px/1.2 var(--body);color:' + BLUE + ';text-align:right;white-space:nowrap}'
+ 'html.gd.m3.m3song #songDrop strong{color:#0a2350 !important}'
+ 'html.gd.m3.m3s1 #next1{background:#ffd23f;color:' + INK + ';font-size:22px}'
/* (7/12 14 h, owner) a colour on each tool of the edit */
+ 'html.m3 .m3-tools button[data-tool="cuts"] i{background:#ffc9dc}html.m3 .m3-tools button[data-tool="fx"] i{background:#ffd9a8}html.m3 .m3-tools button[data-tool="filt"] i{background:#ffe27a}'
+ 'html.m3 .m3-tools button[data-tool="ly"] i{background:#b9f0cb}html.m3 .m3-tools button[data-tool="mix"] i{background:#a9d6ff}html.m3 .m3-tools button[data-tool="fmt"] i{background:#d9c4ff}'
+ 'html.m3 .m3-tools button[aria-expanded="true"] i{background:' + BLUE + '}'
/* (23/12, audit n° 1 and 2) the bubble that names a doubtful video, the line under « ready », the big « Listen » over the preview */
+ 'html.m3 .m3-goal .m3-bn[data-st="warn"]{flex-wrap:wrap;row-gap:9px;background:#fff}html.m3 .m3-bn[data-st="warn"] > span{flex:1 1 0;min-width:0}html.m3 .m3-bn[data-st="warn"] i{display:grid;place-items:center;background:#ffd23f}html.m3 .m3-bn[data-st="warn"] i::before{content:"!";font:800 14px/1 var(--body);font-style:normal;color:' + INK + '}'
+ 'html.m3 .m3-sw{flex:1 0 100%;min-height:44px;margin:0;padding:6px 12px;border:2.5px solid ' + INK + ';border-radius:13px;background:' + BLUE + ';color:#fff;box-shadow:0 3px 0 ' + INK + ';font:700 15px/1.15 var(--body);cursor:pointer}html.m3 .m3-sw[hidden]{display:none}html.m3 .m3-sw:active{transform:translateY(2px);box-shadow:0 1px 0 ' + INK + '}'
+ '.m3-rdy small{display:block;margin-top:2px;font:700 13.5px/1.25 var(--body);color:#fff;-webkit-text-stroke:3px ' + INK + ';paint-order:stroke fill}'
// (n° 2) the preview as big as the screen allows, the timeline, the 5 tools with their names and « Export my video » all in sight.
// Screens of 600 px and less have their own rules (n° 14)
+ '@media (min-height:601px){html.m3.m3s4 .m3-rdy{margin:-18px 0 7px}html.m3.m3s4 #tl{height:66px}html.m3.m3s4 .m3-tools{margin-top:5px;padding-bottom:0}html.m3.m3s4 .m3-tools button{gap:3px}html.m3.m3s4 .m3-tools i{width:46px;height:46px;border-radius:15px}html.m3.m3s4 #work{row-gap:6px}'
+   'html.m3.m3s4 #view{max-height:clamp(24svh,calc(100svh - var(--pvrest,360px)),66svh)}html.m3.m3s4 .stage:has(.m3-rdy.two){--pvrest:380px}html.m3.m3s4:has(#status:not(:empty)) #view{max-height:clamp(24svh,calc(100svh - 470px),58svh)}}'
+ 'html.m3.m3s4 .m3-play.hear,html.m3.m3s4.m3playing .m3-play.hear{display:flex;align-items:center;gap:10px;width:auto;height:64px;padding:0 24px 0 18px;border-radius:22px;background:#ffd23f;color:' + INK + ';opacity:1;white-space:nowrap;font:400 21px/1 var(--display)}.m3-play.hear svg{width:30px;height:30px}.m3-play.hear .w{fill:none;stroke:' + INK + ';stroke-width:2.4;stroke-linecap:round}'
+ '@media (prefers-reduced-motion:reduce){html.m3 .m3-bn[data-st="sync"] i,html.m3 .m3-grid li.take[data-pend="1"]::before{animation:none}}'
/* (23/12, audit mobile n° 6) a song, no video yet (html.m3zero): the two ways one under the other, each with its line, then « Keep my song for later » */
+ '.m3-later{display:none}html.m3.m3s2.m3zero #next2{display:none !important}'
+ 'html.m3.m3s2.m3zero .m3-later{display:block;width:100%;min-height:48px;margin:0;padding:0 12px;border:0;background:none;box-shadow:none;color:' + INK + ';cursor:pointer}html.m3 .m3-later b{font:800 15.5px/1.2 var(--body);text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:4px}html.m3 .m3-later:active{opacity:.6}'
+ 'html.m3.m3s2.m3zero:not(.m3cam) body > #takeChoices:not([hidden]){flex-direction:column;gap:12px;bottom:calc(max(16px,env(safe-area-inset-bottom,0px)) + 58px)}'
+ 'html.m3.m3zero #recOpen,html.m3.m3zero .m3-gal{flex:none;justify-content:flex-start;gap:14px;min-height:66px;padding:7px 16px;text-align:left;font-size:19px}html.m3.m3zero #recOpen{background:#ffd23f !important}'
+ 'html.m3.m3zero #recOpen::before,html.m3.m3zero .m3-gal::before{width:32px;height:32px}'
+ 'html.m3 #recOpen .m3-rl small,html.m3 .m3-gal small{display:block;margin-top:5px;font:600 13.5px/1.2 var(--body);color:' + INK + '}'
+ 'html.m3.m3s2.m3zero .wrap{padding-bottom:236px}html.m3.m3s2.m3zero .m3-fade{height:246px}'
+ 'html.m3.m3zero .m3-grid :is(.m3-ph,.m3-add){width:100%;box-sizing:border-box;aspect-ratio:auto;height:clamp(96px,calc(100svh - 556px),190px);max-height:none}'
+ '.m3-keep{position:fixed;inset:0;z-index:300;display:none}.m3-keep.on{display:block}.m3-keep .kv{position:absolute;inset:0;background:rgba(10,13,20,.55);animation:m3fade .2s ease-out both}'
+ '.m3-keep .ks{position:absolute;left:0;right:0;bottom:0;max-height:94svh;overflow:auto;box-sizing:border-box;padding:18px 20px calc(14px + env(safe-area-inset-bottom,0px));border-top:3.5px solid ' + INK + ';border-radius:28px 28px 0 0;background:#fff;color:' + INK + ';text-align:center;animation:m3up .28s cubic-bezier(.165,.84,.44,1) both}'
+ '.m3-keep i{display:block;width:92px;height:104px;margin:0 auto 8px;background:url(/img/mascot-pouce.webp) center bottom/contain no-repeat}.m3-keep h2{margin:0;font:400 27px/1.1 var(--display);color:' + INK + ';text-shadow:none;text-wrap:balance}'
+ '.m3-keep p{margin:10px 0 0;font:600 15.5px/1.4 var(--body);color:' + INK + ';text-wrap:pretty;overflow-wrap:anywhere}.m3-keep p:empty{display:none}.m3-keep .k3{padding:9px 12px;border-radius:14px;background:#fff5cf;font-size:14px}'
+ '.m3-keep .kg{display:block;width:100%;min-height:60px;margin:18px 0 0;border:3.5px solid ' + INK + ';border-radius:20px;background:#ffd23f;color:' + INK + ';font:400 22px/1 var(--display);box-shadow:0 6px 0 ' + INK + ';cursor:pointer}.m3-keep .kg:active{transform:translateY(4px);box-shadow:0 2px 0 ' + INK + '}'
+ '.m3-keep .kn{display:block;width:100%;min-height:48px;margin:12px 0 0;border:0;background:none;color:' + INK + ';font:800 15.5px/1.2 var(--body);text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:4px;cursor:pointer}.m3-keep .kn[hidden]{display:none}'
+ '@media (prefers-reduced-motion:reduce){.m3-keep .kv,.m3-keep .ks{animation:none}}'
/* (23/12, audit mobile n° 15) nothing smaller than 44 points to touch: « Change song », the box « Auto best take », the ✕ of a sheet */
+ 'html.m3 .m3-tip.m3-gx:not(.m3-nudge){padding-right:16px}html.m3.m3song #songDrop{display:flex;align-items:center;justify-content:center;box-sizing:border-box;min-height:48px;padding:10px 0 4px}'
+ 'html.m3 .m3-sheet .chk.best{display:flex;align-items:center;gap:0 12px;min-height:48px;padding:4px 0;font:700 15.5px/1.25 var(--body)}html.m3 .m3-sheet .chk.best input{flex:none;width:28px;height:28px;margin:0}html.m3 .m3-sheet .chk.best .best-why{margin:0 0 0 40px}'
+ 'html.m3.m3s4 #cutBar .m3-shx,html.m3.m3s4 #fxBar .m3-shx{width:44px !important;height:44px !important}'
/* (23/12, audit mobile n° 14) the smallest iPhones (SE: 375 × 553 in Safari, 320 × 568 full screen): each step on one screen. No « Step
   1 of 3 » (the bar at the top says it), tighter bar and gaps; the song step shows « Listen » and « Change song » above the button;
   the edit gives the room to the preview (1.5 times bigger). */
+ '@media (max-height:600px){html.m3 .m3-bar{padding-top:max(5px,env(safe-area-inset-top,0px));padding-bottom:6px}html.m3.m3s1 .wrap,html.m3.m3s2 .wrap,html.m3.m3s3 .wrap,html.m3.m3s4 .wrap{padding-top:calc(34px + env(safe-area-inset-top,0px))}'
+ 'html.m3 .m3-head .m3-k{display:none}html.m3 .m3-head,html.m3.m3s1.m3song .m3-head{margin:0 2px 8px}html.m3 .m3-head .m3-h{margin:0;font-size:24px}html.m3 .m3-head .m3-s{margin-top:5px;font-size:13.5px;line-height:1.3}'
+ 'html.m3 #next1,html.m3 #next2,html.m3 #next3,html.m3 #expFab .expbar-go{min-height:54px}html.m3 .m3-nav,html.m3 #expFab{bottom:max(12px,env(safe-area-inset-bottom,0px))}'
+ 'html.m3.m3s1 .m3-head:has(~ .m3-tip) .m3-s{display:none}html.m3.m3s1 #p1 > .card{padding-top:0;padding-bottom:0;gap:0}html.m3 #p1 .m3-tip{margin:10px 0 4px;padding-left:4px}html.m3 #p1 .m3-tip i{width:42px;height:50px}html.m3 #p1 .m3-tip p{margin-bottom:8px;padding:7px 28px 7px 12px;border-radius:18px;font-size:14.5px;box-shadow:0 3px 0 ' + INK + '}'
+ 'html.m3 #songBox:not([hidden]){margin-top:8px;padding-top:0;padding-bottom:8px}html.m3 #segQuick{margin-top:10px}html.m3 #segQuick button{min-height:44px}html.m3 #songBox .wavebox{margin-top:14px}html.m3 canvas#wave{height:74px}html.m3 .m3-lis{margin:14px 0 0;gap:6px}html.m3 .m3-lis button{font-size:14.5px;gap:8px}html.m3 .m3-lis button i{width:44px;height:44px}html.m3 .m3-lis #wPart{font-size:13px;letter-spacing:-.01em}html.m3.m3song #songDrop{margin:0;padding:4px 0 0;min-height:44px}'
+ 'html.m3 .m3-grid :is(li.take,.m3-ph,.m3-add){width:100%;box-sizing:border-box;aspect-ratio:auto;height:max(112px,calc(100svh - 390px));max-height:none !important}html.m3.m3s2 #p2 > .card{padding-top:0}html.m3 #p2 > .card{gap:0}html.m3 .m3-goal{margin:0 0 8px !important}html.m3 .m3-grid{margin-top:0;gap:8px}'
+ 'html.m3 .m3-grid:has(li.take ~ li.take ~ li.take) :is(li.take,.m3-ph,.m3-add){height:max(96px,calc((100svh - 348px)/2))}'
+ 'html.m3.m3s2:not(.m3cam):not(.m3zero) body > #takeChoices:not([hidden]){bottom:calc(max(12px,env(safe-area-inset-bottom,0px)) + 70px)}html.m3.m3s2:not(.m3zero) #recOpen,html.m3.m3s2:not(.m3zero) .m3-gal{min-height:50px}'
+ 'html.m3.m3s2.m3zero:not(.m3cam) body > #takeChoices:not([hidden]){gap:10px;bottom:calc(max(10px,env(safe-area-inset-bottom,0px)) + 50px)}html.m3.m3zero #recOpen,html.m3.m3zero .m3-gal{min-height:60px;padding:5px 14px;font-size:18px}html.m3 #recOpen .m3-rl small,html.m3 .m3-gal small{margin-top:3px;font-size:12.5px}html.m3.m3zero .m3-later{min-height:44px}'
+ 'html.m3.m3zero .m3-grid :is(.m3-ph,.m3-add){height:max(96px,calc(100svh - 432px))}'
+ 'html.m3.m3s4 #view,html.m3.m3s4:has(#status:not(:empty)) #view{max-height:clamp(24svh,calc(100svh - 318px),56svh) !important}html.m3.m3s4 #work{row-gap:8px !important}html.m3.m3s4 .tl{height:64px}html.m3 .m3-tools{margin-top:6px;padding-top:0}.m3-tools i{width:44px;height:44px;border-radius:14px}html.m3 .m3-tools button{gap:3px;font-size:12px}html.m3 #expFab{gap:4px}'
+ '.m3-keep i{width:74px;height:84px}}';
var built = false, on = false, moved = [], bar, head, fade, tip, lyBox, tools, scrim, sheets = {}, rdy = null, lq = null, lqView = 'a', lqSel = -1, lqPoll = 0, cur = 0, playB, fsB, fs, fsAt = null, fsRaf = 0, fsDrag = null, fsHide = 0, cam, stack, pill, cprog, ctimer, grid, addL, more, phs = [], galL, laterB, keepB;
/* a control moved somewhere else on a phone; put back where it was when the page becomes a computer's */
function move(node, into, before){ if (!node) return; moved.push([node, node.parentNode, node.nextSibling]); if (before) into.insertBefore(node, before); else into.appendChild(node); }
function moveBack(){ for (var i = moved.length - 1; i >= 0; i--){ var m = moved[i]; try { m[1].insertBefore(m[0], m[2] && m[2].parentNode === m[1] ? m[2] : null); } catch(e){} } moved = []; }
/* a label and its control in the grid of the Montage step (span.label just before) */
function pair(sel, into, before){ var c = $(sel); if (!c) return; var l = c.previousElementSibling; if (l && l.classList.contains('label')) move(l, into, before); move(c, into, before); }

function build(){
  if (built) return; built = true;
  var st = el('style'); st.textContent = CSS + CSS_SC; D.head.appendChild(st);
  // the top bar
  bar = el('div', 'm3-bar'); bar.setAttribute('role', 'navigation');
  bar.innerHTML = '<button type="button" class="m3-rd m3-back">' + SVG_BACK + '</button><ol class="m3-segs"><li></li><li></li><li></li><li></li></ol><button type="button" class="m3-rd m3-cube"></button>';
  D.body.appendChild(bar);
  $('.m3-back', bar).onclick = backTap;
  $('.m3-cube', bar).onclick = function(){ var h = $('#helpBtn'); if (h) h.click(); };
  head = el('div', 'm3-head', '<p class="m3-k"></p><h1 class="m3-h"></h1><p class="m3-s"></p>');
  { var stg = $('#work .stage'); if (stg){ rdy = el('p', 'm3-rdy'); rdy.textContent = t('rdy'); stg.insertBefore(rdy, stg.firstChild); }
    var ec = $('#expRow'); ec = ec && ec.closest('.card'); if (ec) ec.classList.add('m3-expc'); }
  fade = el('div', 'm3-fade'); D.body.appendChild(fade);
  tip = el('div', 'm3-tip', '<i aria-hidden="true"></i><p><span></span>' + '<button type="button" class="gd-x"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M7 7l10 10M17 7L7 17"/></svg></button>' + '</p>'); gdX(tip);
  // 1. the settings of the passage and the beat, in a fold under the song
  more = el('details', 'm3-more', '<summary></summary>');
  var box = $('#songBox'); if (box) box.parentNode.insertBefore(more, box.nextSibling);
  // 2. the takes as a grid of pictures, with « + »
  grid = el('div', 'm3-grid'); var tl = $('#takeList'); if (tl) tl.parentNode.insertBefore(grid, tl);
  addL = $('#takeChoices label.drop[for="takeFiles"]');
  var ro = $('#recOpen'); if (ro && !$('.m3-rl', ro)) ro.appendChild(el('span', 'm3-rl'));
  // (7/12, Sprint conversion) 3 places in sight (the 3rd, and any after, « Optional »), and « My gallery » beside « Film now »
  phs = [0, 1].map(function(){ var l = el('label', 'm3-ph'); l.htmlFor = 'takeFiles'; grid.appendChild(l); return l; });
  galL = el('label', 'm3-gal', '<span></span>'); galL.htmlFor = 'takeFiles'; var tc = $('#takeChoices'); if (tc) tc.appendChild(galL);
  if (E.keep && $('#next2')){ laterB = el('button', 'm3-later', '<b></b>'); laterB.type = 'button'; laterB.onclick = keepOpen; $('#next2').parentNode.appendChild(laterB); }
  // the camera's own screen: progress of the song, close, take number, timer, the stack of takes
  cam = el('div', 'm3-cam', '<div class="m3-cp"><i></i></div><button type="button" class="m3-cb m3-cx">' + SVG_X + '</button><div class="m3-pill" aria-live="polite"></div>'
    + '<button type="button" class="m3-cb m3-ct"></button><button type="button" class="m3-stack"><b></b></button>');
  var rp = $('#recPanel'); if (rp) rp.appendChild(cam);
  cprog = $('.m3-cp i', cam); pill = $('.m3-pill', cam); ctimer = $('.m3-ct', cam); stack = $('.m3-stack', cam);
  cdots = el('div', 'm3-dots m3-cdots'); cdots.setAttribute('aria-hidden', 'true'); pill.parentNode.insertBefore(cdots, pill.nextSibling);
  $('.m3-cx', cam).onclick = stack.onclick = function(){ var c = $('#recClose'); if (c) c.click(); };
  ctimer.onclick = function(){ var v = E.timer(), n = v === 0 ? 3 : v === 3 ? 5 : 0; E.timerSet(n); camUi(); };
  // 3. the three choices of lyrics
  lyBox = el('div', 'm3-ly', '<button type="button" data-m="auto"><i aria-hidden="true">✨</i><span><b></b><small></small></span><em hidden>PRO</em></button>'
    + '<button type="button" data-m="paste"><i aria-hidden="true">📝</i><span><b></b><small></small></span></button>'
    + '<button type="button" data-m="none"><i aria-hidden="true">🚫</i><span><b></b><small></small></span></button>');
  var lm = $('#lyrMode'); if (lm) lm.parentNode.insertBefore(lyBox, lm);
  $$('button', lyBox).forEach(function(b){ b.onclick = function(){ var o = $('#lyrMode button[data-mode="' + b.dataset.m + '"]'); if (o) o.click(); lyUi(); }; });
  // 4. the play button over the preview, the 6 tools and their sheets
  var stage = $('#work .stage'); if (stage){ playB = el('button', 'm3-play'); playB.type = 'button'; stage.appendChild(playB); playB.onclick = function(){ if (E.muted && E.muted()){ E.hear(); return; } var p = $('#playBtn'); if (p) p.click(); };
    fsB = el('button', 'm3-fsb', SVG_FS); fsB.type = 'button'; stage.appendChild(fsB); fsB.onclick = function(){ fsOpen(); };
    var vw = $('#view'); if (vw && W.ResizeObserver) new ResizeObserver(pvPos).observe(vw); W.addEventListener('resize', pvPos); }
  fsBuild();
  tools = el('div', 'm3-tools'); tools.setAttribute('role', 'toolbar');
  var TI = { cuts: '<circle cx="6.5" cy="7" r="2.8"/><circle cx="6.5" cy="17" r="2.8"/><path d="M8.8 8.6L20 16.5M8.8 15.4L20 7.5"/>',
    fx: '<path d="M13.5 3L5.5 13.5h5.5l-1 7.5 8.5-11h-5.5z"/>',
    filt: '<path d="M12 3.5c-5 0-8.5 3.6-8.5 8.3 0 4.7 3.8 8.7 8.5 8.7 1.5 0 2.3-.9 2.3-2 0-1.3-.9-1.7-.9-2.8 0-1 .8-1.7 1.9-1.7h1.7c2.2 0 4-1.6 4-4 0-3.7-4-6.5-9-6.5z"/><circle cx="8" cy="10.5" r="1.1"/><circle cx="12" cy="8" r="1.1"/><circle cx="16" cy="10" r="1.1"/>',
    ly: '<path d="M5.5 5h13a2.5 2.5 0 0 1 2.5 2.5v7a2.5 2.5 0 0 1-2.5 2.5H11l-4.5 3.5V17H5.5A2.5 2.5 0 0 1 3 14.5v-7A2.5 2.5 0 0 1 5.5 5z"/><path d="M8 11h.01M12 11h.01M16 11h.01"/>',
    mix: '<path d="M4 9a7 7 0 0 1 12.5-2.5L19 9M20 15a7 7 0 0 1-12.5 2.5L5 15"/><path d="M19 4.5V9h-4.5M5 19.5V15h4.5"/>',
    fmt: '<rect x="7" y="3" width="10" height="18" rx="2.5"/><path d="M10.5 6.5h3"/>' };
  [['cuts', '✂️'], ['fx', '⚡'], ['filt', '🎨'], ['ly', '💬'], ['mix', '🔀'], ['fmt', '📐']].forEach(function(x){
    x[1] = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + TI[x[0]] + '</svg>';
    var b = el('button', null, '<i aria-hidden="true">' + x[1] + '</i><span></span>'); b.type = 'button'; b.dataset.tool = x[0];
    if (x[0] !== 'mix'){ b.setAttribute('aria-expanded', 'false'); b.setAttribute('aria-controls', 'm3Sh_' + x[0]); }
    b.onclick = function(){ if (x[0] === 'mix'){ var s = $('#shuffleBtn'); if (s) s.click(); return; } sheet(cur === x[0] ? 0 : x[0]); };
    tools.appendChild(b);
  });
  var tlw = $('#p4 .tlwrap'), th = $('#tlHint'); if (th) th.parentNode.insertBefore(tools, th); else if (tlw) tlw.parentNode.insertBefore(tools, tlw.nextSibling);
  // (25/11) « Stalak monte ta vidéo » under the tools at the Montage step: while it shows, the preview, the shots and the tools stay
  // where they are (nothing pushed down)
  var ws4 = $('#wsSlot4'); if (ws4) move(ws4, tools.parentNode, tools.nextSibling);
  scrim = el('div', 'm3-scrim'); scrim.onclick = function(){ sheet(0); }; D.body.appendChild(scrim);
  // the sheet of a shot / an effect (step 4): a veil, a ✕, slid down to close
  var veil = el('div', 'm3-cutveil'); veil.onclick = function(){ E.desel(); }; D.body.appendChild(veil);
  ['#cutBar', '#fxBar'].forEach(function(q){ var b = $(q); if (!b) return;
    var x = el('button', 'm3-shx'); x.type = 'button'; x.textContent = '✕'; x.onclick = function(){ E.desel(); }; b.appendChild(x);
    var y0 = null; b.addEventListener('pointerdown', function(e){ if (e.target.closest('button')) return; y0 = e.clientY; });
    b.addEventListener('pointermove', function(e){ if (y0 == null) return; var d = Math.max(0, e.clientY - y0); b.style.transform = d ? 'translateY(' + d + 'px)' : ''; });
    var up = function(e){ if (y0 == null) return; var d = e.clientY - y0; y0 = null; b.style.transform = ''; if (d > 60) E.desel(); };
    b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up);
    new MutationObserver(cutUi).observe(b, { attributes: true, attributeFilter: ['hidden'] });
  });
  tkBuild();
  ['cuts', 'fx', 'filt', 'ly', 'fmt'].forEach(function(k){
    var s = el('section', 'm3-sheet', '<div class="m3-sh"><h3></h3><button type="button" class="m3-rd">' + SVG_X + '</button></div><div class="m3-rows"></div>');
    s.id = 'm3Sh_' + k; s.setAttribute('role', 'dialog'); s.setAttribute('aria-modal', 'true'); $('.m3-rd', s).onclick = function(){ sheet(0); };
    D.body.appendChild(s); sheets[k] = s;
  });
  $('.m3-rows', sheets.fx).appendChild(el('p', 'm3-note m3-fxno'));
  lq = el('div', 'm3-lq', '<div class="m3-lq-a"><p class="m3-lq-h"></p><p class="m3-lq-p"></p><textarea class="m3-lq-t" rows="4" autocapitalize="sentences" spellcheck="false"></textarea><button type="button" class="m3-go m3-lq-ok"></button>'
    + '<button type="button" class="m3-lq-au"><span></span><em>PRO</em></button><button type="button" class="m3-lq-lk m3-lq-tp"></button></div>'
    + '<div class="m3-lq-b"><p class="m3-lq-on"><i aria-hidden="true">✓</i><span></span><button type="button" class="m3-lq-see"></button></p><p class="m3-lq-n"></p><ul class="m3-lq-l"></ul>'
    + '<div class="m3-lq-r"><button type="button" class="m3-lq-ch"></button><button type="button" class="m3-lq-rt"></button><button type="button" class="m3-lq-rm"></button></div></div>'
    + '<div class="m3-lq-c"><p class="m3-lq-th"></p><p class="m3-lq-now"></p><p class="m3-lq-nx"></p><button type="button" class="m3-lq-tap"></button><button type="button" class="m3-lq-lk m3-lq-stop"></button></div>'
    + '<p class="m3-lq-st" role="status"></p>');
  $('.m3-rows', sheets.ly).appendChild(lq);
  var lqSay = function(k, err){ var st = $('.m3-lq-st', lq); st.className = 'm3-lq-st' + (err ? ' err' : ''); st.textContent = k ? t(k) : ''; };
  var lqRun = function(busyKey, fn){ lqSay(busyKey); lq.classList.add('busy'); $$('button, textarea, input', lq).forEach(function(b){ b.disabled = true; });
    Promise.resolve().then(fn).then(function(r){ return r; }, function(){ return 'fail'; }).then(function(r){ lq.classList.remove('busy'); $$('button, textarea, input', lq).forEach(function(b){ b.disabled = false; });
      if (r === 'ok'){ lqView = 'b'; lqSel = -1; lqSay(''); lqUi(); E.lyShow(); } else { lqSay(r === 'fail' ? 'lqFail' : '', true); lqUi(); }
      if (r === 'lock') sheet(0); }); };
  // (7/12 night, owner: « le placement automatique ne marche pas bien, laisse seulement le calage avec le tap en principal »)
  // the main button places the lines by tapping; the placing by ear is no longer offered here
  $('.m3-lq-ok', lq).onclick = function(){ tapGo($('.m3-lq-t', lq).value.trim()); };
  $('.m3-lq-au', lq).onclick = function(){ if (!E.can('lyrics')){ E.lyAuto(); sheet(0); return; } lqRun('lqBusyA', function(){ return E.lyAuto(); }); };
  $('.m3-lq-ch', lq).onclick = function(){ lqView = 'a'; lqSay(''); lqUi(true); try { $('.m3-lq-t', lq).focus(); } catch(e){} };
  $('.m3-lq-rm', lq).onclick = function(){ E.lyOff(); lqView = 'a'; lqSay(''); lqUi(true); };
  $('.m3-lq-see', lq).onclick = function(){ E.lyShow(); };
  // by hand: the passage plays, one touch on the big button at the start of each line
  var tapGo = function(text){ if (!text){ lqSay('lqEmpty', true); return; } try { $('.m3-lq-t', lq).blur(); } catch(e){}
    if (!E.lyTapStart(text)){ lqSay('lqFail', true); return; } lqView = 'c'; lqSay(''); lqUi(); clearInterval(lqPoll);
    lqPoll = setInterval(function(){ var x = E.lyTapState(); if (x.on){ tapUi(x); return; } clearInterval(lqPoll); lqPoll = 0; var y = E.ly(); lqView = y.on ? 'b' : 'a'; lqSel = -1; lqSay(y.on ? '' : 'lqTapNo', !y.on); lqUi(true); if (y.on) E.lyShow(); }, 120); };
  var tapUi = function(x){ $('.m3-lq-now', lq).textContent = x.now || t('lqTapEnd'); $('.m3-lq-nx', lq).textContent = x.next ? t('lqTapNx', { x: x.next }) : ''; $('.m3-lq-tap', lq).disabled = !x.now; };
  $('.m3-lq-rt', lq).onclick = function(){ tapGo(E.ly().text); };
  var tapB = $('.m3-lq-tap', lq), hit = function(e){ e.preventDefault(); E.lyTap(); tapB.classList.remove('hit'); void tapB.offsetWidth; tapB.classList.add('hit'); tapUi(E.lyTapState()); };
  tapB.addEventListener('touchstart', hit, { passive: false }); tapB.addEventListener('mousedown', hit);
  $('.m3-lq-stop', lq).onclick = function(){ E.lyTapStop(); };
  // the lines: touch one to fix it (its words, a little earlier or later, listen, delete)
  $('.m3-lq-l', lq).addEventListener('click', function(e){ var b = e.target.closest('button'), li = e.target.closest('li'); if (!li) return; var i = +li.dataset.i;
    if (b && b.dataset.a === 'e'){ E.lyShift(i, -0.1); E.lyPlay(i); lqList(); return; }
    if (b && b.dataset.a === 'l'){ E.lyShift(i, 0.1); E.lyPlay(i); lqList(); return; }
    if (b && b.dataset.a === 'd'){ E.lyDel(i); lqSel = -1; if (!E.ly().on){ lqView = 'a'; lqUi(true); } else lqList(); return; }
    if (b && b.dataset.a === 'p'){ E.lyPlay(i); }
    if (lqSel !== i){ lqSel = i; $$('li', $('.m3-lq-l', lq)).forEach(function(x){ x.classList.toggle('sel', +x.dataset.i === i); }); } });
  $('.m3-lq-l', lq).addEventListener('input', function(e){ var li = e.target.closest('li'); if (li && e.target.tagName === 'INPUT') E.lyText(+li.dataset.i, e.target.value); });
  $('.m3-lq-l', lq).addEventListener('focusin', function(e){ var li = e.target.closest('li'); if (li && lqSel !== +li.dataset.i){ lqSel = +li.dataset.i; $$('li', $('.m3-lq-l', lq)).forEach(function(x){ x.classList.toggle('sel', x === li); }); } });
  // the keyboard of a phone covers the bottom of the screen: the panel is lifted just above it, as wide as the screen
  if (W.visualViewport){ var kb = function(){ var s = sheets.ly, vv = W.visualViewport; if (!s) return; var up = cur === 'ly' ? Math.max(0, W.innerHeight - vv.height - vv.offsetTop) : 0;
      s.style.bottom = up > 40 ? up + 'px' : ''; s.style.maxHeight = up > 40 ? Math.max(200, vv.height - 10) + 'px' : ''; };
    W.visualViewport.addEventListener('resize', kb); W.visualViewport.addEventListener('scroll', kb); }
  var eb = $('#expFab .expbar-go'); if (eb && !$('.m3-el', eb)) eb.appendChild(el('span', 'm3-el'));
  /* (2/12, docs/handoff/chef-exports-par-visite.md) on a phone, « Exporter ma vidéo » exports. Before, it only scrolled down to
     the computer's export card (under the analysis card, half hidden by the bottom of the screen) where a second button,
     black, had to be found: since the editor in 4 steps (24/11), 4 people in 10 who saw their edit never started the export.
     The same button as that card's (#exportBtn): Clip, Pro filters, the watermark and the 1 € offer stay exactly as they are. */
  D.addEventListener('click', function(e){
    if (!on || !e.target || !e.target.closest || !e.target.closest('#expFab .expbar-go')) return;
    var b = $('#exportBtn'); if (!b || b.disabled || E.exporting()) return;
    e.preventDefault(); e.stopPropagation(); b.click();
  }, true);
  // what changes by itself: the takes, the camera, the lyrics' screens, the play button, the time of a take
  var mo = new MutationObserver(function(){ if (on) refresh(); });
  ['#takeList', '#recPanel', '#lyEdit', '#tapZone', '#playBtn', '#recTime', '#songBox', '#fxSeg', '#expFab', '#recGo', '#segPlay'].forEach(function(s){ var n = $(s); if (n) mo.observe(n, { attributes: true, childList: true, characterData: true, subtree: s === '#takeList' || s === '#playBtn' || s === '#recTime' }); });
  D.addEventListener('keydown', function(e){ if (e.key === 'Escape' && fsAt){ e.stopPropagation(); fsClose(); return; } if (e.key === 'Escape' && cur){ e.stopPropagation(); sheet(0); } }, true);
}
/* the controls go to their phone places (and back to their own on a computer) */
var placed = false;
function place(){
  if (placed) return; placed = true;
  var box = $('#songBox'); if (box){ move($('.row', box), more); move($('#waveHint'), more); move($('#beatFix'), more); }
  move($('#takeList'), grid); if (addL){ move(addL, grid); addL.classList.add('m3-add'); }
  var R = function(k){ return $('.m3-rows', sheets[k]); };
  pair('#modeSeg', R('cuts')); pair('#paceSeg', R('cuts')); var best = $('label[for="bestChk"]'); if (best){ var bl = best.previousElementSibling; if (bl && bl.classList.contains('label')) move(bl, R('cuts')); move(best, R('cuts')); }
  pair('#brollSeg', R('cuts'));
  pair('#fxSeg', R('fx'), $('.m3-fxno', sheets.fx)); move($('#fxHint'), R('fx'), $('.m3-fxno', sheets.fx));
  pair('#fxsSeg', R('fx'), $('.m3-fxno', sheets.fx)); move($('#fxsHint'), R('fx'), $('.m3-fxno', sheets.fx));   // (28/12) the effects of a snippet
  move($('#filtBox'), R('filt'));
  move($('#lyStyle'), R('ly'));
  pair('#kindSeg4', R('fmt')); pair('#fmtSeg', R('fmt')); pair('#frameSeg', R('fmt')); pair('#badgeBox', R('fmt'));   // (2/12) the badge, at the Montage step
  // what stays at the bottom of the screen, and the camera, leave their step: a step glides in with a transform, which
  // would hold them inside it; each one is shown only with its step (html.m3s1…)
  [['#p1 > .nav', 1], ['#p2 > .nav', 2], ['#p3 > .nav', 3]].forEach(function(x){ var n = $(x[0]); if (n){ n.dataset.m3 = String(x[1]); n.classList.add('m3-nav'); move(n, D.body); } });
  move($('#takeChoices'), D.body); move($('#recPanel'), D.body); move($('#cutBar'), D.body); move($('#fxBar'), D.body);
}
function unplace(){ if (!placed) return; placed = false; moveBack(); if (addL) addL.classList.remove('m3-add'); $$('.m3-nav').forEach(function(n){ n.classList.remove('m3-nav'); }); }
function G(){ return !!(M.guide && M.guide()); }
function backTap(){ var s = E.step(); if (G() && s >= 3){ E.go(s === 3 ? 4 : 2); return; } if (s > 1) E.go(s - 1); else { var h = $('#homeBtn'); if (h) h.click(); } }

/* a sheet of the Montage step: k, or none (0) */
function cutUi(){
  var open = E.step() === 4 && [$('#cutBar'), $('#fxBar')].some(function(b){ return b && !b.hidden; });
  root.classList.toggle('m3cut', on && open);
  if (on && E.step() !== 4 && [$('#cutBar'), $('#fxBar')].some(function(b){ return b && !b.hidden; })) E.desel();
  var x = $('#cutBar .m3-shx'); if (x) x.setAttribute('aria-label', t('close'));
  var cb = $('#cutBar'); if (cb && cb.hidden){ cb.classList.remove('m3open'); tkKey = ''; } else tkUi();
}
/* ---- (3/12) the takes of a shot as big pictures (src/app.js cutThumbs, pickTake) ---- */
var tkBox, tkKey = '';
function tkBuild(){
  var cb = $('#cutBar'), info = $('#cutInfo'); if (!cb || !E.cut) return;
  tkBox = el('div', 'm3-tk', '<h3 class="m3-tkh"></h3><p class="m3-tkp"></p><div class="m3-tkl" role="group"></div>'
    + '<button type="button" class="m3-tkm" aria-expanded="false"><b></b><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6 9l6 6 6-6"/></svg></button>');
  cb.insertBefore(tkBox, info ? info.nextSibling : cb.firstChild);
  $('.m3-tkm', tkBox).onclick = function(){ var o = cb.classList.toggle('m3open'); this.setAttribute('aria-expanded', String(o)); };
  $('.m3-tkl', tkBox).addEventListener('click', function(e){
    var b = e.target.closest && e.target.closest('.m3-tki'); if (!b || b.classList.contains('off')) return;
    if (E.takePick(+b.dataset.i)) tkUi();
  });
  if (info) new MutationObserver(function(){ if (on) tkUi(); }).observe(info, { childList: true, characterData: true, subtree: true });
}
function sec(x){ var v = (Math.round(x * 10) / 10).toFixed(1); return M.lang() === 'fr' ? v.replace('.', ',') : v; }
function tkUi(){
  if (!tkBox || !on) return; var c = E.cut(); if (!c) return;
  $('.m3-tkh', tkBox).textContent = t('tkH', { n: c.plan, a: sec(c.a), b: sec(c.b) });
  $('.m3-tkp', tkBox).textContent = t('tkP'); $('.m3-tkm b', tkBox).textContent = t('tkMore');
  var list = $('.m3-tkl', tkBox), key = [c.plan, c.a.toFixed(2), c.b.toFixed(2), c.t.toFixed(2), c.takes.length, c.ar.toFixed(3)].join('|');
  if (key !== tkKey){
    tkKey = key; list.innerHTML = '';
    var cw = c.ar >= 1 ? 480 : 300, cvs = [];
    c.takes.forEach(function(x, i){
      var b = el('button', 'm3-tki', '<canvas></canvas><span></span><i aria-hidden="true">✓</i>'); b.type = 'button'; b.dataset.i = String(i);
      var cv = $('canvas', b); cv.width = cw; cv.height = Math.round(cw / c.ar); cvs.push(cv); list.appendChild(b);
    });
    if (E.cutThumbs) setTimeout(function(){ E.cutThumbs(cvs); }, 0);
  }
  $$('.m3-tki', list).forEach(function(b, i){ var x = c.takes[i]; if (!x) return;
    var name = t('take', { n: x.no }), sub = !x.ok ? t('tkOff') : x.used ? t('tkUsedW') : '';
    b.classList.toggle('used', x.used); b.classList.toggle('off', !x.ok); b.setAttribute('aria-pressed', String(x.used));
    b.setAttribute('aria-label', name + (sub ? ' · ' + sub : '')); $('span', b).innerHTML = esc(name) + (sub ? '<small>' + esc(sub) + '</small>' : '');
  });
  var used = $('.m3-tki.used', list); if (used && list.scrollWidth > list.clientWidth) try { used.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } catch(e){}
}
function sheet(k){
  if (k === 'filt' && E.filtThumbs) setTimeout(function(){ E.filtThumbs(); }, 0);   // (25/11) the thumbnails ready as the sheet opens
  var was = cur; cur = k;
  Object.keys(sheets).forEach(function(x){ sheets[x].classList.toggle('on', x === k); });
  scrim.classList.toggle('on', !!k);
  $$('button[data-tool]', tools).forEach(function(b){ if (b.dataset.tool !== 'mix') b.setAttribute('aria-expanded', String(b.dataset.tool === k)); });
  if (k === 'ly' && was !== 'ly' && lq){ lqView = E.ly && E.ly().on ? 'b' : 'a'; lqSel = -1; $('.m3-lq-st', lq).textContent = ''; lqUi(true); }
  if (was === 'ly' && k !== 'ly' && lqView === 'c' && E.lyTapStop) E.lyTapStop();
  if (k){ sheetUi(k); M.play(function(g){ return g.fromTo(sheets[k], { yPercent: 100 }, { yPercent: 0, duration: 0.28, ease: 'power3.out', clearProps: 'transform' }); }); try { $('.m3-rd', sheets[k]).focus({ preventScroll: true }); } catch(e){} }
  else if (was){ var b = $('button[data-tool="' + was + '"]', tools); try { b && b.focus({ preventScroll: true }); } catch(e){} }
}
function sheetUi(k){
  var s = sheets[k]; if (!s) return; $('h3', s).textContent = t(k);
  if (k === 'fx'){ var no = $('.m3-fxno', s); no.hidden = ['#fxSeg', '#fxsSeg'].some(function(q){ var n = $(q); return n && !n.hidden; }); no.textContent = t('fxNo'); }
  if (k === 'ly') lqUi();
}
/* the lyrics' panel, three views and never another screen (7/12 evening, owner: « l'ancien affichage ne doit plus être utilisé »):
   a · a box to paste the lines of the passage, « Done » (Stalak places them on the voice), or by hand, or written by Stalak (Pro);
   b · on the video: the lines, each one fixed by touching it, and the style under them;  c · by hand: one touch per line */
function lqTime(x){ var m = Math.floor(x / 60), sec = Math.floor(x % 60); return m + ':' + (sec < 10 ? '0' : '') + sec; }
function lqList(){
  var ul = $('.m3-lq-l', lq), L = E.lyLines(), keep = D.activeElement && D.activeElement.closest && D.activeElement.closest('.m3-lq-l') ? D.activeElement : null;
  if (keep && ul.children.length === L.length){ $$('li', ul).forEach(function(li, i){ $('.tm', li).textContent = L[i].t == null ? '–' : lqTime(L[i].t); }); return; }
  ul.innerHTML = L.map(function(l, i){ return '<li data-i="' + i + '"' + (i === lqSel ? ' class="sel"' : '') + '><div class="m3-lq-li"><button type="button" data-a="p" aria-label="' + t('lqPlay') + '">▶</button><input type="text" enterkeyhint="done" spellcheck="false" aria-label="' + t('lqLine', { n: i + 1 }) + '"><span class="tm">' + (l.t == null ? '–' : lqTime(l.t)) + '</span></div>'
    + (l.chk || l.out || l.t == null ? '<p class="m3-lq-ck">' + t(l.t == null ? 'lqNoT' : l.out ? 'lqOut' : 'lqChk') + '</p>' : '')
    + '<div class="m3-lq-x"><button type="button" data-a="e">' + t('lqEarly') + '</button><button type="button" data-a="l">' + t('lqLate') + '</button><button type="button" data-a="d" class="del">' + t('lqDel') + '</button></div></li>'; }).join('');
  $$('input', ul).forEach(function(inp, i){ inp.value = L[i].text; });
}
function lqUi(fresh){
  if (!lq || !E.ly) return; var x = E.ly(), ta = $('.m3-lq-t', lq);
  if (lqView === 'b' && !x.on) lqView = 'a';
  lq.className = 'm3-lq v-' + lqView + (lq.classList.contains('busy') ? ' busy' : '');
  if (sheets.ly) sheets.ly.classList.toggle('m3-low', lqView !== 'a');   // the lines and the tap: the video stays in sight above the panel
  $('.m3-lq-h', lq).textContent = t('lqH'); $('.m3-lq-p', lq).textContent = t('lqP', { p: (E.part ? E.part() : '').split('·')[0].trim() }); ta.placeholder = t('lqPh'); $('.m3-lq-ok', lq).textContent = t('lqTapGo');
  $('span', $('.m3-lq-au', lq)).textContent = t('lqAu'); $('.m3-lq-au', lq).hidden = !x.auto; $('em', $('.m3-lq-au', lq)).hidden = !!x.pro; $('.m3-lq-tp', lq).hidden = true;
  $('span', $('.m3-lq-on', lq)).textContent = t('lqOn'); $('.m3-lq-see', lq).textContent = t('lqSee'); $('.m3-lq-n', lq).textContent = t('lqList');
  $('.m3-lq-ch', lq).textContent = t('lqCh'); $('.m3-lq-rt', lq).textContent = t('lqRetap'); $('.m3-lq-rm', lq).textContent = t('lqRm');
  $('.m3-lq-th', lq).textContent = t('lqTapH'); $('.m3-lq-tap', lq).textContent = t('lqTap'); $('.m3-lq-stop', lq).textContent = t('lqStop');
  if (lqView === 'b') lqList();
  if (fresh || (!ta.value && D.activeElement !== ta)) ta.value = x.text || ta.value || '';
}

/* ---- (3/12, guided journey) the nudge towards the export: 8 s without touching anything on the edit, « Exporter ma vidéo » beats
   and the mascot says so (its bubble once per edit; the beat each time). Any touch takes it away and starts the wait again ---- */
var ndT = 0, ndOn = false, ndSaid = false, ndB = null;
function ndBtn(){ return $('#expFab .expbar-go'); }
function nudgeOff(){ clearTimeout(ndT); ndT = 0; if (!ndOn) return; ndOn = false; var b = ndBtn(); if (b) b.classList.remove('gd-pulse'); if (ndB) ndB.remove(); }
function nudgeOk(){ var f = $('#expFab'); return on && G() && E.step() === 4 && !E.exporting() && !!f && !f.hidden; }
function nudgeShow(){
  // (4/12) never while the preview plays (8 s without a touch is then someone watching), nor over a sheet or the full screen
  ndT = 0; if (!nudgeOk()) return; if (cur || fsAt || (E.playing && E.playing())){ ndT = setTimeout(nudgeShow, 2000); return; }
  ndOn = true; var b = ndBtn(); if (b) b.classList.add('gd-pulse');
  // (19/12, audit ChatGPT, Chef: mission « 3 corrections mobiles ») no more bubble « Looks fire. Export it! »: it covered the tools of
  // the edit (Cuts, Filters, Lyrics…) and could be tapped through; the yellow Export button beats, that is enough
  ndSaid = true; return;
  if (!ndB){ ndB = el('div', 'm3-tip m3-nudge', '<p><span></span>' + '<button type="button" class="gd-x"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M7 7l10 10M17 7L7 17"/></svg></button>' + '</p><i aria-hidden="true"></i>'); ndB.setAttribute('role', 'status'); gdX(ndB); }
  $('p > span', ndB).textContent = t('nudge'); D.body.appendChild(ndB);
}
function nudgeSync(){ if (!nudgeOk()){ nudgeOff(); if (!on || E.step() !== 4) ndSaid = false; return; } if (!ndT && !ndOn) ndT = setTimeout(nudgeShow, W.__stalakNudgeMs || 8000); }
// (4/12) a touch on the export itself changes nothing under the finger (the tap goes through untouched; the export ends it anyway)
['pointerdown', 'keydown'].forEach(function(n){ D.addEventListener(n, function(e){ if (!(ndT || ndOn)) return; var f = $('#expFab'); if (f && e.target && f.contains(e.target)) return; nudgeOff(); nudgeSync(); }, true); });

/* ---- what is shown, step by step ----------------------------------------------------------------------------------------- */
/* (4/12, owner) the guide's bubbles (1b, 2b): version 2 markers of the app (M.gdSeen / M.gdDone), shown to everyone once, never once
   the guide is done or closed; the other bubble (2, without the guide) keeps its own marker */
function gdTip(n){ return n === '1b' || n === '2b'; }
function seen(n){ if (gdTip(n)) return !M.gdBub || !M.gdBub() || M.gdSeen(n); return store.get('stalak:m3tip' + n) === '1'; }
function seenSet(n){ if (gdTip(n)){ if (M.gdDone) M.gdDone(n); } else store.set('stalak:m3tip' + n, '1'); }
// the ✕ of a bubble: the guide stops (the buttons keep beating)
function gdX(box){ var x = $('.gd-x', box); x.setAttribute('aria-label', t('gdX')); x.onclick = function(e){ e.stopPropagation(); if (M.gdEnd) M.gdEnd(); }; }
D.addEventListener('stalak:guide', function(){ if (!M.gdBub || M.gdBub()) { if (on) refresh(); return; } if (tip && gdTip(tip.dataset.n) && tip.parentNode){ tip.remove(); tip.dataset.at = ''; } if (ndB) ndB.remove(); });
function tipAt(n, into, before){
  if (!into) return; if (before && before.parentNode !== into) before = null;
  if (seen(n)){ if (tip.parentNode) tip.remove(); return; }
  $('.gd-x', tip).hidden = !gdTip(n); tip.classList.toggle('m3-gx', gdTip(n)); $('.gd-x', tip).setAttribute('aria-label', t('gdX'));
  $('p > span', tip).textContent = t(n === '1b' ? (E.segPick() === 'ref' ? 'tipR' : 'tipP') : n === '2b' ? 'tipT' : 'tip' + n);
  if (tip.parentNode !== into || tip.dataset.n !== String(n)){ tip.dataset.n = String(n); if (before) into.insertBefore(tip, before); else into.appendChild(tip);
    }
  if (!tip.dataset.at || tip.dataset.n !== String(n)) tip.dataset.at = String(Date.now());
}
/* shown once: seen when the step is left after it was on screen a moment (a step crossed in passing does not count) */
function tipSeen(s){ var n = tip.dataset.n; if (!tip.parentNode || !n || parseInt(n, 10) === s) return; if (Date.now() - (+tip.dataset.at || 0) > 1500) seenSet(n); tip.remove(); tip.dataset.at = ''; }
function lyUi(){
  var m = E.lyr(); $$('button', lyBox).forEach(function(b){ b.setAttribute('aria-pressed', String(b.dataset.m === m)); });
  var k = { auto: 'lyA', paste: 'lyP', none: 'lyN' };
  $$('button', lyBox).forEach(function(b){ $('b', b).textContent = t(k[b.dataset.m]); $('small', b).textContent = t(k[b.dataset.m] + 's'); });
  var pro = $('em', lyBox); if (pro) pro.hidden = E.can('lyrics');
  var tp = !!($('#tapZone') && !$('#tapZone').hidden), w = ($('#lyEdit') && !$('#lyEdit').hidden) || tp; root.classList.toggle('m3lyw', !!w); root.classList.toggle('m3tap', tp);
  // (5/12) the layout changes (preview in or out, tapping on or off): start from the top, once, never half-way down the old page
  var key = (w ? 'w' : '') + (tp ? 't' : ''); if (lyUi.key !== undefined && lyUi.key !== key) try { W.scrollTo(0, 0); var wr = $('.wrap'); if (wr) wr.scrollTop = 0; } catch(e){}
  lyUi.key = key;
}
function thumbs(){
  // (25/11, crash at the 2nd take: each take still without a picture used to start its own retry, and each retry started one
  // per take again: thousands of timers in a few seconds, the page ran out of memory) one retry at a time
  var tk = E.takes(), wait = false; $$('#takeList li.take').forEach(function(li, i){
    var x = tk[i]; if (!x) return; var c = $('.m3-th', li);
    if (!$('.m3-du', li)){ var nm = $('.name', li), du = el('span', 'm3-du'); du.textContent = x.dur ? dur(x.dur) : ''; if (nm) nm.parentNode.insertBefore(du, nm.nextSibling);
      var rmB = $('.ctl .btn:last-child', li); if (rmB) rmB.setAttribute('aria-label', t('rm', { n: i + 1 })); }
    var pd = x.pend ? '1' : '0'; if (li.dataset.pend !== pd) li.dataset.pend = pd;
    if (!c){ c = el('canvas', 'm3-th'); c.width = 180; c.height = 320; c.setAttribute('aria-hidden', 'true'); li.insertBefore(c, li.firstChild); }
    if (c.dataset.ok) return;
    var src = x.thumb, sw = src && src.width, sh = src && src.height, v = x.el;
    if (!src && v && v.readyState >= 2 && v.videoWidth){ src = v; sw = v.videoWidth; sh = v.videoHeight; }
    if (!src || !sw || !sh){ wait = true; return; }
    try { var g = c.getContext('2d'), r = Math.max(c.width / sw, c.height / sh), w = sw * r, h = sh * r;
      g.drawImage(src, (c.width - w) / 2, (c.height - h) / 2, w, h); c.dataset.ok = '1'; } catch(e){}
  });
  if (!wait || thumbs.t) return;
  thumbs.t = setTimeout(function(){ thumbs.t = 0; if (on && E.step() === 2) thumbs(); }, 900);
}
/* (7/12, Sprint conversion, screen 3) under the wave: a big round play button « Listen to this part » (the app's own « Écouter le
   passage ») and, on its right, where the passage is (« 2:10 → 2:25 · 15 s ») */
var lisB = null;
function lisUi(){
  var box = $('#songBox'), wp = $('#wPart'); if (!box || !wp || !G()){ if (lisB) lisB.hidden = true; return; }
  if (!lisB){ lisB = el('div', 'm3-lis', '<button type="button"><i aria-hidden="true"></i><span></span></button>'); $('button', lisB).onclick = function(){ if (E.segPlay) E.segPlay(); setTimeout(lisUi, 60); }; }
  if (wp.parentNode !== lisB){ wp.parentNode.insertBefore(lisB, wp); move(wp, lisB); }
  var onP = !!(E.segOn && E.segOn()), b = $('button', lisB); lisB.hidden = !E.song();
  if (b.dataset.on !== String(onP)){ b.dataset.on = String(onP); $('i', b).innerHTML = onP ? SVG_PAUSE : SVG_PLAY; $('span', b).textContent = t(onP ? 'lisStop' : 'lis'); }
  else if (!$('span', b).textContent) $('span', b).textContent = t(onP ? 'lisStop' : 'lis');
}
function dur(x){ var m = Math.floor(x / 60), sec = x - m * 60, a = sec.toFixed(2); if (+a >= 60){ m++; a = '0.00'; } return m + ':' + (+a < 10 ? '0' : '') + (M.lang() === 'fr' ? a.replace('.', ',') : a); }
var camRaf = 0;
function camUi(){
  var v = E.timer(); ctimer.textContent = v ? v + ' s' : '⏱';
  var rc = $('#recClose'); if (rc) rc.dataset.m3t = t('done'); ctimer.setAttribute('aria-label', t('timer') + ' : ' + (v ? v + ' s' : t('timerOff')));
  ctimer.disabled = E.rec() !== 'idle';
  var rt = $('#recTime'), time = rt && !rt.hidden ? rt.textContent.trim() : '';
  pill.textContent = t('take', { n: E.take() }) + (time ? ' · ' + time : '');
  var n = E.takes().filter(function(x){ return !x.demo; }).length; $('b', stack).textContent = String(n); stack.hidden = !n; stack.setAttribute('aria-label', t('takes') + ' : ' + n);
  cdots.hidden = (E.demoSong && E.demoSong()) || E.takes().some(function(x){ return x.demo; }); if (!cdots.hidden) dots(cdots, n);
  $('.m3-cx', cam).setAttribute('aria-label', t('close'));
}
function camLoop(){ cancelAnimationFrame(camRaf); var go = function(){ if (!root.classList.contains('m3cam')) return; cprog.style.transform = 'scaleX(' + E.recPos() + ')'; camRaf = requestAnimationFrame(go); }; go(); }

// (3/12) the rounds: 3 recommended, one more each time a take is filmed past 3 (no limit); filled ones are green with a tick
var cdots, goal, gPrev = -1, swB, mvSaid = false;
function dots(box, n){ var k = Math.max(3, n), h = ''; for (var i = 0; i < k; i++) h += '<i' + (i < n ? ' class="on">✓' : '>') + '</i>'; if (box.dataset.k !== k + ':' + n){ box.dataset.k = k + ':' + n; box.innerHTML = h; } }
function lab(e, k, sub){ var a = t(k), b = sub ? t(sub) : '', w = a + '|' + b; if (e.dataset.w === w && e.firstChild) return; e.dataset.w = w; e.textContent = a; if (b) e.appendChild(el('small', '', esc(b))); }
function goalUi(){
  // (7/12, Sprint conversion, screens 4 and 5) one banner instead of the rounds and the bubble: nothing at 0 take, « 1 take
  // added », « syncing » while 2 takes or more are not all synced, green « ready » only once they all are
  var card = $('#p2 > .card'); if (!card) return;
  // (7/12 evening, owner: « c'est ici que ta mascotte devrait devenir utile ») the mascot says it, and what it says follows the takes:
  // 0 · what to film, 1 · one more, 2 · ready, 3 and more · more angles
  if (!goal){ goal = el('div', 'm3-goal', '<b class="m3-gm" aria-hidden="true"></b><p class="m3-bn" role="status"><i aria-hidden="true"></i><span></span></p>'); }
  if (goal.parentNode !== card || goal.previousElementSibling !== head) card.insertBefore(goal, head.parentNode === card ? head.nextSibling : card.firstChild);
  var tk = E.takes(), demo = (E.demoSong && E.demoSong()) || tk.some(function(x){ return x.demo; }), n = tk.length, pend = tk.filter(function(x){ return x.pend; }).length;
  var ro = $('#recOpen'), rl = ro && $('.m3-rl', ro);
  if (ro) ro.classList.remove('m3-main');
  // (23/12, audit mobile n° 6) no take yet: the two ways written in full, and « Keep my song for later » in the place of a button that did nothing
  var zero = !n && !demo && E.song() && !!E.keep; root.classList.toggle('m3zero', zero);
  if (rl) lab(rl, zero ? 'filmN' : 'film', zero && 'filmS');
  if (galL) lab($('span', galL), zero ? 'galN' : 'gal', zero && 'galS');
  if (laterB) $('b', laterB).textContent = t('later');
  // (7/12 night, owner) from the start: « Take 1 », « Take 2 », and the third one says it is optional (greyer)
  if (addL){ addL.dataset.opt = t('opt'); addL.setAttribute('aria-label', t('addA')); }
  phs.forEach(function(l, i){ l.hidden = n + i + 1 >= 3; l.dataset.opt = t('tk', { n: n + i + 1 }); l.setAttribute('aria-label', t('addA')); });
  goal.hidden = demo || !E.song();
  if (goal.hidden){ gPrev = n; return; }
  // (23/12, audit n° 1) never « ready » over a video that does not fit: the first doubtful take is named, with another video offered
  var od = pend ? -1 : tk.findIndex(function(x){ return !!x.odd; }), H = W.StalakSprint;
  var st = od >= 0 ? 'warn' : n === 0 ? 'zero' : n === 1 ? 'one' : pend ? 'sync' : 'ok', bn = $('.m3-bn', goal), w = st === 'warn' ? t({ sound: 'odSound', none: 'odNone', pic: 'odPic', far: 'odFar' }[tk[od].odd], { n: od + 1 }) : st === 'zero' ? t('bn0') : st === 'one' ? t('bn1') : st === 'sync' ? t('bnS') : t(n >= 3 ? 'bn3' : 'bnOk');
  goal.dataset.st = st;
  if (bn.dataset.st !== st) bn.dataset.st = st; var sp = $('span', bn), w2 = st === 'zero' ? t('bn0s') : (st === 'ok' || st === 'one') && E.moved && E.moved() ? t('mvS') : ''; if (sp.dataset.w !== w + w2){ sp.dataset.w = w + w2; sp.textContent = w; if (w2){ var sm = D.createElement('small'); sm.textContent = w2; sp.appendChild(sm); } }
  if (w2 && w2 === t('mvS') && E.step() === 2 && !$('.sc')) mvSaid = true;   // said here: not repeated over the preview
  if (!swB){ swB = el('button', 'm3-sw'); swB.type = 'button'; swB.onclick = function(){ E.swap(+swB.dataset.i); }; bn.appendChild(swB); }
  swB.hidden = st !== 'warn'; swB.dataset.i = String(od); var sw = st === 'warn' ? t('odGo') : ''; if (swB.textContent !== sw) swB.textContent = sw;
  if (H){ var ok = st === 'warn' ? tk[od].odd + od + n : ''; if (ok !== H.oddK || !ok){ H.oddK = ok; H.oddAt = 0; } if (ok && !H.oddAt && E.step() === 2 && !$('.sc')) H.oddAt = Date.now(); }
  var key = st + n + (st === 'warn' ? tk[od].odd + od : '');
  if (key !== gPrev){ var was = gPrev; gPrev = key;
    if (was !== -1 && st !== 'sync' && !M.calm()) M.gsap().then(function(g){ if (g) M.play(function(g){
      return g.timeline().fromTo(bn, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.28, ease: 'power3.out', clearProps: 'opacity,transform' }, 0); }); }); }
}
// « Make my snippet » touched while no take can be used, or before the bubble was read: the bubble jumps once
D.addEventListener('stalak:odd', function(){ setTimeout(function(){ if (!goal || goal.hidden) return; goalUi(); try { goal.scrollIntoView({ block: 'nearest' }); } catch(e){}
  if (!M.calm()) M.gsap().then(function(g){ if (g) M.play(function(g){ return g.fromTo($('.m3-bn', goal), { scale: 0.94 }, { scale: 1, duration: 0.4, ease: 'back.out(3)', clearProps: 'transform' }); }); }); }, 60); });
/* (23/12, audit mobile n° 6) « Keep my song for later »: the song and its passage are kept on this phone (src/app.js lpSave, as every
   project), and the mascot says so, with how to come back. The song sheet then offers « Continue with … » first (sonHome). */
var LATER = 'stalak:songLater';
function keepOpen(){
  if (laterB.disabled) return; laterB.disabled = true;
  E.keep().then(function(k){ keepSheet(k); }, function(){ keepSheet(null); }).then(function(){ laterB.disabled = false; });
}
function keepSheet(k){
  if (!keepB){ keepB = el('div', 'm3-keep', '<div class="kv"></div><div class="ks"><i aria-hidden="true"></i><h2></h2><p class="k1"></p><p class="k2"></p><p class="k3"></p><button type="button" class="kg"></button><button type="button" class="kn"></button></div>');
    keepB.setAttribute('role', 'dialog'); keepB.setAttribute('aria-modal', 'true'); D.body.appendChild(keepB);
    $('.kv', keepB).onclick = $('.kn', keepB).onclick = keepShut; $('.kg', keepB).onclick = function(){ if (keepB.dataset.ok === '1') E.goHome(); else keepShut(); };
    D.addEventListener('keydown', function(e){ if (e.key === 'Escape' && keepB.classList.contains('on')){ e.stopPropagation(); keepShut(); } }, true); }
  var ok = !!k, ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Mac/.test(navigator.platform || '') && navigator.maxTouchPoints > 1);
  if (ok) store.set(LATER, JSON.stringify(k.name)); keepB.dataset.ok = ok ? '1' : '0'; keepB.setAttribute('aria-label', t(ok ? 'kH' : 'kKo'));
  $('h2', keepB).textContent = t(ok ? 'kH' : 'kKo'); $('.k1', keepB).textContent = nb(ok ? t('kP', { name: k.name }) : t('kKoP'));
  $('.k2', keepB).textContent = ok ? nb(t('kP2')) : ''; $('.k3', keepB).textContent = ok && ios ? nb(t('kPi')) : '';
  $('.kg', keepB).textContent = t(ok ? 'kGo' : 'filmN'); $('.kn', keepB).textContent = ok ? t('kNo') : ''; $('.kn', keepB).hidden = !ok;
  keepB.classList.add('on'); try { $('.kg', keepB).focus({ preventScroll: true }); } catch(e){}
  if (ok && E.ev) E.ev('song_later');
}
function keepShut(){ if (keepB) keepB.classList.remove('on'); }
/* ---- (3/12) the full-screen preview ----------------------------------------------------------------------------------------
   The preview's own canvas goes into a layer over the whole screen (the app keeps drawing in it, nothing is drawn twice) and
   comes back to its place on ✕, Échap, or when the step changes. A tap on the video plays / pauses; the bar moves in the
   passage (playing stops while the finger is on it and starts again from there). edit_fullscreen counted once per visit. */
function pvPos(){
  var v = $('#view'), st = $('#work .stage'); if (!v || !st || fsAt || v.parentNode !== st) return;
  var a = v.getBoundingClientRect(), b = st.getBoundingClientRect(); if (!a.width) return;
  st.style.setProperty('--pvx', (a.left - b.left) + 'px'); st.style.setProperty('--pvy', (a.top - b.top) + 'px');
  st.style.setProperty('--pvw', a.width + 'px'); st.style.setProperty('--pvh', a.height + 'px');
}
function fsBuild(){
  fs = el('div', 'm3-fs', '<div class="m3-fsv"></div><button type="button" class="m3-fsx">' + SVG_X + '</button><button type="button" class="m3-fsp"></button>'
    + '<div class="m3-fsc"><span class="m3-fsl"></span><div class="m3-fsr" role="slider" tabindex="0" aria-valuemin="0"><i></i><b></b></div><div class="m3-fst"><span></span><span></span></div></div>');
  fs.setAttribute('role', 'dialog'); fs.setAttribute('aria-modal', 'true'); fs.hidden = true; D.body.appendChild(fs);
  $('.m3-fsx', fs).onclick = function(){ fsClose(); };
  var toggle = function(){ var p = $('#playBtn'); if (p) p.click(); fs.classList.add('show'); clearTimeout(fsHide); fsHide = setTimeout(function(){ fs.classList.remove('show'); }, 700); };
  $('.m3-fsp', fs).onclick = toggle; $('.m3-fsv', fs).onclick = toggle;
  var r = $('.m3-fsr', fs);
  var at = function(e){ var p = E.pv(), q = r.getBoundingClientRect(); if (!p || !q.width) return null; return p.a + Math.max(0, Math.min(1, (e.clientX - q.left) / q.width)) * (p.b - p.a); };
  r.addEventListener('pointerdown', function(e){ var x = at(e); if (x == null) return; e.preventDefault();
    fsDrag = { id: e.pointerId, was: E.playing() }; try { r.setPointerCapture(e.pointerId); } catch(err){}
    if (fsDrag.was){ var p = $('#playBtn'); if (p) p.click(); } E.seek(x); fsUi(); });
  r.addEventListener('pointermove', function(e){ if (!fsDrag || e.pointerId !== fsDrag.id) return; var x = at(e); if (x != null){ E.seek(x); fsUi(); } });
  var up = function(e){ if (!fsDrag || e.pointerId !== fsDrag.id) return; var was = fsDrag.was; fsDrag = null; if (was && !E.playing()){ var p = $('#playBtn'); if (p) p.click(); } };
  r.addEventListener('pointerup', up); r.addEventListener('pointercancel', up);
  r.addEventListener('keydown', function(e){ var p = E.pv(); if (!p || E.playing()) return; var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!d) return; e.preventDefault(); E.seek(p.t + d); fsUi(); });
}
function fsOpen(){
  var v = $('#view'); if (!fs || fsAt || !v || E.step() !== 4 || E.exporting() || !E.song()) return;
  fsAt = { parent: v.parentNode, next: v.nextSibling, focus: D.activeElement };
  $('.m3-fsv', fs).appendChild(v); fs.hidden = false; root.classList.add('m3fs');
  try { if (E.ev) E.ev('edit_fullscreen'); } catch(e){}
  if (!E.playing()){ var p = $('#playBtn'); if (p) p.click(); }
  fsUi(); fsLoop(); try { $('.m3-fsx', fs).focus({ preventScroll: true }); } catch(e){}
}
function fsClose(){
  if (!fsAt) return; var a = fsAt, v = $('#view'); fsAt = null; fsDrag = null; cancelAnimationFrame(fsRaf);
  if (v && a.parent){ if (a.next && a.next.parentNode === a.parent) a.parent.insertBefore(v, a.next); else a.parent.appendChild(v); }
  fs.hidden = true; fs.classList.remove('show', 'pl'); root.classList.remove('m3fs'); pvPos();
  try { if (a.focus && a.focus !== D.body && a.focus.focus) a.focus.focus({ preventScroll: true }); else if (fsB) fsB.focus({ preventScroll: true }); } catch(e){}
}
function fsLoop(){ cancelAnimationFrame(fsRaf); var go = function(){ if (!fsAt) return; fsUi(); fsRaf = requestAnimationFrame(go); }; go(); }
function tm(x){ x = Math.max(0, x || 0); var m = Math.floor(x / 60), s = (x - m * 60).toFixed(1); if (+s >= 60){ m++; s = '0.0'; } s = (+s < 10 ? '0' : '') + s; return m + ':' + (M.lang() === 'fr' ? s.replace('.', ',') : s); }
function fsUi(){
  if (!fs || !fsAt) return; var p = E.pv(), pl = E.playing();
  fs.setAttribute('aria-label', t('fs')); $('.m3-fsx', fs).setAttribute('aria-label', t('fsx'));
  var pb = $('.m3-fsp', fs), want = pl ? SVG_PAUSE : SVG_PLAY; if (pb.dataset.k !== String(pl)){ pb.dataset.k = String(pl); pb.innerHTML = want; } pb.setAttribute('aria-label', pl ? t('pause') : t('play'));
  fs.classList.toggle('pl', pl);
  if (!p) return;
  var L = Math.max(0.01, p.b - p.a), x = Math.max(0, Math.min(L, p.t - p.a)), r = $('.m3-fsr', fs);
  r.style.setProperty('--p', (x / L * 100).toFixed(2) + '%');
  r.setAttribute('aria-label', t('seek')); r.setAttribute('aria-valuemax', L.toFixed(1)); r.setAttribute('aria-valuenow', x.toFixed(1)); r.setAttribute('aria-valuetext', tm(x) + ' / ' + tm(L));
  var ts = $$('.m3-fst span', fs); ts[0].textContent = tm(x); ts[1].textContent = tm(L);
  var lab = p.plan > 0 ? t('plan', { n: p.plan }) + (p.take ? ' · ' + t('take', { n: p.take }) : '') : '', l = $('.m3-fsl', fs); if (l.textContent !== lab) l.textContent = lab;
}

// (23/12, audit n° 1) the title over the preview: « ready » only when no part of it is black; under it, the passage moved to the videos
function rdyUi(){
  if (!rdy) return; var bl = E.black && E.black() > 0, a = t(bl ? 'rdyB' : 'rdy'), b = bl ? t('rdyBs') : !mvSaid && E.moved && E.moved() ? t('mvS') : '', k = a + '|' + b;
  if (rdy.dataset.k === k) return; rdy.dataset.k = k; rdy.textContent = a; rdy.classList.toggle('two', !!b);
  if (b){ var s = D.createElement('small'); s.textContent = b; rdy.appendChild(s); }
}
function refresh(){
  // (26/11: no effects button for a snippet; 28/12, owner: a snippet has its own effects now, for subscribers) always there
  var s = E.step();
  root.classList.toggle('m3song', E.song());
  // the bar and the question of the step
  // (3/12, guided journey) 3 steps: song, takes, edit (the lyrics are a tool of the edit)
  var gd = G(), sn = gd ? Math.min(s, 3) : s, kk = gd ? 'kick3' : 'kick';
  $$('.m3-segs li', bar).forEach(function(li, i){ li.classList.toggle('on', i < sn); li.hidden = gd && i === 3; });
  $('.m3-segs', bar).setAttribute('aria-label', t('steps') + ' : ' + t(kk, { n: sn }));
  $('.m3-back', bar).setAttribute('aria-label', t('back')); $('.m3-cube', bar).setAttribute('aria-label', t('help'));
  var into = s === 1 ? $('#p1 > .card:not(.lpoffer)') : s === 2 ? $('#p2 > .card') : s === 3 ? $('#p3') : $('#p4');
  if (s === 4) rdyUi();
  if (s === 4){ if (head.parentNode) head.remove(); }
  else if (into){ $('.m3-k', head).textContent = t(kk, { n: sn }); $('.m3-h', head).textContent = t(s === 1 && gd ? 'h1g' : 'h' + s); $('.m3-s', head).textContent = s === 1 && gd && E.song() ? t('drag') : '';   // (7/12) the takes step: its banner says it
    if (head.parentNode !== into) into.insertBefore(head, into.firstChild); }
  var sd = $('#songDrop'); if (sd && sd.parentNode) sd.parentNode.appendChild(sd);
  more.hidden = !E.song(); $('summary', more).textContent = t('more');
  // the bubble, the first time a step is seen with something to do
  tipSeen(s);
  var wp = $('#wPart'); if (wp) wp.hidden = !E.song();
  if (s === 1 && E.song() && E.segPick()) tipAt('1b', $('#p1 > .card:not(.lpoffer)'), $('#songDrop'));
  else if (s === 1 && tip.dataset.n === '1b' && tip.parentNode){ seenSet('1b'); tip.remove(); }
  else if (s === 2 && gd && E.takes().length){ if (tip.parentNode && tip.dataset.n === '2b'){ seenSet('2b'); tip.remove(); } }
  else if (s === 2) tipAt(gd ? '2b' : 2, $('#p2 > .card'), null);
  // the one strong button of the screen beats (one at a time): « Continuer », « Filmer une prise » until 2 takes, the export after 8 s
  var n1 = $('#next1'), n2 = $('#next2'), ro = $('#recOpen'), ok2 = !!(n2 && !n2.disabled);
  var pu = !gd ? null : s === 1 ? (E.song() ? n1 : null) : s === 2 ? (ok2 ? n2 : ro) : null;
  [n1, n2, ro].forEach(function(b){ if (b) b.classList.toggle('gd-pulse', b === pu); });
  nudgeSync();
  if (s !== 2) root.classList.remove('m3zero');
  if (addL) addL.setAttribute('aria-label', t('addA'));
  if (s === 2){ thumbs(); goalUi(); }
  if (s === 1) lisUi();
  // the camera
  var c = !!($('#recPanel') && !$('#recPanel').hidden);
  if (c !== root.classList.contains('m3cam')){ root.classList.toggle('m3cam', c); if (c) camLoop(); }
  if (c) camUi();
  if (s === 3) lyUi(); else { root.classList.remove('m3lyw', 'm3tap'); lyUi.key = undefined; }
  // Montage: the tools, the play button, the export button's words
  $$('button[data-tool]', tools).forEach(function(b){ $('span', b).textContent = t(b.dataset.tool); });
  if (playB){ var pl = E.playing(), mu = !!(E.muted && E.muted()); playB.innerHTML = mu ? SVG_SND + '<span>' + esc(t('hear')) + '</span>' : pl ? SVG_PAUSE : SVG_PLAY; playB.classList.toggle('hear', mu);
    if (mu) playB.removeAttribute('aria-label'); else playB.setAttribute('aria-label', $('#playBtn') ? $('#playBtn').textContent.trim() : t('play')); root.classList.toggle('m3playing', pl); }
  if (fsB){ fsB.setAttribute('aria-label', t('fs')); fsB.hidden = E.exporting(); pvPos(); }
  if (fsAt){ if (s !== 4 || E.exporting()) fsClose(); else fsUi(); }
  var el2 = $('#expFab .m3-el'); if (el2) el2.textContent = t('exp');
  // under it, said before the tap: a free video carries the watermark (the same words as the export card's button)
  var fi = $('#expFabI'), sub = $('#exportSub'); if (fi){ if (sub && !sub.hidden) fi.setAttribute('data-wm', t('wmi')); else fi.removeAttribute('data-wm'); }
  if (cur) sheetUi(cur);
  if (s !== 4 && cur) sheet(0);
}

/* ---- the export on a phone: the igloo's words, and the party when it is finished (see the style above) ---- */
(function(){
  var sc = $('#expScreen'); if (!sc) return; var aur = null, was = '';
  function ig(){
    if (!root.classList.contains('m3') || sc.hidden){ was = ''; return; }
    if (!aur){ aur = el('div', 'm3-aur'); aur.setAttribute('aria-hidden', 'true'); sc.insertBefore(aur, sc.firstChild); }
    var done = sc.classList.contains('done'), st = done ? 'done' : 'run', h = $('#expTitle');
    var many = h && /\d/.test(h.textContent) && !done;   // a pack of videos: the app's own title (« tes 3 vidéos »)
    if (h && !many){ var w = t(done ? 'igD' : 'igT'); if (h.textContent !== w) h.textContent = w; }
    if (st === was) return; was = st;
    if (!done || M.calm()) return;
    var sv = $('#expSvg'), box = $('#expScene'); if (!sv || !box) return;
    var fx = el('div', 'm3-igfx'); fx.setAttribute('aria-hidden', 'true'); var cols = ['#ffd23f', '#ff6b9a', '#5fe0a0', '#ffffff', '#8fd0ff'];
    var tl = M.play(function(g){ var tl = g.timeline({ onComplete: function(){ fx.remove(); } }), m = $('#expMascot');
      if (m) tl.fromTo(m, { y: 40, scale: .8 }, { y: 0, scale: 1, duration: .4, ease: 'back.out(2)' }, 0).to(m, { y: -22, duration: .22, ease: 'power2.out', yoyo: true, repeat: 3 }, .4);
      for (var i = 0; i < 36; i++){ var c = el('i'); c.style.left = (64 + Math.random() * 10) + '%'; c.style.top = '28%'; c.style.background = cols[i % 5]; fx.appendChild(c);
        tl.fromTo(c, { x: 0, y: 0, rotation: 0, opacity: 1 }, { x: (Math.random() - .5) * 320, y: 60 + Math.random() * 260, rotation: Math.random() * 720, opacity: 0, duration: 1.5, ease: 'power2.out' }, .05 + Math.random() * .15); }
      return tl; });
    if (tl) box.appendChild(fx);
  }
  new MutationObserver(ig).observe(sc, { attributes: true, attributeFilter: ['hidden', 'class'] });
  new MutationObserver(ig).observe($('#expTitle') || sc, { childList: true, characterData: true, subtree: true });
  M.on(ig);
})();
/* ---- on and off: a phone in the editor (steps 1 to 4, not the end of an export) -------------------------------------------- */
function sync(){
  var want = M.phone() && root.classList.contains('medit') && !E.done() && !M.view();
  if (want && !built) build();
  if (want) place();
  if (want !== on){ on = want; root.classList.toggle('m3', on); if (!on){ sheet(0); fsClose(); nudgeOff(); root.classList.remove('m3cam', 'm3song', 'm3lyw', 'm3tap', 'm3playing'); } }
  if (on){ ['m3s1', 'm3s2', 'm3s3', 'm3s4'].forEach(function(c, i){ root.classList.toggle(c, E.step() === i + 1); });
    // (4/12, owner) a step opens on its main tool and the mascot: never scrolled down
    var st = (E.song() ? 10 : 0) + E.step(); if (st !== sync.st){ sync.st = st; try { W.scrollTo(0, 0); var wr = $('.wrap'); if (wr) wr.scrollTop = 0; } catch(e){} }
    refresh(); cutUi(); }
  else root.classList.remove('m3cut');
  root.classList.toggle('m3fin', M.phone() && built && E.done());
  // a computer again (the window made wider): everything back in its place
  if (!M.phone()) unplace();
}
D.addEventListener('stalak:seg', function(){ if (on) refresh(); });
M.on(sync); sync();
(function(){ var was = E.done(); new MutationObserver(function(){ var d = E.done(); if (d !== was){ was = d; sync(); } }).observe(D.body, { attributes: true, attributeFilter: ['class'] }); })();
W.addEventListener('pageshow', sync);
/* ---- (25/11, Clarity: on an iPhone « Choisir mon son » was tapped 4 times then dropped: the file picker opened and people
   do not have their song as a file; owner: « très bien » on the mock-up docs/audit/maquettes/son-2026-11-25) before the picker,
   « Où est ton son ? »: Files, AirDrop / WhatsApp (where to find it), the sound of a video from the gallery, a voice memo; the
   example song in yellow to try at once. The pickers open from the person's own tap (iOS asks for it). ---- */
var son = null, sonVid = null;
var SON_CSS = '@media (max-width:899px),(hover:none) and (pointer:coarse) and (max-height:500px){'
+ '.m3-son{position:fixed;inset:0;z-index:300;display:none}.m3-son.on{display:block}.m3-son .sv{position:absolute;inset:0;background:rgba(10,13,20,.45);animation:m3fade .2s ease both}'
+ '@keyframes m3fade{from{opacity:0}to{opacity:1}}'
+ '.m3-son .sh{position:absolute;left:0;right:0;bottom:0;max-height:92svh;overflow:auto;padding:10px 18px calc(22px + env(safe-area-inset-bottom,0px));background:#fff;border-top:3.5px solid ' + INK + ';border-radius:28px 28px 0 0;animation:m3up .28s cubic-bezier(.165,.84,.44,1) both;color:' + INK + '}'
+ '.m3-son .gr{width:44px;height:5px;border-radius:9px;background:#c7d3e3;margin:0 auto 12px}.m3-son .tp{display:flex;align-items:center;gap:12px;margin:0 0 12px}.m3-son .tp img{width:54px;height:54px;flex:none}'
+ '.m3-son h2{margin:0;font:400 27px/1.05 var(--display);color:' + INK + ';text-shadow:none}.m3-son .tp p{margin:3px 0 0;font:500 14px/1.3 var(--body);color:#3d4a63}'
+ '.m3-son .op{display:flex;align-items:center;gap:12px;width:100%;min-height:64px;margin:0 0 9px;padding:8px 12px;border:3px solid ' + INK + ';border-radius:18px;background:#fff;box-shadow:0 4px 0 ' + INK + ';text-align:left;font:inherit;color:inherit;cursor:pointer}'
+ '.m3-son .ic{flex:none;width:44px;height:44px;border-radius:13px;border:2.5px solid ' + INK + ';display:grid;place-items:center;font-size:22px}.m3-son .op b{display:block;font:800 16.5px/1.2 var(--body)}.m3-son .op small{display:block;margin-top:2px;font:500 13px/1.3 var(--body);color:#3d4a63}.m3-son .op .ch{margin-left:auto;font:800 20px var(--body)}'
+ '.m3-son .or{display:flex;align-items:center;gap:10px;margin:12px 0;font:800 12px var(--body);letter-spacing:.08em;color:#7a8aa6;text-transform:uppercase}.m3-son .or::before,.m3-son .or::after{content:"";flex:1;height:2px;background:#e3ecf8}'
+ '.m3-son .dm{display:flex;align-items:center;gap:12px;padding:12px;border-radius:20px;background:#ffd23f;border:3px solid ' + INK + ';box-shadow:0 4px 0 ' + INK + '}.m3-son .dm img{width:58px;height:58px;flex:none}.m3-son .dm b{display:block;font:400 19px/1.1 var(--display)}.m3-son .dm small{display:block;margin-top:2px;font:600 13px/1.3 var(--body)}'
+ '.m3-son .go{display:block;width:100%;min-height:58px;margin:12px 0 0;border:3px solid ' + INK + ';border-radius:18px;background:' + BLUE + ';color:#fff;font:400 21px/1 var(--display);box-shadow:0 5px 0 ' + INK + ';cursor:pointer}'
+ '.m3-son .bk{display:inline-block;min-height:40px;margin:0 0 4px;padding:0;border:0;background:none;font:800 15px var(--body);color:' + BLUE + ';cursor:pointer}'
+ '.m3-son .tb{display:flex;gap:6px;margin:4px 0 6px}.m3-son .tb button{min-height:36px;padding:6px 12px;border-radius:999px;border:2.5px solid ' + INK + ';background:#fff;font:800 13px var(--body);color:' + INK + ';cursor:pointer}.m3-son .tb button[aria-pressed=true]{background:' + INK + ';color:#fff}'
+ '.m3-son ol{margin:6px 0 0;padding:0;list-style:none;counter-reset:s}.m3-son ol li{position:relative;padding:10px 0 10px 46px;border-top:2px solid #eef3fa;font:600 15px/1.35 var(--body)}.m3-son ol li:first-child{border-top:0}'
+ '.m3-son ol li::before{counter-increment:s;content:counter(s);position:absolute;left:0;top:8px;width:32px;height:32px;border-radius:50%;background:' + BLUE + ';color:#fff;border:2.5px solid ' + INK + ';display:grid;place-items:center;font:400 17px var(--display)}'
+ '.m3-son .pg{margin:18px 0 6px;height:14px;border-radius:9px;border:2.5px solid ' + INK + ';overflow:hidden;background:#eef6ff}.m3-son .pg i{display:block;height:100%;width:30%;background:' + BLUE + ';animation:m3pg 1.2s ease-in-out infinite alternate}'
+ '@keyframes m3pg{from{margin-left:0}to{margin-left:70%}}.m3-son .fn{margin:8px 0 0;font:700 15px/1.3 var(--body);overflow-wrap:anywhere}'
+ '@media (max-height:700px){.m3-son .tp img{width:44px;height:44px}.m3-son h2{font-size:23px}.m3-son .tp p,.m3-son .op small{display:none}.m3-son .op{min-height:52px;margin-bottom:8px}.m3-son .ic{width:38px;height:38px;font-size:19px}.m3-son .or{margin:8px 0}.m3-son .dm{padding:8px 10px}.m3-son .dm img{width:44px;height:44px}.m3-son .gr{margin-bottom:8px}.m3-son .go{min-height:52px;margin-top:8px}}'
/* (7/12, Sprint conversion, screen 2) the sheet as a whole screen of the journey */
+ '.m3-son .sv{display:none}.m3-son .sh{inset:0;max-height:none;box-sizing:border-box;padding:max(10px,env(safe-area-inset-top,0px)) 18px calc(22px + env(safe-area-inset-bottom,0px));border:0;border-radius:0;animation:m3fade .22s ease-out both;'
+   'background:url(\"data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'240\' height=\'240\' viewBox=\'0 0 240 240\'%3E%3Cg fill=\'%23ffffff\'%3E%3Ccircle cx=\'18\' cy=\'22\' r=\'3\' opacity=\'.9\'/%3E%3Ccircle cx=\'96\' cy=\'12\' r=\'2\' opacity=\'.6\'/%3E%3Ccircle cx=\'170\' cy=\'40\' r=\'3.5\' opacity=\'.85\'/%3E%3Ccircle cx=\'222\' cy=\'96\' r=\'2\' opacity=\'.6\'/%3E%3Ccircle cx=\'60\' cy=\'88\' r=\'2.5\' opacity=\'.7\'/%3E%3Ccircle cx=\'128\' cy=\'120\' r=\'3\' opacity=\'.9\'/%3E%3Ccircle cx=\'30\' cy=\'160\' r=\'2\' opacity=\'.6\'/%3E%3Ccircle cx=\'196\' cy=\'176\' r=\'3\' opacity=\'.8\'/%3E%3Ccircle cx=\'92\' cy=\'204\' r=\'2.5\' opacity=\'.7\'/%3E%3Ccircle cx=\'150\' cy=\'224\' r=\'2\' opacity=\'.6\'/%3E%3C/g%3E%3C/svg%3E\") 0 0/240px 240px,radial-gradient(90vw 36vh at 50% 20%,rgba(255,255,255,.2),transparent 70%),linear-gradient(180deg,#0b2f73 0%,#1f6fd6 50%,#6fb6ff 82%,#cfe8ff 100%);background-color:#1f6fd6}'
+ '.m3-son .st-top{display:flex;align-items:center;gap:12px;min-height:44px}.m3-son .st-bk{flex:none;display:grid;place-items:center;width:44px;height:44px;margin:0;padding:0;border:3px solid ' + INK + ';border-radius:50%;background:#fff;box-shadow:0 3px 0 ' + INK + ';cursor:pointer}'
+ '.m3-son .st-bk svg{width:22px;height:22px;fill:none;stroke:' + INK + ';stroke-width:3;stroke-linecap:round;stroke-linejoin:round}.m3-son .st-bk:active{transform:translateY(3px);box-shadow:0 1px 0 ' + INK + '}'
+ '.m3-son .st-bars{flex:1;display:flex;gap:7px}.m3-son .st-bars i{flex:1;height:10px;border:2.5px solid ' + INK + ';border-radius:99px;background:#fff}.m3-son .st-bars i.on{background:#4a93ea}.m3-son .st-sp{flex:none;width:44px}'
+ '.m3-son .st-hd{display:flex;align-items:flex-end;justify-content:space-between;gap:8px;margin:14px 0 14px}.m3-son .st-hd > div{min-width:0}.m3-son .st-hd img{flex:none;width:84px;height:84px;object-fit:contain;margin:0 -4px -6px 0;filter:drop-shadow(0 3px 0 rgba(10,13,20,.25))}'
+ '.m3-son .st-k{margin:0;font:800 12.5px/1 var(--body);letter-spacing:.07em;text-transform:uppercase;color:#ffd23f}'
+ '.m3-son .st-hd h2{margin:7px 0 0;font:400 clamp(26px,8vw,31px)/1.08 var(--display);color:#fff;-webkit-text-stroke:6px ' + INK + ';paint-order:stroke fill;text-shadow:0 3px 0 ' + INK + ';text-wrap:balance}'
+ '.m3-son .st-s{margin:8px 0 0;font:600 14.5px/1.3 var(--body);color:#fff;text-shadow:0 1px 2px rgba(10,13,20,.55)}.m3-son .st-s[hidden]{display:none}'
+ '.m3-son .op{min-height:76px;margin:0 0 12px;padding:10px 12px;border-width:3.5px;border-radius:20px;box-shadow:0 5px 0 ' + INK + '}.m3-son .op:active{transform:translateY(3px);box-shadow:0 2px 0 ' + INK + '}'
+ '.m3-son .ic{width:50px;height:50px;border-radius:14px}.m3-son .ic svg{width:28px;height:28px;fill:none;stroke:' + INK + ';stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}'
+ '.m3-son .op b{font:400 19px/1.15 var(--display)}.m3-son .op small{margin-top:3px;font:600 13.5px/1.3 var(--body)}.m3-son .op .ch{font:800 24px var(--body)}'
+ '.m3-son .cd{margin:0 0 14px;padding:14px 16px;border:3.5px solid ' + INK + ';border-radius:22px;background:#fff;box-shadow:0 5px 0 ' + INK + '}.m3-son .cd h3{margin:0;font:400 21px/1.1 var(--display)}.m3-son .cd .tp{margin:0}.m3-son .cd .wt{margin:6px 0 0;font:600 14px var(--body);color:#3d4a63}'
+ '.m3-son .tb{flex-wrap:wrap;margin:0 0 8px}.m3-son .tb button{min-height:44px}'
+ '.m3-son .go{min-height:60px;margin:0;border-width:3.5px;border-radius:20px;background:#ffd23f;color:' + INK + ';font-size:22px;box-shadow:0 6px 0 ' + INK + '}.m3-son .go:active{transform:translateY(4px);box-shadow:0 2px 0 ' + INK + '}'
+ '.m3-son .op:focus-visible,.m3-son .go:focus-visible,.m3-son .st-bk:focus-visible{outline:3px solid #ffd23f;outline-offset:3px}'
+ '@media (max-height:700px){.m3-son .tp p,.m3-son .op small{display:block}.m3-son .op{min-height:66px;margin-bottom:10px}.m3-son .ic{width:44px;height:44px}.m3-son .st-hd img{width:68px;height:68px}}'
/* (7/12 14 h, owner on the mock-up) the snow falls on this screen too; each way in has its own light colour; the steps of the help
   have room (a round number, its line beside it, never one on the other) */
+ '.m3-son .sh{background:radial-gradient(90vw 36vh at 50% 20%,rgba(255,255,255,.2),transparent 70%),linear-gradient(180deg,#0b2f73 0%,#1f6fd6 50%,#6fb6ff 82%,#cfe8ff 100%);background-color:#1f6fd6;overflow-x:hidden}'
+ '.m3-son .sh::before,.m3-son .sh::after{content:"";position:fixed;z-index:0;left:-60px;right:-60px;top:-240px;height:calc(100vh + 480px);background:url(\"data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'240\' height=\'240\' viewBox=\'0 0 240 240\'%3E%3Cg fill=\'%23ffffff\'%3E%3Ccircle cx=\'18\' cy=\'22\' r=\'3\' opacity=\'.9\'/%3E%3Ccircle cx=\'96\' cy=\'12\' r=\'2\' opacity=\'.6\'/%3E%3Ccircle cx=\'170\' cy=\'40\' r=\'3.5\' opacity=\'.85\'/%3E%3Ccircle cx=\'222\' cy=\'96\' r=\'2\' opacity=\'.6\'/%3E%3Ccircle cx=\'60\' cy=\'88\' r=\'2.5\' opacity=\'.7\'/%3E%3Ccircle cx=\'128\' cy=\'120\' r=\'3\' opacity=\'.9\'/%3E%3Ccircle cx=\'30\' cy=\'160\' r=\'2\' opacity=\'.6\'/%3E%3Ccircle cx=\'196\' cy=\'176\' r=\'3\' opacity=\'.8\'/%3E%3Ccircle cx=\'92\' cy=\'204\' r=\'2.5\' opacity=\'.7\'/%3E%3Ccircle cx=\'150\' cy=\'224\' r=\'2\' opacity=\'.6\'/%3E%3C/g%3E%3C/svg%3E\") 0 0/240px 240px;pointer-events:none;will-change:transform}'
+ '.m3-son .sh::before{background-size:150px 150px;background-position:70px 40px;opacity:.45;animation:al-snow-far 19s linear infinite}.m3-son .sh::after{animation:al-snow-near 13s linear infinite}.m3-son .sh > *{position:relative;z-index:1}'
+ '.m3-son .op[data-k="fi"]{background:#e6f3ff}.m3-son .op[data-k="fi"] .ic{background:#9fd0ff !important}'
+ '.m3-son .op[data-k="vi"]{background:#f1e8ff}.m3-son .op[data-k="vi"] .ic{background:#cfb2ff !important}'
+ '.m3-son .op[data-k="help"]{background:#fff5cf}.m3-son .op[data-k="help"] .ic{background:#ffd23f !important}'
+ '.m3-son ol{margin:4px 0 0}.m3-son ol li{display:flex;align-items:center;box-sizing:border-box;min-height:58px;padding:11px 0 11px 50px;font:600 15.5px/1.35 var(--body)}'
+ '.m3-son ol li::before{top:50%;margin-top:-17px;width:34px;height:34px;box-sizing:border-box;font:400 18px/1 var(--display)}'
/* (23/12, audit mobile n° 14) the smallest iPhones: « Open Files » stays in sight at the bottom of the help */
+ '@media (max-height:600px){.m3-son .st-hd{margin:8px 0 10px}.m3-son .st-hd h2{margin-top:5px;font-size:24px}.m3-son .st-s{margin-top:5px;font-size:13.5px}.m3-son .st-hd img{width:56px;height:56px}.m3-son .op{min-height:62px;padding:7px 11px}.m3-son .op b{font-size:17.5px}.m3-son .op small{font-size:12.5px}.m3-son .cd{padding:10px 12px;margin-bottom:10px}'
+ '.m3-son .tb{gap:5px;margin-bottom:4px;flex-wrap:nowrap}.m3-son .tb button{flex:1 1 auto;min-width:0;padding:4px 6px;font-size:12.5px;line-height:1.1}.m3-son ol li{min-height:54px;padding:7px 0 7px 44px;font-size:14px}.m3-son .go{position:sticky !important;bottom:0;min-height:54px}}'
+ '@media (prefers-reduced-motion:reduce){.m3-son .sh,.m3-son .sv{animation:none}.m3-son .pg i{animation:none;width:100%}.m3-son .sh::before,.m3-son .sh::after{animation:none}}'
+ '}';
function hev(n){ try { if (M.homeEv) M.homeEv(n); } catch(e){} }   // (2/12) the home screen's counters (src/app.js homeEv)
/* (3/12, owner on an iPhone) « Dans Fichiers » opens the Files app directly: an iPhone shows its menu « Photothèque / Prendre une
   vidéo / Choisir un fichier » as soon as the accepted types may be pictures or videos, and it counts « audio/* » as « video/* »
   (WebKit bug 242110). Audio extensions only, without a type and without « capture », go straight to Files. */
var SON_AUDIO = '.mp3,.m4a,.wav,.aac,.aif,.aiff,.flac,.ogg,.opus,.caf';
function sonPick(accept){
  // an input of its own: the video one shows the gallery right away on an iPhone
  var i = D.createElement('input'); i.type = 'file'; i.accept = accept; i.style.display = 'none'; D.body.appendChild(i);
  i.addEventListener('cancel', function(){ i.remove(); hev('home_pick_none'); });
  i.onchange = function(){ var f = i.files && i.files[0]; i.remove(); if (!f) return;
    if (/^video\//.test(f.type) || /\.(mp4|mov|m4v)$/i.test(f.name)) sonVideo(f); else { sonClose(); E.loadSong(f); } };
  i.click();
}
/* (7/12, Sprint conversion, screen 2: « Add your song ») the same sheet, as a whole screen of the journey: the sky of the app, the
   bar of the steps (1 of 3), three ways in (« Upload my song », « Use audio from a video », « Can't find your song? » where
   AirDrop, WhatsApp and Voice Memos are explained) and no example song any more (owner, 7/12: no « Try a demo »). */
var SON_I = { fi: '<path d="M3.5 7.5a2 2 0 0 1 2-2h4l2 2.5h7a2 2 0 0 1 2 2v7.5a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z"/>',
  vi: '<rect x="3" y="9" width="18" height="11" rx="2.5"/><path d="M3.5 9l1.200-4.200 16 1.700L20 9M8 5.200l1.500 3.800M13 5.700l1.500 3.300"/>',
  kp: '<path d="M9 18V6l10-2v12"/><circle cx="6.500" cy="18" r="2.500"/><circle cx="16.500" cy="16" r="2.500"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9.300 9.500a2.800 2.800 0 1 1 4.200 2.400c-.9.5-1.500 1.100-1.500 2.100M12 17.200h.01"/>' };
function sonIc(k, bg){ return '<span class="ic" style="background:' + bg + '"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + SON_I[k].replace(/(\d)\.(\d)00/g, '$1.$2') + '</svg></span>'; }
function sonVideo(f){
  sonPage('<div class="cd"><div class="tp">' + sonIc('vi', '#efe3ff') + '<div><h3></h3><p></p></div></div><p class="fn"></p><div class="pg"><i></i></div><p class="wt"></p></div>', sonHome, 'sonT2');
  $('h3', son).textContent = t('sonViT'); $('.tp p', son).textContent = t('sonViH'); $('.fn', son).textContent = f.name; $('.wt', son).textContent = t('sonViW');
  Promise.resolve(E.loadSong(f)).then(sonClose, sonClose);
}
function sonPage(html, back, title, sub){
  var sh = $('.sh', son);
  sh.innerHTML = '<div class="st-top"><button type="button" class="st-bk"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M14.5 5.5L8 12l6.5 6.5"/></svg></button><div class="st-bars" aria-hidden="true"><i class="on"></i><i></i><i></i></div><span class="st-sp"></span></div>'
    + '<div class="st-hd"><div><p class="st-k"></p><h2></h2><p class="st-s"></p></div><img src="/emoji/hello.webp" alt="" width="84" height="84"></div>' + html;
  $('.st-k', sh).textContent = t('kick3', { n: 1 }); $('h2', sh).textContent = t(title || 'sonT2'); $('.st-s', sh).textContent = sub ? t(sub) : ''; $('.st-s', sh).hidden = !sub;
  $('.st-bk', sh).setAttribute('aria-label', t('back')); $('.st-bk', sh).onclick = back || sonClose; sh.scrollTop = 0;
}
function sonHome(msg){
  function op(k, ic, bg){ return '<button type="button" class="op" data-k="' + k + '">' + sonIc(ic, bg) + '<span><b></b><small></small></span><span class="ch" aria-hidden="true">›</span></button>'; }
  // (23/12) the song kept for later, while its project has no take yet
  var kp = E.kept && store.get(LATER) ? E.kept() : null;
  sonPage((kp ? op('kp', 'kp', '#8ef0a4') : '') + op('fi', 'fi', '#d6ecff') + op('vi', 'vi', '#efe3ff') + op('help', 'help', '#d6ecff'), sonClose, 'sonT2', msg === 'kpKo' ? 'kpKo' : 'sonP');
  if (kp){ var kb = $('.op[data-k="kp"]', son); $('b', kb).textContent = t('kpT', { name: kp.name }); $('small', kb).textContent = t('kpS'); kb.onclick = function(){ sonKept(kp.name); }; }
  [['fi', 'sonUp', 'sonFiP'], ['vi', 'sonVid', 'sonVidP'], ['help', 'sonLost', 'sonLostP']].forEach(function(x){ var b = $('.op[data-k="' + x[0] + '"]', son); $('b', b).textContent = t(x[1]); $('small', b).textContent = t(x[2]); });
  $('.op[data-k="fi"]', son).onclick = function(){ hev('home_src_files'); sonPick(SON_AUDIO); };
  $('.op[data-k="vi"]', son).onclick = function(){ hev('home_src_gallery'); sonPick('video/*'); };
  $('.op[data-k="help"]', son).onclick = function(){ hev('home_src_msg'); sonHelp('wa'); };
  var f = $('.op', son); if (f) try { f.focus({ preventScroll: true }); } catch(e){}
}
function sonKept(name){
  sonPage('<div class="cd"><div class="tp">' + sonIc('kp', '#8ef0a4') + '<div><h3></h3></div></div><div class="pg"><i></i></div><p class="wt"></p></div>', sonClose, 'sonT2');
  $('h3', son).textContent = name; $('.wt', son).textContent = t('kpW');
  E.keptGo().then(function(ok){ try { localStorage.removeItem(LATER); } catch(e){} if (ok){ if (E.ev) E.ev('song_later_back'); sonClose(); } else sonHome('kpKo'); });
}
function sonHelp(tab){
  tab = tab === 'ad' || tab === 'vo' ? tab : 'wa';
  var steps = tab === 'vo' ? ['sonVo1', 'sonVo2', 'sonVo3'] : tab === 'ad' ? ['sonAd1', 'sonAd2'] : ['sonWa1', 'sonWa2', 'sonWa3'];
  sonPage('<div class="cd"><div class="tb" role="group"><button type="button" data-t="wa"></button><button type="button" data-t="ad"></button><button type="button" data-t="vo"></button></div>'
    + '<ol>' + steps.map(function(x){ return '<li>' + esc(nb(t(x))) + '</li>'; }).join('') + '</ol></div><button type="button" class="go"></button>', sonHome, 'sonLost', 'sonLostH');
  $$('.tb button', son).forEach(function(b){ b.textContent = t(b.dataset.t === 'wa' ? 'tabWa' : b.dataset.t === 'ad' ? 'tabAd' : 'tabVo'); b.setAttribute('aria-pressed', String(b.dataset.t === tab));
    b.onclick = function(){ if (b.dataset.t === 'vo') hev('home_src_voice'); sonHelp(b.dataset.t); }; });
  $('.go', son).textContent = t('sonOpen'); $('.go', son).onclick = function(){ sonClose(); E.pickFile(); };
}
function sonOpen(){
  if (!son){ var st = D.createElement('style'); st.textContent = SON_CSS; D.head.appendChild(st);
    son = el('div', 'm3-son'); son.setAttribute('role', 'dialog'); son.setAttribute('aria-modal', 'true');
    son.innerHTML = '<div class="sv"></div><div class="sh"></div>'; D.body.appendChild(son);
    D.addEventListener('keydown', function(e){ if (e.key === 'Escape' && son.classList.contains('on')){ var k = $('.st-bk', son); if (k) k.click(); else sonClose(); } }); }
  sonHome(); son.classList.add('on'); son.setAttribute('aria-label', t('sonT2'));
  return true;
}
function sonClose(){ if (son) son.classList.remove('on'); }
W.StalakM3 = { son: function(){ return M.phone() ? sonOpen() : false; }, sheet: sheet, on: function(){ return on; }, sync: sync };
})();
