/* App & montage, refonte mobile, lot 2 (24/11): the sign-in and the profile as full screens, pull to refresh on « Montages »,
   and the onboarding (demos n° 2, 3, 4 and 13 of docs/audit/maquettes/mobile-2026-11-23/). Phones only (under 900 px),
   stalak.app only (accounts needed). Loaded by the app after itself, never on a computer: /assets/mobile2.<hash>.js.
   It carries its own style and its own words (FR / EN), and talks to the app through window.StalakM (src/app.js).
   Nothing here changes the rules of the accounts: the same forms, the same buttons, dressed and ordered differently.
   Every sentence of the onboarding says something true: it repeats the person's answers, or names what Stalak really does. */
(function(){
'use strict';
var M = window.StalakM, D = document, W = window; if (!M || W.__stalakM2) return; W.__stalakM2 = 1;
var $ = function(s, r){ return (r || D).querySelector(s); }, $$ = function(s, r){ return Array.prototype.slice.call((r || D).querySelectorAll(s)); };
var root = D.documentElement;
function el(tag, cls, html){ var e = D.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
function esc(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function fr(){ return M.lang() === 'fr'; }
var store = { get: function(k){ try { return localStorage.getItem(k); } catch(e){ return null; } }, set: function(k, v){ try { localStorage.setItem(k, v); } catch(e){} } };
function play(build){ return M.play(build); }

/* ---- words ---------------------------------------------------------------------------------------------------------- */
var TX = {
fr: {
  'lg.in': 'Content de te <b>revoir</b>', 'lg.inS': 'Retrouve tes montages et tes badges.', 'lg.up': 'Crée ton compte, <b>c’est gratuit</b>', 'lg.code': 'Regarde <b>tes e-mails</b>', 'lg.forgot': 'Mot de passe <b>oublié ?</b>', 'lg.newpw': 'Nouveau <b>mot de passe</b>',
  'lg.bIn': 'Content de te voir !', 'lg.bUp': 'Bienvenue !', 'lg.bCode': 'Presque fini !', 'lg.bPw': 'Ça arrive à tout le monde',
  'lg.cont': 'Continuer', 'lg.mailPh': 'Ton e-mail', 'lg.close': 'Fermer',
  'lg.bListen': 'Je t’écoute…', 'lg.bAt': 'Il manque le @', 'lg.bOk': 'Parfait !', 'lg.bGo': 'C’est parti !', 'lg.w1': 'Des vidéos sans limite, même en gratuit', 'lg.w2': 'Un badge drop ? 24 h pour le garder', 'lg.w3': 'Ton profil d’artiste sur tous tes appareils', 'lg.vids': 'déjà {n} vidéos montées avec Stalak',
  'pf.set': 'Réglages du compte', 'pf.back': 'Retour', 'pf.plan': 'Ma formule', 'pf.free': 'Gratuit', 'pf.plans': 'Voir les formules', 'pf.tt': 'TikTok', 'pf.ttNo': 'Pas relié', 'pf.ttLink': 'Relier', 'pf.ttStats': 'Mes stats',
  'pf.gal': 'Mes montages', 'pf.lang': 'Langue', 'pf.help': 'Aide', 'pf.legal': 'Infos légales et guides', 'pf.acct': 'Photo, pseudo, mot de passe', 'pf.out': 'Se déconnecter', 'pf.setT': 'Réglages du compte',
  'lgl.t': 'Infos légales et guides', 'lgl.x': 'Fermer',
  'sg.acc': 'Compte', 'sg.stk': 'Stalak', 'sg.more': 'Plus', 'sg.prof': 'Profil', 'sg.profV': 'Photo, pseudo', 'sg.sec': 'Connexion et sécurité', 'sg.secV': 'E-mail',
  'sg.again': 'Revoir le tutoriel', 'sg.del': 'Supprimer mon compte', 'sg.name': 'Nom d’artiste', 'sg.nameP': 'Affiché sur ton profil. Jamais sur tes vidéos.',
  'sg.incl': 'Inclus', 'sg.bill': 'Paiement', 'sg.change': 'Changer de formule', 'sg.portal': 'Paiement, factures, résiliation', 'sg.portalS': 'Ouvre Paddle, notre partenaire de paiement',
  'sg.perM': '/mois', 'sg.perY': '/an', 'sg.freeP': 'Les vidéos sans limite, avec le filigrane Stalak.', 'sg.see': 'Voir les formules',
  'sg.delT': 'Ton compte et tes montages enregistrés en ligne seront supprimés.', 'sg.delP': 'Ta formule s’arrête à la fin de la période déjà payée. C’est définitif.',
  'sg.delGo': 'Supprimer mon compte', 'sg.keep': 'Garder mon compte', 'sg.mail': 'E-mail', 'sg.pw': 'Mot de passe', 'sg.linked': 'Comptes liés',
  'ptr.pull': 'Tire encore un peu…', 'ptr.go': 'Quoi de neuf ?', 'ptr.done': 'C’est à jour',
  'ob.skip': 'Passer', 'ob.back': 'Question précédente', 'ob.next': 'Continuer', 'ob.go': 'Faire ma 1re vidéo', 'ob.multi': 'Plusieurs choix possibles',
  'ob.q0': 'Ton nom d’artiste ?', 'ob.q0ph': 'Ton nom',
  'ob.q1': 'Tu fais quoi ?', 'ob.g.rap': 'Rap', 'ob.g.drill': 'Drill', 'ob.g.chant': 'Chant', 'ob.g.autre': 'Autre',
  'ob.q2': 'Ta musique est déjà sur les plateformes ?', 'ob.p.oui': 'Oui, déjà en ligne', 'ob.p.non': 'Pas encore',
  'ob.badlink': 'Ce n’est pas un lien {site}. Corrige-le ou efface-le.', 'ob.q3': 'Colle tes liens', 'ob.q3h': 'On s’en sert pour suivre tes écoutes',
  'ob.q4': 'Tu as combien d’auditeurs par mois aujourd’hui ?', 'ob.q4h': 'Regarde dans Spotify for Artists',
  'ob.l.a': 'Moins de 100', 'ob.l.b': '100 à 1 000', 'ob.l.c': '1 000 à 10 000', 'ob.l.d': 'Plus de 10 000',
  'ob.q5': 'Où tu postes tes vidéos ?', 'ob.s.tiktok': 'TikTok', 'ob.s.reels': 'Reels', 'ob.s.shorts': 'YouTube Shorts',
  'ob.q6': 'Ce qui te bloque ?', 'ob.b.vues': 'Mes vidéos font peu de vues', 'ob.b.temps': 'Le montage me prend du temps', 'ob.b.idees': 'Je sais pas quoi poster',
  'ob.q7': 'Combien d’auditeurs par mois tu vises ?', 'ob.t.a': '1 000', 'ob.t.b': '10 000', 'ob.t.c': '100 000', 'ob.t.d': '1 million et plus',
  'ob.q8': 'Ton objectif ?', 'ob.o.son': 'Faire décoller un son', 'ob.o.poster': 'Poster plus souvent', 'ob.o.concerts': 'Remplir mes concerts',
  'ob.b0': 'Salut !', 'ob.b1': 'Enchanté, {name} !', 'ob.b1n': 'Enchanté !', 'ob.b2': '{list}, noté !', 'ob.b2n': 'C’est noté !', 'ob.b3': 'Trop bien !', 'ob.b3n': 'Ça viendra !', 'ob.b4': 'Je note tout', 'ob.b5': 'Bien, on part de là',
  'ob.b6': '{list}, top', 'ob.b6n': 'Ça marche', 'ob.b7': 'Merci de me le dire', 'ob.b8': 'Gros objectif, j’aime', 'ob.b9': 'C’est parti !',
  'ob.load': 'On analyse ton profil…', 'ob.ready': 'Ton analyse est prête', 'ob.readyP': 'Crée ton compte pour voir ton analyse.', 'ob.readyIn': 'Elle t’attend dans « Stats ».', 'ob.create': 'Crée ton compte pour la voir', 'ob.see': 'Voir mon analyse', 'ob.other': 'Dis-nous ce que tu fais', 'ob.need': 'Ton TikTok (et ton Spotify si ta musique est en ligne) : sans eux, « Stats » ne peut pas faire ton analyse.', 'ob.needOne': 'Il faut ton {site} pour faire ton analyse.', 'ob.req': 'obligatoire', 'ob.st.tt': 'On analyse ton TikTok…', 'ob.st.sp': 'On lit tes sorties Spotify…', 'ob.st.style': 'On regarde ton style : <b>{list}</b>', 'ob.st.goal': 'On compare avec ton objectif : <b>{v}</b> auditeurs', 'ob.st.posts': 'On prépare tes conseils pour {list}', 'ob.st.end': 'On écrit ton bilan…', 'ob.ln.from': 'Tu pars de <b>{v}</b> auditeurs par mois', 'ob.ln.genre': '{list} : coupes calées sur des tempos rapides', 'ob.ln.fmt': 'Format <b>9:16</b> pour {list}', 'ob.ln.goal': 'Objectif : <b>{v}</b> auditeurs par mois', 'ob.ln.none': 'Stalak coupe tes prises sur le rythme de ton son',
  'ob.plan': 'Ton plan est prêt, {name} !', 'ob.planN': 'Ton plan est prêt !',
  'ob.pl.who': '{genres}, sur {posts}', 'ob.pl.whoG': '{genres}', 'ob.pl.whoP': 'Sur {posts}', 'ob.pl.path': 'De {from} à {to} auditeurs par mois', 'ob.pl.to': 'Objectif : {to} auditeurs par mois',
  'ob.f.lt100': 'moins de 100', 'ob.f.100_1k': '100-1 000', 'ob.f.1k_10k': '1 000-10 000', 'ob.f.gt10k': 'plus de 10 000',
  'ob.pl.week': '3 vidéos par semaine, coupées sur le rythme', 'ob.pl.stats': 'Tes auditeurs suivis chaque semaine dans « Stats »', 'ob.pl.stats0': 'Tes auditeurs notés chaque semaine dans « Stats »', 'ob.badsp': 'Colle le lien de ton profil d’artiste Spotify (open.spotify.com/artist/…).', 'ob.pl.first': 'Ta 1re vidéo en 1 minute',
  'and': ' et '
},
en: {
  'lg.in': 'Good to see you <b>again</b>', 'lg.inS': 'Find your edits and your badges.', 'lg.up': 'Sign up, <b>it’s free</b>', 'lg.code': 'Check <b>your e-mail</b>', 'lg.forgot': 'Forgot your <b>password?</b>', 'lg.newpw': 'New <b>password</b>',
  'lg.bIn': 'Good to see you!', 'lg.bUp': 'Welcome!', 'lg.bCode': 'Almost done!', 'lg.bPw': 'Happens to everyone',
  'lg.cont': 'Continue', 'lg.mailPh': 'Your e-mail', 'lg.close': 'Close',
  'lg.bListen': 'I’m listening…', 'lg.bAt': 'The @ is missing', 'lg.bOk': 'Perfect!', 'lg.bGo': 'Let’s go!', 'lg.w1': 'Unlimited videos, even on free', 'lg.w2': 'Dropped a badge? 24 h to keep it', 'lg.w3': 'Your artist profile on every device', 'lg.vids': '{n} videos already made with Stalak',
  'pf.set': 'Account settings', 'pf.back': 'Back', 'pf.plan': 'My plan', 'pf.free': 'Free', 'pf.plans': 'See the plans', 'pf.tt': 'TikTok', 'pf.ttNo': 'Not linked', 'pf.ttLink': 'Link', 'pf.ttStats': 'My stats',
  'pf.gal': 'My edits', 'pf.lang': 'Language', 'pf.help': 'Help', 'pf.legal': 'Legal info and guides', 'pf.acct': 'Photo, name, password', 'pf.out': 'Sign out', 'pf.setT': 'Account settings',
  'lgl.t': 'Legal info and guides', 'lgl.x': 'Close',
  'sg.acc': 'Account', 'sg.stk': 'Stalak', 'sg.more': 'More', 'sg.prof': 'Profile', 'sg.profV': 'Photo, name', 'sg.sec': 'Sign-in & security', 'sg.secV': 'Email',
  'sg.again': 'See the tutorial again', 'sg.del': 'Delete my account', 'sg.name': 'Artist name', 'sg.nameP': 'Shown on your profile. Never on your videos.',
  'sg.incl': 'Included', 'sg.bill': 'Billing', 'sg.change': 'Change plan', 'sg.portal': 'Payment, invoices, cancel', 'sg.portalS': 'Opens Paddle, our payment partner',
  'sg.perM': '/month', 'sg.perY': '/year', 'sg.freeP': 'Unlimited videos, with the Stalak watermark.', 'sg.see': 'See the plans',
  'sg.delT': 'Your account and your edits saved online will be deleted.', 'sg.delP': 'Your plan stops at the end of the period already paid. This can’t be undone.',
  'sg.delGo': 'Delete my account', 'sg.keep': 'Keep my account', 'sg.mail': 'Email', 'sg.pw': 'Password', 'sg.linked': 'Linked accounts',
  'ptr.pull': 'Pull a bit more…', 'ptr.go': 'What’s new?', 'ptr.done': 'Up to date',
  'ob.skip': 'Skip', 'ob.back': 'Previous question', 'ob.next': 'Continue', 'ob.go': 'Make my first video', 'ob.multi': 'Pick as many as you like',
  'ob.q0': 'Your artist name?', 'ob.q0ph': 'Your name',
  'ob.q1': 'What do you make?', 'ob.g.rap': 'Rap', 'ob.g.drill': 'Drill', 'ob.g.chant': 'Singing', 'ob.g.autre': 'Other',
  'ob.q2': 'Is your music already on streaming platforms?', 'ob.p.oui': 'Yes, already out', 'ob.p.non': 'Not yet',
  'ob.badlink': 'This is not a {site} link. Fix it or clear it.', 'ob.q3': 'Paste your links', 'ob.q3h': 'We use them to track your streams',
  'ob.q4': 'How many monthly listeners do you have today?', 'ob.q4h': 'Look in Spotify for Artists',
  'ob.l.a': 'Under 100', 'ob.l.b': '100 to 1,000', 'ob.l.c': '1,000 to 10,000', 'ob.l.d': 'Over 10,000',
  'ob.q5': 'Where do you post your videos?', 'ob.s.tiktok': 'TikTok', 'ob.s.reels': 'Reels', 'ob.s.shorts': 'YouTube Shorts',
  'ob.q6': 'What is holding you back?', 'ob.b.vues': 'My videos get few views', 'ob.b.temps': 'Editing takes me too long', 'ob.b.idees': 'I don’t know what to post',
  'ob.q7': 'How many monthly listeners are you aiming for?', 'ob.t.a': '1,000', 'ob.t.b': '10,000', 'ob.t.c': '100,000', 'ob.t.d': '1 million and more',
  'ob.q8': 'Your goal?', 'ob.o.son': 'Make a song take off', 'ob.o.poster': 'Post more often', 'ob.o.concerts': 'Fill my shows',
  'ob.b0': 'Hey!', 'ob.b1': 'Nice to meet you, {name}!', 'ob.b1n': 'Nice to meet you!', 'ob.b2': '{list}, noted!', 'ob.b2n': 'Noted!', 'ob.b3': 'Love it!', 'ob.b3n': 'It will come!', 'ob.b4': 'Writing it all down', 'ob.b5': 'Good, we start from there',
  'ob.b6': '{list}, nice', 'ob.b6n': 'Works for me', 'ob.b7': 'Thanks for telling me', 'ob.b8': 'Big goal, I like it', 'ob.b9': 'Let’s go!',
  'ob.load': 'Analysing your profile…', 'ob.ready': 'Your analysis is ready', 'ob.readyP': 'Create your account to see your analysis.', 'ob.readyIn': 'It’s waiting for you in “Stats”.', 'ob.create': 'Create your account to see it', 'ob.see': 'See my analysis', 'ob.other': 'Tell us what you make', 'ob.need': 'Your TikTok (and your Spotify if your music is out): without them, “Stats” can’t make your analysis.', 'ob.needOne': 'We need your {site} to make your analysis.', 'ob.req': 'required', 'ob.st.tt': 'Analysing your TikTok…', 'ob.st.sp': 'Reading your Spotify releases…', 'ob.st.style': 'Looking at your style: <b>{list}</b>', 'ob.st.goal': 'Comparing with your goal: <b>{v}</b> listeners', 'ob.st.posts': 'Preparing your tips for {list}', 'ob.st.end': 'Writing your summary…', 'ob.ln.from': 'You start from <b>{v}</b> monthly listeners', 'ob.ln.genre': '{list}: cuts set to fast tempos', 'ob.ln.fmt': '<b>9:16</b> format for {list}', 'ob.ln.goal': 'Goal: <b>{v}</b> monthly listeners', 'ob.ln.none': 'Stalak cuts your takes to the beat of your song',
  'ob.plan': 'Your plan is ready, {name}!', 'ob.planN': 'Your plan is ready!',
  'ob.pl.who': '{genres}, on {posts}', 'ob.pl.whoG': '{genres}', 'ob.pl.whoP': 'On {posts}', 'ob.pl.path': 'From {from} to {to} monthly listeners', 'ob.pl.to': 'Goal: {to} monthly listeners',
  'ob.f.lt100': 'under 100', 'ob.f.100_1k': '100-1,000', 'ob.f.1k_10k': '1,000-10,000', 'ob.f.gt10k': 'over 10,000',
  'ob.pl.week': '3 videos a week, cut to the beat', 'ob.pl.stats': 'Your listeners tracked every week in “Stats”', 'ob.pl.stats0': 'Your listeners logged every week in “Stats”', 'ob.badsp': 'Paste the link of your Spotify artist profile (open.spotify.com/artist/…).', 'ob.pl.first': 'Your 1st video in 1 minute',
  'and': ' and '
} };
function t(k, v){ var s = (TX[M.lang()] || TX.en)[k]; if (s == null) s = TX.en[k] || k; if (v) for (var n in v) s = s.split('{' + n + '}').join(v[n]); return s; }
function low(a){ return a.map(function(x, i){ return i && /^[A-ZÀ-Ý][a-zà-ÿ]+$/.test(x) ? x.toLowerCase() : x; }); }
function list(a){ return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + t('and') + a[a.length - 1]; }

/* ---- style (phones only) -------------------------------------------------------------------------------------------- */
var CSS = '@media (max-width:899px),(hover:none) and (pointer:coarse) and (max-height:500px){'
// the scene: blue light, rays, snow, the ice at the top, a mound of snow
+ '.m2-scene{position:relative;height:214px;margin:0 -16px;overflow:hidden;background:radial-gradient(300px 300px at 50% 62%,#5aa0f5 0,#1f6fd6 55%,#1657b3 100%)}'
+ '.m2-rays{position:absolute;left:50%;top:-190px;width:640px;height:640px;margin-left:-320px;border-radius:50%;background:repeating-conic-gradient(from 4deg,rgba(255,255,255,.5) 0 9deg,transparent 9deg 22deg);-webkit-mask:radial-gradient(circle,#000 14%,transparent 60%);mask:radial-gradient(circle,#000 14%,transparent 60%);opacity:.22}'
+ '.m2-fl{position:absolute;border-radius:50%;background:#fff}'
+ '.m2-ice{position:absolute;top:-34px;left:0;width:100%;z-index:3;pointer-events:none}'
+ '.m2-mound{position:absolute;left:-40px;right:-40px;bottom:-116px;height:160px;border-radius:50%;background:#fff;border:3.5px solid #0a0d14;z-index:1}'
+ '.m2-masc{position:absolute;left:50%;bottom:10px;width:132px;height:159px;margin-left:-66px;background:var(--mascot) center bottom/contain no-repeat;z-index:2;filter:drop-shadow(0 6px 0 rgba(10,13,20,.25))}'
+ '.m2-bub{position:absolute;top:44px;left:calc(50% + 34px);max-width:42vw;background:#fff;color:#0a0d14;border:3px solid #0a0d14;border-radius:18px;padding:8px 12px;font:400 16px/1.1 var(--display);box-shadow:0 4px 0 #0a0d14;transform:rotate(5deg);z-index:4}'
+ '.m2-bub::after{content:"";position:absolute;left:18px;bottom:-11px;width:14px;height:14px;background:#fff;border-right:3px solid #0a0d14;border-bottom:3px solid #0a0d14;transform:rotate(45deg) skew(10deg,10deg)}'
+ '.m2-round{position:absolute;top:calc(max(14px,env(safe-area-inset-top,0px)) + 30px);left:16px;width:44px;height:44px;border-radius:50%;background:#fff;color:#0a0d14;border:3px solid #0a0d14;box-shadow:0 3px 0 #0a0d14;display:grid;place-items:center;padding:0;z-index:6}'
+ '.m2-round svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2.8;stroke-linecap:round;stroke-linejoin:round}'
+ '.m2-round.r{left:auto;right:16px}'
// ---- the sign-in, full screen
+ 'html.m2-login .acctpage{background:#fff}'
+ 'html.m2-login .ap-in{padding:0 16px calc(18px + env(safe-area-inset-bottom,0px));max-width:none;min-height:100%;box-sizing:border-box;display:flex;flex-direction:column}'
+ 'html.m2-login .ap-top{position:absolute;left:0;top:0;z-index:6;margin:0;padding:0}'
+ 'html.m2-login #apBack{position:absolute;top:calc(max(14px,env(safe-area-inset-top,0px)) + 30px);left:16px;width:44px;height:44px;min-height:0;border-radius:50%;padding:0;justify-content:center;background:#fff;border:3px solid #0a0d14;box-shadow:0 3px 0 #0a0d14}'
+ 'html.m2-login #apBack span{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}'
+ 'html.m2-login #apLogin{display:flex;flex-direction:column;flex:1}'
+ 'html.m2-login #apLogin[hidden]{display:none}'
+ 'html.m2-login #apLoginT{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}'
+ 'html.m2-login #apLogin .m2-lt{margin:16px 0 0;font:400 30px/1.08 var(--display);text-align:center;color:#0a0d14;text-shadow:none;text-wrap:balance;-webkit-text-stroke:0}html.m2-login #apLogin .m2-lt b{font-weight:400;color:#1f6fd6}.m2-ls{margin:8px 0 0;font:500 15px/1.35 var(--body);text-align:center;color:#3d4a63}.m2-ls[hidden]{display:none}'
+ 'html.m2-login .ap-noacct,html.m2-login .ap-why{margin:8px auto 0;max-width:21em;font:500 15px/1.4 var(--body);color:#3f5170;text-align:center;text-shadow:none}'
+ 'html.m2-login .ap-why:not([hidden]) ~ .ap-noacct,html.m2-login .ap-noacct.m2-off{display:none}'
+ 'html.m2-login .ap-auth{margin:14px 0 0;padding:0;border:0;box-shadow:none;background:none;border-radius:0}'
+ 'html.m2-login .ap-auth::before,html.m2-login .ap-auth::after{display:none}'
+ 'html.m2-login #apStepForm{display:flex;flex-direction:column}html.m2-login #apStepForm[hidden]{display:none}'
+ 'html.m2-login .ap-tabs{display:none}'
+ 'html.m2-login #apInF,html.m2-login #apUpF{order:1}html.m2-login .ap-social{order:2;display:flex;flex-direction:column;gap:10px;margin:0}html.m2-login .ap-social[hidden]{display:none}'
+ 'html.m2-login .ap-or{order:-1;margin:16px 0 4px}'
+ 'html.m2-login .ap-switch{order:3;margin-top:16px;text-align:center}'
+ 'html.m2-login .ap-field input{min-height:58px;border-radius:18px;border:3px solid #0a0d14;background:#eef6ff;box-shadow:inset 0 3px 0 #d6ecff;font-size:17px}'
+ 'html.m2-login .ap-eye{min-height:58px;border-radius:18px;border-width:3px}'
+ 'html.m2-login .ap-go,.m2-cont{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;min-height:62px;margin-top:14px;border-radius:18px;background:#1f6fd6;color:#fff;border:3.5px solid #0a0d14;box-shadow:0 6px 0 #0a0d14;font:400 23px/1 var(--display);text-shadow:0 2px 0 #0a0d14}'
+ 'html.m2-login .ap-go::before,html.m2-login .ap-go::after{display:none}'
+ 'html.m2-login .ap-go:active,.m2-cont:active{transform:translateY(3px);box-shadow:0 3px 0 #0a0d14}'
+ '.m2-cont svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:3;stroke-linecap:round;stroke-linejoin:round;filter:drop-shadow(0 2px 0 #0a0d14)}'
+ 'html.m2-login .ap-sso{min-height:58px;border-radius:18px;border:3px solid #0a0d14;background:#fff;box-shadow:0 5px 0 #d6ecff;font:600 17px var(--body)}'
+ 'html.m2-login .ap-uplegal{margin-top:14px;text-align:center;font-size:12.5px;color:#7a8aa6}'
// (2/12, « connexion vivante », demo v2) the scene is taller and alive: the badges turn around the mascot, the bubble has a face,
// the field says right or wrong, three lines say what an account is for, a line of trust under the form
+ 'html.m2-login #apLogin .m2-scene{height:var(--lgH,300px)}'
+ 'html.m2-login #apLogin{gap:0}html.m2-login #apLogin .m2-ls[hidden]{display:none}html.m2-login #apLogin .ap-auth{margin-top:20px}'
+ 'html.m2-login #apLogin .m2-masc{bottom:12px;height:calc(var(--lgH,300px)*.6);width:calc(var(--lgH,300px)*.4986);margin-left:calc(var(--lgH,300px)*-.2493);transform-origin:50% 100%}'
+ 'html.m2-login #apLogin .m2-bub{left:auto;right:max(10px,calc(50% - 168px));display:flex;align-items:center;gap:6px;white-space:nowrap;max-width:none}'
+ '.lg-face{flex:none;width:26px;height:26px}.lg-face[hidden]{display:none}'
+ '.lg-halo{position:absolute;left:50%;bottom:0;width:260px;height:260px;margin-left:-130px;border-radius:50%;background:radial-gradient(circle,rgba(255,236,170,.5),rgba(255,236,170,0) 68%);pointer-events:none}'
+ '.lg-drop{position:absolute;left:14.4%;top:50px;width:7px;height:10px;border-radius:50% 50% 50% 50%/60% 60% 40% 40%;background:#d6ecff;border:2px solid #0a0d14;opacity:0;z-index:3;pointer-events:none}'
+ '.lg-bd{position:absolute;left:0;top:0;width:52px;height:auto;z-index:1;opacity:0;pointer-events:none;filter:drop-shadow(0 0 1.5px rgba(10,13,20,.85));will-change:transform}'
+ '.lg-why{list-style:none;margin:12px auto 0;padding:0;width:max-content;max-width:100%}.lg-why[hidden]{display:none}'
+ '.lg-why li{display:flex;align-items:center;gap:10px;margin:0 0 7px;font:600 15px/1.25 var(--body);color:#22304a}.lg-why li:last-child{margin:0}'
+ '.lg-why i{flex:none;width:24px;height:24px;border-radius:50%;background:#d6ecff;border:2.5px solid #0a0d14;display:grid;place-items:center}.lg-why svg{width:13px;height:13px}'
+ 'html.m2-login .ap-field input.lg-ok{border-color:#1e9e57;background:#f0fff5 url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 24 24\'%3E%3Ccircle cx=\'12\' cy=\'12\' r=\'10.5\' fill=\'%232ecc71\' stroke=\'%230a0d14\' stroke-width=\'2\'/%3E%3Cpath d=\'M7 12.5l3.4 3.4L17 9\' fill=\'none\' stroke=\'%23fff\' stroke-width=\'2.6\' stroke-linecap=\'round\' stroke-linejoin=\'round\'/%3E%3C/svg%3E") no-repeat right 14px center/26px;box-shadow:none;padding-right:50px}'
+ 'html.m2-login .ap-field input.lg-warn{border-color:#f08c00;background:#fff7e8;box-shadow:none}'
+ 'html.m2-login .m2-cont{position:relative;overflow:hidden}'
+ '.lg-shine{position:absolute;top:-10px;left:-70px;width:44px;height:90px;background:linear-gradient(90deg,transparent,rgba(255,255,255,.6),transparent);transform:skewX(-20deg);pointer-events:none}'
+ '.lg-crack{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}.lg-crack path{fill:none;stroke:#fff;stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round}'
+ '.lg-shards{position:fixed;left:0;top:0;width:0;height:0;z-index:9000;pointer-events:none}.lg-shards i{position:absolute;left:0;top:0}'
+ '.lg-tr{margin:16px 0 0;text-align:center;font:700 13.5px/1.3 var(--body);color:#22304a}.lg-tr i{font-style:normal;color:#e8a400}.lg-tr[hidden],.lg-rv[hidden]{display:none}'
+ '.lg-rv{height:20px;margin:3px 0 0;overflow:hidden;text-align:center;font:500 italic 13px/20px var(--body);color:#5b6884;white-space:nowrap;text-overflow:ellipsis}'
// while someone types: only the scene, the field and the button (they stay above the keyboard)
+ 'html.m2-login.lg-typing #apLogin .m2-lt,html.m2-login.lg-typing #apLogin .m2-ls,html.m2-login.lg-typing #apLogin .lg-why,html.m2-login.lg-typing #apLogin .ap-noacct,html.m2-login.lg-typing #apLogin .ap-why,html.m2-login.lg-typing #apLogin .ap-social,html.m2-login.lg-typing #apLogin .ap-switch,html.m2-login.lg-typing #apLogin .lg-tr,html.m2-login.lg-typing #apLogin .lg-rv{display:none}'
// the e-mail first: the rest of the form comes after « Continuer »
+ '.m2-cont{display:none}'
+ 'html.m2-login .m2-e1 .m2-cont{display:flex}'
+ 'html.m2-login .m2-e1 form > .ap-field ~ .ap-field,html.m2-login .m2-e1 form > .ap-go,html.m2-login .m2-e1 form > .ap-note,html.m2-login .m2-e1 form > .ap-uplegal{display:none}'
+ 'html.m2-login .m2-e1 .ap-field > label{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}'
// ---- the profile, its own screen
+ 'html.m2-prof .acctpage{background:var(--ice,#d6ecff)}'
+ 'html.m2-prof .ap-top{display:none}'
+ 'html.m2-prof .ap-in{padding-top:0}'
+ 'html.m2-prof:not(.m2-set) #apAccount > :not(.m2-pf):not(.m2-sp){display:none}html.m2-prof.m2-sub .m2-pf{display:none !important}'
+ '.m2-pf{display:none}html.m2-prof:not(.m2-set) .m2-pf{display:block}'
+ 'html.m2-prof.m2-set .ap-top{display:block}html.m2-prof.m2-set .ap-in{padding-top:max(14px,env(safe-area-inset-top,0px))}html.m2-prof.m2-set #apAccT{color:#0a0d14;text-shadow:none}'
+ '.m2-pf .m2-scene{height:236px}.m2-pf .m2-mound{background:var(--ice,#d6ecff);bottom:-124px}'
+ '.m2-av{position:absolute;left:50%;top:56px;width:132px;height:132px;margin-left:-66px;border-radius:50%;border:4.5px solid #0a0d14;background:#d6ecff var(--mascot-head) center/118% no-repeat;z-index:3;box-shadow:0 6px 0 rgba(10,13,20,.25);display:grid;place-items:center;font:400 44px var(--display);color:#0a0d14;overflow:hidden}'
+ '.m2-av.has{background-size:cover}'
+ '.m2-who{position:relative;z-index:4;margin-top:-20px;text-align:center}'
// (3/12, owner's bug on iPhone: « sayso ski » cut next to CREATOR PLUS) the whole name, its outline too: it goes on two lines
// (and gets smaller when long), the plan's badge goes under it when there is no room beside it
+ '.m2-name{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:4px 10px;max-width:calc(100% - 32px);margin:0 auto;font:400 30px/1.12 var(--display);color:#0a0d14}'
+ '.m2-name span:first-child{min-width:0;max-width:100%;padding:4px 6px 6px;overflow:visible;white-space:normal;overflow-wrap:anywhere;text-wrap:balance}.m2-name.long{font-size:24px}.m2-name.xlong{font-size:20px}'
+ '.m2-badge{flex:none;padding:3px 10px;border-radius:999px;background:#0a0d14;color:#fff;font:400 13px/1.3 var(--display);letter-spacing:.04em;text-transform:uppercase}'
+ '.m2-mail{margin:2px 0 0;font:500 15px var(--body);color:#56657f;overflow:hidden;text-overflow:ellipsis}'
+ '.m2-cards{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:18px}.m2-cards.one{grid-template-columns:1fr}'
+ '.m2-card{display:block;width:100%;text-align:left;padding:13px 14px 12px;border-radius:20px;background:#fff;color:#0a0d14;border:3px solid #0a0d14;box-shadow:0 5px 0 #0a0d14;min-width:0}'
+ '.m2-card small{display:block;font:500 13px var(--body);color:#7a8aa6}.m2-card b{display:block;font:400 19px/1.2 var(--display);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.m2-card i{display:block;margin-top:2px;font:600 14px var(--body);font-style:normal;color:#1f6fd6}'
+ '.m2-card em{display:block;margin-top:3px;font:500 13.5px/1.35 var(--body);font-style:normal;color:#3f5170;white-space:normal}.m2-card.wide{grid-column:1/-1}'
+ '.m2-list{margin-top:14px;padding:4px 14px;border-radius:22px;background:#fff;border:3px solid #0a0d14;box-shadow:0 5px 0 #0a0d14}'
+ '.m2-row{display:flex;align-items:center;gap:12px;width:100%;min-height:58px;padding:6px 0;background:none;border:0;border-top:2px solid #e3f0ff;color:#0a0d14;font:600 17px var(--body);text-align:left}'
+ '.m2-row:first-child{border-top:0}.m2-row > u{flex:none;width:38px;height:38px;border-radius:12px;border:2.5px solid #0a0d14;background:#eef6ff;display:grid;place-items:center;text-decoration:none}'
+ '.m2-row > u svg{width:20px;height:20px;fill:none;stroke:#0a0d14;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}'
+ '.m2-row > span{flex:1;min-width:0}.m2-row > em{font:500 15px var(--body);font-style:normal;color:#7a8aa6}.m2-row > svg{flex:none;width:18px;height:18px;fill:none;stroke:#0a0d14;stroke-width:3;stroke-linecap:round;stroke-linejoin:round}'
+ '.m2-row .langsw{flex:none}'
+ '.m2-out{display:block;margin:18px auto 6px;padding:12px 18px;background:none;border:0;font:700 17px var(--body);color:#c0392b}'
// (3/12, reglages.png) the groups of the profile and the pages, one per subject: the app's background A with snow, white cards
// with the ink outline, an icon per row, the value on the right
+ '.m2-gl{margin:20px 4px 8px;font:700 13px/1 var(--body);letter-spacing:.08em;text-transform:uppercase;color:#fff;text-shadow:0 1px 0 #0a0d14,1px 0 0 #0a0d14,-1px 0 0 #0a0d14,0 -1px 0 #0a0d14}'
+ '.m2-pf .m2-list{margin-top:0}.m2-pf .m2-last{margin-top:22px}.m2-row > span small{display:block;font:500 13px/1.3 var(--body);color:#4b5872}'
+ '#m2Del > span{color:#c62828}.m2-row[hidden]{display:none}'
+ '.m2-sp{position:fixed;inset:0;z-index:8;overflow:auto;-webkit-overflow-scrolling:touch;padding:0 16px calc(104px + env(safe-area-inset-bottom,0px));box-sizing:border-box;'
+   'background:radial-gradient(2.5px 2.5px at 20px 30px,#fff 50%,transparent 52%) 0 0/190px 170px,radial-gradient(2px 2px at 90px 90px,#fff 50%,transparent 52%) 0 0/190px 170px,radial-gradient(3px 3px at 160px 40px,#fff 50%,transparent 52%) 0 0/190px 170px,'
+   'radial-gradient(70% 40% at 50% 0,rgba(255,255,255,.5),transparent 70%),linear-gradient(#1f6fd6,#8fc4ff 260px,#d6ecff 520px,#eef7ff)}'
+ '.m2-sp[hidden]{display:none}.m2-sph{display:flex;align-items:center;gap:12px;padding:max(14px,env(safe-area-inset-top,0px)) 0 16px}'
+ '.m2-spb{flex:none;width:44px;height:44px;display:grid;place-items:center;padding:0;border:3px solid #0a0d14;border-radius:50%;background:#fff;color:#0a0d14;box-shadow:0 3px 0 #0a0d14}'
+ '.m2-spb svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:3;stroke-linecap:round;stroke-linejoin:round}'
+ '.m2-sph h2{margin:0;min-width:0;font:400 28px/1.05 var(--display);color:#fff;-webkit-text-stroke:6px #0a0d14;paint-order:stroke fill;text-shadow:0 3px 0 #0a0d14;outline:none}'
+ '.m2-spc > .ap-card{margin:0 0 16px;border:3px solid #0a0d14;border-radius:22px;box-shadow:0 5px 0 #0a0d14}.m2-spc > .ap-card > h3{display:none}'
+ '.m2-spn{margin:10px 4px 0;font:500 14px/1.4 var(--body);color:#3f5170}'
+ '.m2-spcard{padding:16px;border:3px solid #0a0d14;border-radius:22px;background:#fff;box-shadow:0 5px 0 #0a0d14}'
+ '.m2-plan{display:flex;gap:14px;align-items:center}.m2-planE{flex:none;width:76px;height:76px;background:center/contain no-repeat}'
+ '.m2-plan .m2-badge{display:inline-block}.m2-price{margin:8px 0 0;font:400 28px/1 var(--display);color:#0a0d14}.m2-price small{font:600 15px var(--body);color:#4b5872}.m2-plan .m2-spn{margin:6px 0 0}'
+ '.m2-subl .ap-sub{margin:6px 0 0;font:500 14px/1.4 var(--body);color:#3f5170}.m2-subl .ap-subgo{display:inline;font-weight:700}.m2-ok > span{font-weight:600}.m2-ok > u svg{stroke:#11804a}'
+ '.m2-langs .m2-row{cursor:pointer}.m2-tick{visibility:hidden;font:800 20px/1 var(--body);color:#1f6fd6}.m2-sp [aria-pressed="true"] .m2-tick{visibility:visible}'
+ '.m2-del{text-align:center}.m2-delE{display:block;width:96px;height:96px;margin:0 auto;background:url(/emoji/sad.webp) center/contain no-repeat}'
+ '.m2-delT{margin:10px 0 0;font:400 22px/1.15 var(--display);color:#0a0d14}'
+ '.m2-bigb{display:flex;align-items:center;justify-content:center;width:100%;min-height:56px;margin-top:14px;border:3px solid #0a0d14;border-radius:18px;background:#fff;color:#0a0d14;box-shadow:0 4px 0 #0a0d14;font:400 20px/1 var(--display)}'
+ '.m2-bigb.red{margin-top:22px;background:#c62828;color:#fff}.m2-bigb:active,.m2-spb:active{transform:translateY(3px);box-shadow:0 1px 0 #0a0d14}'
// the legal links, in a sheet
+ '.m2-sheet{position:fixed;inset:0;z-index:120;background:rgba(10,13,20,.45);display:flex;align-items:flex-end}'
+ '.m2-sheet > div{width:100%;max-height:82svh;overflow-y:auto;box-sizing:border-box;padding:18px 18px calc(22px + env(safe-area-inset-bottom,0px));background:#fff;border-top:3.5px solid #0a0d14;border-radius:26px 26px 0 0}'
+ '.m2-sheet h2{margin:0 0 6px;font:400 24px var(--display);color:#0a0d14;text-shadow:none}.m2-sheet h3{margin:14px 0 2px;font:600 13px var(--body);color:#7a8aa6;text-transform:uppercase;letter-spacing:.05em}'
+ '.m2-sheet a{display:flex;align-items:center;min-height:46px;border-top:2px solid #e3f0ff;color:#0a0d14;font:600 16px var(--body);text-decoration:none}.m2-sheet h3 + a{border-top:0}'
+ '.m2-sheet .m2-x{display:block;width:100%;min-height:54px;margin-top:16px;border-radius:16px;background:#fff;border:3px solid #0a0d14;box-shadow:0 4px 0 #0a0d14;font:400 19px var(--display);color:#0a0d14}'
// ---- pull to refresh on « Montages »
+ '.m2-ptr{position:fixed;left:0;right:0;top:0;height:0;z-index:69;overflow:hidden;pointer-events:none;background:radial-gradient(300px 260px at 50% 46%,#5aa0f5 0,#1f6fd6 55%,#1657b3 100%)}'
+ '.m2-ptr b{position:absolute;left:0;right:0;top:calc(8px + env(safe-area-inset-top,0px));text-align:center;font:400 18px var(--display);color:#fff;text-shadow:0 2px 0 #0a0d14}'
+ '.m2-ptr i{position:absolute;left:50%;top:0;width:112px;height:112px;margin-left:-56px;background:var(--mascot-head) center/contain no-repeat;transform-origin:50% 100%}'
+ '.m2-ptr span{position:absolute;color:#fff;font:400 14px/1 var(--body)}'
+ 'html.m2-pull .acctpage{border-top:3.5px solid #0a0d14;border-radius:26px 26px 0 0;overflow:hidden}'
// ---- the onboarding
+ '.m2-ob{position:fixed;inset:0;z-index:210;display:flex;flex-direction:column;background:var(--ice,#d6ecff);color:#0a0d14;overflow:hidden;font-family:var(--body)}'
+ '.m2-ob .m2-scene{flex:none;margin:0;height:226px}.m2-ob .m2-mound{background:var(--ice,#d6ecff);bottom:-128px}'
+ '.ob-prog{position:absolute;left:72px;right:92px;top:calc(max(14px,env(safe-area-inset-top,0px)) + 45px);height:14px;box-sizing:border-box;border-radius:8px;border:3px solid #0a0d14;background:#fff;overflow:hidden;z-index:6}'
+ '.ob-prog i{position:absolute;inset:0;background:#ffd23f;transform-origin:0 50%;transform:scaleX(0)}'
+ '.ob-skip{position:absolute;right:8px;top:calc(max(14px,env(safe-area-inset-top,0px)) + 30px);min-height:44px;padding:0 10px;background:none;border:0;color:#fff;font:700 15px var(--body);z-index:6;text-shadow:0 1px 0 rgba(10,13,20,.5)}'
+ '.ob-m{position:absolute;left:50%;bottom:4px;width:128px;height:128px;margin-left:-80px;z-index:2}.ob-m img{position:absolute;inset:0;width:100%;height:100%;opacity:0}.ob-m img.on{opacity:1}'
+ '.m2-ob .m2-bub{top:88px;left:calc(50% + 30px);font-size:15px;transform-origin:0 100%}'
+ '.ob-qs{position:relative;flex:1;min-height:0}'
+ '.ob-q{position:absolute;inset:0;overflow-y:auto;padding:14px 20px 14px;box-sizing:border-box;display:none}.ob-q.on{display:block}'
+ '.ob-q h1{margin:0;font:400 28px/1.08 var(--display);text-align:center;color:#0a0d14;text-shadow:none;text-wrap:balance}'
+ '.ob-hint{margin:6px 0 0;text-align:center;font:600 14px var(--body);color:#1f6fd6}'
+ '.ob-ops{display:flex;flex-direction:column;gap:11px;margin-top:16px}.ob-ops.grid{flex-direction:row;flex-wrap:wrap}.ob-ops.grid .ob-op{width:calc(50% - 6px)}'
+ '.ob-op{position:relative;display:flex;align-items:center;gap:11px;width:100%;min-height:56px;box-sizing:border-box;padding:6px 14px;border-radius:17px;border:3px solid #0a0d14;background:#fff;box-shadow:0 4px 0 #0a0d14;color:#0a0d14;font:700 17px/1.2 var(--body);text-align:left}'
+ '.ob-op > i{font-style:normal;font-size:22px;flex:none}.ob-op > span{flex:1;min-width:0}'
+ '.ob-op .ck{flex:none;width:24px;height:24px;box-sizing:border-box;border-radius:8px;border:2.5px solid #0a0d14;background:#fff;color:transparent;font:900 15px/19px var(--body);text-align:center}'
+ '.ob-op[aria-pressed="true"]{background:#1f6fd6;color:#fff}.ob-op[aria-pressed="true"] .ck{background:#ffd23f;color:#0a0d14}'
+ '.ob-in{display:flex;align-items:center;gap:11px;min-height:56px;box-sizing:border-box;padding:4px 14px;border-radius:17px;border:3px solid #0a0d14;background:#fff;box-shadow:inset 0 4px 0 #eaf4ff}'
+ '.ob-in > i{flex:none;width:30px;height:30px;border-radius:9px;border:2px solid #0a0d14;font:900 15px/26px var(--body);font-style:normal;text-align:center;color:#fff}'
+ '.ob-in label{flex:1;min-width:0;display:block;font:600 12px var(--body);color:#7a8aa6}.ob-in input{display:block;width:100%;min-height:26px;padding:0;border:0;outline:0;background:none;box-shadow:none;font:600 16px var(--body);color:#0a0d14;border-radius:0}'
+ '.ob-in[data-l]{flex-wrap:wrap}.ob-in.bad{border-color:#c62828}.ob-bad{flex:0 0 100%;padding:2px 0 6px 41px;font:600 13px/1.3 var(--body);font-style:normal;color:#b3261e}.ob-bad[hidden]{display:none}'
+ '.ob-other{margin-top:12px}.ob-other[hidden]{display:none}.ob-need{margin:12px 2px 0;font:600 14px/1.4 var(--body);color:#3d4a63}.ob-req{font:800 11px/1 var(--body);color:#b3261e;text-transform:uppercase;letter-spacing:.04em}.ob-req[hidden]{display:none}'
+ '.ob-lock{position:relative;margin:14px 0 6px;padding:16px;border:3px solid #0a0d14;border-radius:22px;background:#fff;box-shadow:0 5px 0 #0a0d14;overflow:hidden}.ob-fake{display:flex;align-items:flex-end;gap:8px;height:110px;filter:blur(7px)}.ob-fake i{flex:1;border-radius:8px 8px 0 0;background:#1f6fd6}.ob-fake i:nth-child(1){height:30%}.ob-fake i:nth-child(2){height:48%}.ob-fake i:nth-child(3){height:40%}.ob-fake i:nth-child(4){height:66%}.ob-fake i:nth-child(5){height:58%}.ob-fake i:nth-child(6){height:82%}.ob-fake i:nth-child(7){height:95%}'
+ '.ob-fl{margin-top:14px;filter:blur(6px)}.ob-fl b{display:block;height:12px;margin:8px 0;border-radius:6px;background:#c9dcf3}.ob-fl b:nth-child(2){width:80%}.ob-fl b:nth-child(3){width:60%}.ob-pad{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:66px;height:66px;border-radius:50%;border:3px solid #0a0d14;background:#ffd23f;box-shadow:0 4px 0 #0a0d14;display:grid;place-items:center;font-size:30px}'
+ '.ob-in.big{min-height:66px}.ob-in.big input{font:700 24px var(--body);text-align:center;min-height:44px}'
+ '.ob-in:focus-within{box-shadow:inset 0 4px 0 #eaf4ff,0 0 0 3px #1f6fd6}'
+ '.ob-in .ok{flex:none;width:24px;height:24px;border-radius:50%;background:#2ecc71;border:2px solid #0a0d14;color:#fff;font:900 14px/20px var(--body);text-align:center;transform:scale(0)}.ob-in.has .ok{transform:scale(1)}'
+ '@media (max-width:359px){.ob-ops.grid .ob-op{width:100%}.ob-q h1{font-size:25px}}'
+ '.ob-foot{flex:none;padding:8px 20px calc(18px + env(safe-area-inset-bottom,0px))}'
+ '.ob-cta{display:block;width:100%;min-height:62px;border-radius:19px;background:#1f6fd6;color:#fff;border:3.5px solid #0a0d14;box-shadow:0 6px 0 #0a0d14;font:400 23px/1 var(--display);text-shadow:0 2px 0 #0a0d14}'
+ '.ob-cta:active{transform:translateY(3px);box-shadow:0 3px 0 #0a0d14}'
+ '.ob-load{position:absolute;inset:0;z-index:8;display:none;flex-direction:column;align-items:center;justify-content:center;padding:20px;box-sizing:border-box;background:radial-gradient(340px 340px at 50% 40%,#5aa0f5 0,#1f6fd6 55%,#1657b3 100%);color:#fff;text-align:center}'
+ '.ob-load.on{display:flex}.ob-ring{position:relative;width:190px;height:190px}.ob-ring svg{width:100%;height:100%}'
+ '.ob-ring img{position:absolute;left:50%;top:50%;width:104px;height:104px;margin:-60px 0 0 -52px;transform-origin:50% 100%}'
+ '.ob-pct{margin-top:10px;font:400 34px var(--display);text-shadow:0 3px 0 #0a0d14}.ob-lt{margin-top:2px;font:600 17px var(--body)}'
+ '.ob-lns{position:relative;width:100%;height:84px;margin-top:20px}'
+ '.ob-ln{position:absolute;left:0;right:0;top:0;display:flex;align-items:center;gap:10px;padding:12px 14px;border-radius:17px;background:#fff;color:#0a0d14;border:3px solid #0a0d14;box-shadow:0 4px 0 #0a0d14;font:600 16px/1.25 var(--body);text-align:left;opacity:0}'
+ '.ob-ln u{flex:none;font-size:22px;text-decoration:none}.ob-ln b{color:#1f6fd6}'
+ '.ob-plan{display:flex;flex-direction:column;gap:9px;margin-top:16px;padding:14px;border-radius:20px;background:#fff;border:3px solid #0a0d14;box-shadow:0 5px 0 #0a0d14}'
+ '.ob-plan div{display:flex;align-items:flex-start;gap:10px;font:600 16px/1.3 var(--body)}.ob-plan u{flex:none;width:22px;height:22px;border-radius:50%;background:#1f6fd6;color:#fff;font:900 13px/22px var(--body);text-align:center;text-decoration:none}'
+ '}';
var st = el('style'); st.textContent = CSS; D.head.appendChild(st);

function flakes(host, n, seed, h){ var s = seed; function R(){ return (s = s * 16807 % 2147483647) / 2147483647; }
  for (var i = 0; i < n; i++){ var f = el('div', 'm2-fl'), z = 3 + R() * 6; f.style.cssText = 'left:' + (R() * 100) + '%;top:' + (8 + R() * (h - 30)) + 'px;width:' + z + 'px;height:' + z + 'px;opacity:' + (0.3 + R() * 0.5); host.appendChild(f); } }
var ICE = '<svg class="m2-ice" viewBox="0 0 390 96" aria-hidden="true" focusable="false"><path d="M-5 -5H395V50H340Q334 70 328 82Q321 68 316 50H250Q244 74 238 88Q231 72 226 50H150Q144 68 138 78Q131 66 126 50H70Q64 74 58 90Q51 72 46 50H-5Z" fill="#fff" stroke="#0a0d14" stroke-width="5" stroke-linejoin="round"/></svg>';
function scene(extra, seed){ var s = el('div', 'm2-scene', '<div class="m2-rays"></div>' + ICE + '<div class="m2-mound"></div>' + (extra || '')); s.setAttribute('aria-hidden', 'false'); flakes(s, 22, seed || 9, 190); return s; }
var CHEV = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M9 5l7 7-7 7"/></svg>';

/* ---- 1. the sign-in --------------------------------------------------------------------------------------------------- */
/* (2/12, « connexion vivante », demo v2 validated by the owner) The scene lives all the time (snow falling, slow rays, a drop
   from a stalactite, the mascot breathing and waving, six badges turning around it like a carousel). The mascot answers the
   typing through its bubble (listening, « the @ is missing », « perfect »). « Continuer » shines now and then, and its ice
   cracks and bursts on the tap. Under the form: the real note of the reviews and the real number of videos, with real
   sentences of the reviews. While someone types, only the scene, the field and the button stay, above the keyboard, and
   everything slows down. With « reduce motion »: nothing moves, the badges stand around the mascot, the words still change.
   Nothing here changes the forms nor what goes to the server. */
var lgScene, lgT, lgS, lgBub, lgBubT, lgFace, lgWhy, lgTr, lgRv, e1 = true, lgKey = '';
var LG = { h: 300, a: 0, grow: 0, pop: 1, bd: [], loops: [], spin: null, typing: false, off: 0, feel: '', feelT: 0, rv: [], rvI: 0, rvT: 0, tot: 0 };
var LG_BADGES = ['glace', 'dollars', 'lunettes', 'spirale', 'couronne', 'grillz'];
var LG_WHY = ['<path d="M12 12c-2-2.6-3.6-4-5.5-4a4 4 0 0 0 0 8c1.9 0 3.5-1.4 5.5-4zm0 0c2 2.6 3.6 4 5.5 4a4 4 0 0 0 0-8c-1.9 0-3.5 1.4-5.5 4z" fill="none" stroke="#0a0d14" stroke-width="2.6" stroke-linejoin="round"/>', '<circle cx="12" cy="12" r="9" fill="none" stroke="#0a0d14" stroke-width="2.8"/><path d="M12 7v5l3 2" fill="none" stroke="#0a0d14" stroke-width="2.8" stroke-linecap="round"/>', '<rect x="6" y="2" width="12" height="20" rx="3" fill="none" stroke="#0a0d14" stroke-width="2.8"/>'];   // (3/12, owner) the 3 lines: unlimited videos (infinity), 24 h to keep a badge (clock), every device (phone)
function lgBaseH(){ return Math.round(Math.max(200, Math.min(320, W.innerHeight * 0.36))); }
function lgSetH(h, now){ h = Math.round(h); if (h === LG.h && !now) return;
  var tw = !now && play(function(g){ var o = { h: LG.h }; return g.to(o, { h: h, duration: 0.3, ease: 'power3.inOut', onUpdate: function(){ LG.h = o.h; lgScene.style.setProperty('--lgH', o.h + 'px'); lgPlace(); } }); });
  if (!tw){ LG.h = h; lgScene.style.setProperty('--lgH', h + 'px'); lgPlace(); } }
// the carousel: in front of the mascot at the bottom, behind it at the top
function lgPlace(){ if (!lgScene || !LG.bd.length) return;
  var w = lgScene.clientWidth || 390, h = LG.h, n = LG.bd.length, z = Math.max(26, h * 0.17), k = z / 52;
  var cx = w / 2, cy = h - 12 - h * 0.25, rx = Math.min(w * 0.39, h * 0.62) * LG.grow * LG.pop, ry = h * 0.135 * LG.grow * LG.pop, now = LG.a;
  for (var i = 0; i < n; i++){ var th = now + i * 6.2832 / n, c = Math.cos(th), sn = Math.sin(th), b = LG.bd[i];
    var x = cx + rx * c - 26, y = cy + ry * sn - 0.09 * rx * c - 29 + Math.sin(now * 3 + i * 1.3) * 3, sc = k * (0.84 + 0.26 * sn) * (0.3 + 0.7 * LG.grow);
    b.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px) rotate(' + (Math.sin(now * 2 + i * 2.1) * 7).toFixed(1) + 'deg) scale(' + sc.toFixed(3) + ')';
    b.style.zIndex = sn > 0 ? 3 : 1; b.style.opacity = Math.min(1, LG.grow * 3); } }
function lgSay(k, face){ if (!lgBub) return; var txt = t(k); if (lgBubT.textContent === txt && (lgFace.dataset.f || '') === (face || '')) return;
  lgBubT.textContent = txt; lgFace.dataset.f = face || ''; lgFace.hidden = !face; if (face) lgFace.src = '/emoji/' + face + '.webp?v=2';
  play(function(g){ return g.fromTo(lgBub, { scale: 0.8 }, { scale: 1, duration: 0.3, ease: 'back.out(2.5)', transformOrigin: '20% 100%', overwrite: 'auto' }); }); }
function lgHop(px){ play(function(g){ return g.fromTo($('.m2-masc', lgScene), { y: 0 }, { y: -px, duration: 0.16, ease: 'power2.out', yoyo: true, repeat: 1, overwrite: 'auto' }); }); }
// what the e-mail looks like, said softly: nothing here blocks the form (its own checks stay as they are)
function lgFeel(inp){ var v = (inp.value || '').trim(), f = !v ? '' : /^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(v) && inp.checkValidity() ? 'ok' : v.indexOf('@') < 0 && v.length >= 4 ? 'at' : '';
  inp.classList.toggle('lg-ok', f === 'ok'); inp.classList.toggle('lg-warn', f === 'at');
  if (f === LG.feel) return; LG.feel = f;
  if (f === 'ok'){ lgSay('lg.bOk', 'cool'); lgHop(12); } else if (f === 'at'){ lgSay('lg.bAt', 'shock'); lgHop(7); } else lgSay('lg.bListen', 'focus'); }
function lgMail(x){ return x && x.tagName === 'INPUT' && x.type === 'email' && $('#apLogin').contains(x); }
function lgAvail(){ var vv = W.visualViewport; return vv && vv.height ? vv.height : W.innerHeight; }
function lgFit(){ if (!LG.typing) return; var one = lgE1() || M.step() !== 'form';
  lgSetH(Math.max(120, Math.min(lgBaseH(), lgAvail() - (one ? 196 : 330))));
  try { var pg = $('#acctPage'), inr = $('.ap-in', pg); if (one){ if (pg) pg.scrollTop = 0; if (inr) inr.scrollTop = 0; W.scrollTo(0, 0); } } catch(e){} }
function lgTyping(on){ clearTimeout(LG.off); if (on === LG.typing) { if (on) lgFit(); return; }
  LG.typing = on; root.classList.toggle('lg-typing', on);
  LG.loops.forEach(function(l){ if (l.lgCalm === 'pause') l.paused(on); else l.timeScale(on ? 0.4 : 1); });
  if (on) lgFit(); else { lgSetH(lgBaseH());
    play(function(g){ return g.fromTo([lgT, lgS, lgWhy, lgTr, lgRv, $('.ap-social', $('#apLogin')), $('.ap-switch', $('#apLogin'))].filter(Boolean), { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.28, ease: 'power3.out', stagger: 0.03, clearProps: 'opacity,transform' }); }); } }
// the loops of the scene: started when the screen opens, stopped when it closes
function lgLive(){ lgStop(); if (!lgScene) return;
  LG.grow = 1; LG.pop = 1; lgPlace();
  play(function(g){ var L = LG.loops, masc = $('.m2-masc', lgScene), H = function(){ return LG.h; };
    function keep(tw, calm){ tw.lgCalm = calm || 'slow'; L.push(tw); return tw; }
    LG.grow = 0; keep(g.to(LG, { grow: 1, duration: 0.9, ease: 'power3.out', delay: 0.25, onUpdate: lgPlace }));
    LG.spin = keep(g.to(LG, { a: '+=6.2832', duration: 10, ease: 'none', repeat: -1, onUpdate: lgPlace }));
    $$('.m2-fl', lgScene).forEach(function(f, i){ var d = 5 + (i * 37 % 50) / 10; f.style.top = '-12px';
      keep(g.fromTo(f, { y: 0, x: 0 }, { y: function(){ return H() + 24; }, x: (i % 5 - 2) * 9, duration: d, ease: 'none', repeat: -1, repeatRefresh: true })).progress((i * 0.137) % 1); });
    keep(g.to($('.m2-rays', lgScene), { rotation: 360, duration: 90, ease: 'none', repeat: -1 }));
    keep(g.fromTo($('.lg-halo', lgScene), { opacity: 0.7, scale: 0.95 }, { opacity: 1, scale: 1.05, duration: 2, ease: 'sine.inOut', yoyo: true, repeat: -1 }));
    keep(g.timeline({ repeat: -1, repeatDelay: 6.5, delay: 2 }).fromTo($('.lg-drop', lgScene), { opacity: 1, y: 0, scaleY: 0.7 }, { y: function(){ return H() * 0.72; }, scaleY: 1.2, duration: 0.9, ease: 'power2.in' }).to($('.lg-drop', lgScene), { opacity: 0, duration: 0.1 }, 0.82), 'pause');
    keep(g.to(masc, { scaleY: 1.018, scaleX: 0.992, duration: 1.1, ease: 'sine.inOut', yoyo: true, repeat: -1 }));
    keep(g.timeline({ repeat: -1, repeatDelay: 3.4, delay: 0.9 }).to(masc, { rotation: 3, duration: 0.35, ease: 'sine.inOut', yoyo: true, repeat: 5 }), 'pause');
    keep(g.timeline({ repeat: -1, repeatDelay: 4.2, delay: 1.6 }).fromTo('.lg-shine', { x: 0 }, { x: 460, duration: 0.7, ease: 'power2.inOut' }), 'pause');
    return L[0]; });
  lgTrust(); }
function lgStop(){ LG.loops.forEach(function(l){ try { l.kill(); } catch(e){} }); LG.loops = []; LG.spin = null; clearInterval(LG.rvT); LG.rvT = 0; }
// the line of trust: the note written in the page from the reviews, the number of videos the home page asked the server
function lgTrust(){ if (!lgTr) return;
  var p = M.proof ? M.proof() : null, loc = fr() ? 'fr-FR' : 'en-US', parts = [];
  if (p && p.mean >= 1 && p.mean <= 5) parts.push('<i aria-hidden="true">★</i> ' + p.mean.toLocaleString(loc, { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + '/5');
  if (p && p.total > 0) parts.push(esc(t('lg.vids', { n: Math.round(p.total).toLocaleString(loc) })));
  lgTr.innerHTML = parts.join(' · '); lgTr.hidden = !parts.length;
  // one short sentence of each real review, word for word
  LG.rv = $$('.rv-list li').map(function(li){ var q = $('blockquote', li), who = $('.rv-who', li); if (!q || !who) return null;
    var ss = (q.textContent.match(/[^.!?…]+[.!?…]+/g) || []).map(function(x){ return x.trim(); }).filter(function(x){ return x.length >= 14 && x.length <= 46; }).sort(function(a, b){ return a.length - b.length; });
    return ss.length ? '« ' + ss[0] + ' » — ' + who.textContent.split('·')[0].trim() : null; }).filter(Boolean);
  if (!fr()) LG.rv = LG.rv.map(function(x){ return x.replace('« ', '“').replace(' » — ', '” — '); });
  lgRv.hidden = !LG.rv.length || !parts.length; if (lgRv.hidden) return;
  LG.rvI = 0; lgRv.textContent = LG.rv[0]; clearInterval(LG.rvT);
  if (LG.rv.length > 1 && !M.calm()) LG.rvT = setInterval(function(){ if (LG.typing || D.hidden) return; LG.rvI = (LG.rvI + 1) % LG.rv.length;
    var tw = play(function(g){ return g.timeline().to(lgRv, { opacity: 0, y: -8, duration: 0.25, ease: 'power2.in' }).add(function(){ lgRv.textContent = LG.rv[LG.rvI]; }).fromTo(lgRv, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.3, ease: 'power3.out', clearProps: 'opacity,transform' }); });
    if (!tw) lgRv.textContent = LG.rv[LG.rvI]; }, 3600); }
// the ice of « Continuer »: a picture of the button stays where it was, cracks, then bursts (pieces fly), the mascot jumps and
// the badges take a fast turn. Only a picture: the form has already moved on (the keyboard goes to the password within the tap).
function lgBurst(btn){
  var r = btn.getBoundingClientRect(); if (!r.width) return;
  play(function(g){ var tl = g.timeline(), box = el('div', 'lg-shards'); D.body.appendChild(box);
    var gh = btn.cloneNode(true); gh.removeAttribute('id'); gh.setAttribute('aria-hidden', 'true'); gh.tabIndex = -1; gh.className = 'm2-cont lg-ghost';
    gh.style.cssText = 'display:flex;position:absolute;left:' + r.left + 'px;top:' + r.top + 'px;width:' + r.width + 'px;height:' + r.height + 'px;min-height:0;margin:0;box-sizing:border-box';
    gh.insertAdjacentHTML('beforeend', '<svg class="lg-crack" viewBox="0 0 300 62" preserveAspectRatio="none" aria-hidden="true"><path d="M150 31L126 9 108 15 86 3"/><path d="M150 31L180 13 200 21 230 5"/><path d="M150 31L133 50 100 54 74 61"/><path d="M150 31L174 53 214 47 254 60"/></svg>'); box.appendChild(gh);
    $$('.lg-crack path', gh).forEach(function(pa, i){ var L = 120; try { L = pa.getTotalLength(); } catch(e){} pa.style.strokeDasharray = L; pa.style.strokeDashoffset = L; tl.to(pa, { strokeDashoffset: 0, duration: 0.16, ease: 'power2.out' }, i * 0.025); });
    tl.to(gh, { opacity: 0, scale: 1.05, duration: 0.2, ease: 'power2.out' }, 0.2);
    var cx = r.left + r.width / 2, cy = r.top + r.height / 2, sd = 11; function R(){ return (sd = sd * 16807 % 2147483647) / 2147483647; }
    for (var i = 0; i < 22; i++){ var s = el('i'), a = R() * 6.2832, d = 90 + R() * 150, z = 12 + R() * 18;
      s.style.cssText = 'width:' + z + 'px;height:' + z + 'px;margin:' + (-z / 2) + 'px;opacity:0;background:' + ['#8fd0ff', '#5fb4ff', '#d6ecff'][i % 3] + ';clip-path:' + ['polygon(50% 0,100% 40%,60% 100%,0 55%)', 'polygon(0 0,100% 30%,40% 100%)', 'polygon(30% 0,100% 60%,0 100%)'][i % 3]; box.appendChild(s);
      tl.fromTo(s, { opacity: 1, x: cx + (R() - 0.5) * r.width * 0.7, y: cy, rotation: 0 }, { x: cx + Math.cos(a) * d, y: cy + Math.sin(a) * d * 0.7 - 40, rotation: (R() - 0.5) * 540, opacity: 0, duration: 0.75, ease: 'power2.out' }, 0.2); }
    tl.fromTo($('.m2-masc', lgScene), { y: 0 }, { y: -Math.round(LG.h * 0.14), duration: 0.24, ease: 'power2.out', yoyo: true, repeat: 1 }, 0.2);
    if (LG.spin) tl.fromTo(LG.spin, { timeScale: 7 }, { timeScale: 0.4, duration: 1.2, ease: 'power2.out' }, 0.2);
    tl.fromTo(LG, { pop: 1.2 }, { pop: 1, duration: 0.9, ease: 'power2.out', onUpdate: lgPlace }, 0.2);
    tl.add(function(){ if (box.parentNode) box.parentNode.removeChild(box); }, 1.05);
    return tl; }); }
function lgBuild(){
  var v = $('#apLogin'); if (!v || lgScene) return;
  lgScene = scene('<div class="lg-halo"></div><div class="lg-drop"></div><div class="m2-masc"></div><div class="m2-bub"><img class="lg-face" alt="" width="26" height="26" hidden><span role="status"></span></div>', 9);
  lgBub = $('.m2-bub', lgScene); lgBubT = $('span', lgBub); lgFace = $('.lg-face', lgBub);
  var all = M.badges ? M.badges() : [];
  LG_BADGES.forEach(function(id){ var b = all.filter(function(x){ return x.id === id; })[0]; if (!b) return; var i = el('img', 'lg-bd'); i.alt = ''; i.width = 52; i.loading = 'lazy'; i.src = b.src; lgScene.insertBefore(i, $('.m2-masc', lgScene)); LG.bd.push(i); });
  lgT = el('h2', 'm2-lt'); lgT.setAttribute('aria-hidden', 'true'); lgS = el('p', 'm2-ls');
  lgWhy = el('ul', 'lg-why', LG_WHY.map(function(d){ return '<li><i><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + d + '</svg></i><span></span></li>'; }).join(''));
  lgTr = el('p', 'lg-tr'); lgRv = el('p', 'lg-rv'); lgTr.hidden = lgRv.hidden = true;
  v.insertBefore(lgWhy, v.firstChild); v.insertBefore(lgS, v.firstChild); v.insertBefore(lgT, v.firstChild); v.insertBefore(lgScene, v.firstChild);
  var auth = $('.ap-auth', v); if (auth){ auth.parentNode.insertBefore(lgRv, auth.nextSibling); auth.parentNode.insertBefore(lgTr, lgRv); }
  LG.h = lgBaseH(); lgScene.style.setProperty('--lgH', LG.h + 'px');
  // « Continuer »: the e-mail first, then the rest of the same form
  ['#apInF', '#apUpF'].forEach(function(id){ var f = $(id); if (!f) return;
    var b = el('button', 'm2-cont', '<span></span><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5 12h14M13 6l6 6-6 6"/></svg><i class="lg-shine" aria-hidden="true"></i>'); b.type = 'button';
    var first = $('.ap-field', f); first.parentNode.insertBefore(b, first.nextSibling);
    b.addEventListener('click', function(){ lgNext(f); });
  });
  v.addEventListener('submit', function(ev){ var f = ev.target; if (!lgE1() || !f || (f.id !== 'apInF' && f.id !== 'apUpF')) return; ev.preventDefault(); ev.stopImmediatePropagation(); lgNext(f); }, true);
  // the mascot listens: the bubble follows the e-mail; while a field has the keyboard, the page makes room
  v.addEventListener('focusin', function(ev){ var x = ev.target; if (!x || x.tagName !== 'INPUT' || !root.classList.contains('m2-login')) return;
    lgTyping(true); if (lgMail(x)){ LG.feel = '~'; lgFeel(x); } });
  v.addEventListener('focusout', function(){ clearTimeout(LG.off); LG.off = setTimeout(function(){ var a = D.activeElement; if (a && a.tagName === 'INPUT' && v.contains(a)) return; lgTyping(false); }, 260); });
  v.addEventListener('input', function(ev){ var x = ev.target; if (!lgMail(x)) return; clearTimeout(LG.feelT);
    if (/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(x.value.trim()) || !x.value.trim()) lgFeel(x); else { if (LG.feel === 'ok' || LG.feel === 'at'){ x.classList.remove('lg-ok'); if (x.value.indexOf('@') >= 0){ x.classList.remove('lg-warn'); LG.feel = ''; lgSay('lg.bListen', 'focus'); } } LG.feelT = setTimeout(function(){ lgFeel(x); }, 900); } });
  if (W.visualViewport) W.visualViewport.addEventListener('resize', function(){ if (root.classList.contains('m2-login')) lgFit(); });
  W.addEventListener('resize', function(){ if (!lgScene || !root.classList.contains('m2-login')) return; if (LG.typing) lgFit(); else lgSetH(lgBaseH(), true); });
}
function lgE1(){ return root.classList.contains('m2-login') && $('#apStepForm').classList.contains('m2-e1'); }
function lgNext(f){
  var mail = $('input[type=email]', f); if (!mail) return;
  if (!mail.value.trim() || !mail.checkValidity()){ try { mail.reportValidity(); } catch(e){} mail.focus(); return; }
  clearTimeout(LG.off); clearTimeout(LG.feelT); lgSay('lg.bGo', 'cool'); LG.feel = 'go'; lgBurst($('.m2-cont', f));
  e1 = false; $('#apStepForm').classList.remove('m2-e1');
  var rest = $$('.ap-field ~ .ap-field, .ap-go, .ap-note, .ap-uplegal', f).filter(function(x){ return x.parentNode === f; });
  play(function(g){ return g.fromTo(rest, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.3, ease: 'power3.out', stagger: 0.05, delay: 0.18, clearProps: 'opacity,transform' }); });
  var pw = $('input[type=password]', f); if (pw) try { pw.focus({ preventScroll: true }); pw.scrollIntoView({ block: 'center', behavior: M.calm() ? 'auto' : 'smooth' }); } catch(e){}
  lgRender(true, false);
}
function lgRender(on, fresh){
  root.classList.toggle('m2-login', on); if (!on){ if (lgScene){ lgStop(); clearTimeout(LG.off); LG.typing = false; root.classList.remove('lg-typing'); lgKey = ''; } return; }
  lgBuild();
  var step = M.step(), mode = M.mode(), k = step === 'form' ? mode : step;
  if (fresh) e1 = true;
  var hasPw = $$('#apInPw, #apUpPw').some(function(i){ return i.value; });
  $('#apStepForm').classList.toggle('m2-e1', e1 && step === 'form' && !hasPw);
  var key = k + '|' + M.lang();
  var title = k === 'in' ? 'lg.in' : k === 'up' ? 'lg.up' : k === 'code' ? 'lg.code' : k === 'newpw' ? 'lg.newpw' : 'lg.forgot';
  var bub = k === 'in' ? 'lg.bIn' : k === 'up' ? 'lg.bUp' : k === 'code' ? 'lg.bCode' : 'lg.bPw';
  $$('#apInMail, #apUpMail, #apFgMail').forEach(function(i){ i.placeholder = t('lg.mailPh'); });
  $$('.m2-cont span').forEach(function(s){ s.textContent = t('lg.cont'); });
  // creating an account: the sentence « no account needed » comes back with the rest of the form
  $('.ap-noacct').classList.toggle('m2-off', step !== 'form' || k === 'in' || (k === 'up' && lgE1())); lgS.hidden = !(k === 'in' && step === 'form'); lgS.textContent = t('lg.inS');
  lgWhy.hidden = !(k === 'up' && step === 'form' && lgE1()); $$('span', lgWhy).forEach(function(x, i){ x.textContent = t('lg.w' + (i + 1)); });
  var foot = step === 'form' && lgE1(); if (lgTr.dataset.on !== String(foot) + M.lang()){ lgTr.dataset.on = String(foot) + M.lang(); if (foot) lgTrust(); else { lgTr.hidden = lgRv.hidden = true; clearInterval(LG.rvT); LG.rvT = 0; } }
  $('#apBack').setAttribute('aria-label', t('lg.close'));
  if (!LG.loops.length){ if (W.gsap || M.calm()) lgLive(); else { LG.grow = 1; lgPlace(); lgTrust(); M.gsap().then(function(g){ if (g && root.classList.contains('m2-login') && !LG.loops.length) lgLive(); }); } }
  if (key === lgKey) return;
  var was = lgKey; lgKey = key; lgT.innerHTML = t(title);
  if (!(LG.typing && (LG.feel === 'ok' || LG.feel === 'at' || LG.feel === 'go'))){ lgBubT.textContent = t(bub); lgFace.hidden = true; lgFace.dataset.f = ''; }
  play(function(g){ var tl = g.timeline();
    if (!was || fresh) tl.fromTo($('.m2-masc', lgScene), { y: 60 }, { y: 0, duration: 0.5, ease: 'back.out(2)' }, 0.05);
    tl.fromTo(lgBub, { opacity: 0, scale: 0.4, rotation: -8 }, { opacity: 1, scale: 1, rotation: 5, duration: 0.4, ease: 'back.out(2.5)', transformOrigin: '0 100%' }, was && !fresh ? 0 : 0.3);
    tl.fromTo([lgT, lgWhy], { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.32, ease: 'power3.out', stagger: 0.06, clearProps: 'opacity,transform' }, was && !fresh ? 0 : 0.12);
    return tl; });
}

/* ---- 2. the profile ---------------------------------------------------------------------------------------------------- */
var pf, legal;
function ico(d){ return '<u><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + d + '</svg></u>'; }
/* (3/12, owner's « ok » on docs/audit/maquettes/compte-accueil-2026-12-03/reglages.png) the profile is a list of groups, one
   row per subject with its value on the right; each row opens its own page with a way back to the profile. The old « Ton compte »
   page is gone on a phone: its blocks (photo and name, sign-in and security, TikTok) move into these pages while they are open,
   with the same buttons and the same calls to Comptes as before. Each page is a step of the history: its arrow, the account's
   back button and the iPhone's back gesture all come back to the profile. */
var RI = {
  prof: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.400 3.600-7 8-7s8 2.600 8 7"/>',
  sec: '<path d="M12 3l8 3v6c0 5-3.500 8-8 9-4.500-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
  tt: '<path d="M14 3v11.500a3.500 3.500 0 1 1-3.500-3.500"/><path d="M14 3c.600 2.600 2.400 4.200 5 4.500"/>',
  plan: '<path d="M12 3l2.600 5.600 6 .700-4.500 4.100 1.200 6L12 16.400 6.700 19.400l1.200-6L3.400 9.300l6-.700z"/>',
  lang: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.800 3 2.800 15 0 18M12 3c-2.800 3-2.800 15 0 18"/>',
  help: '<path d="M12 3l8 4.500v9L12 21l-8-4.500v-9z"/><path d="M4 7.500l8 4.500 8-4.500M12 12v9"/>',
  gal: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M10 9.500v5l4.500-2.500z"/>',
  legal: '<path d="M6 3h9l4 4v14H6z"/><path d="M9 11h7M9 15h7"/>',
  out: '<path d="M10 4H5v16h5M15 8l4 4-4 4M19 12H9"/>',
  del: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>' };
var ICOL = { prof: '#d6ecff', sec: '#c8f2d6', tt: '#ffd1e6', plan: '#ffe08a', lang: '#e8dcff', help: '#d6ecff', gal: '#d6ecff', legal: '#e8dcff', out: '#d6ecff', del: '#ffd6d1' };
function row(id, k, chev){ return '<button type="button" class="m2-row" id="' + id + '">' + ico(RI[k]).replace('<u>', '<u style="background:' + ICOL[k] + '">') + '<span></span><em></em>' + (chev === false ? '' : CHEV) + '</button>'; }
var sp, spAt = null, spMoved = [], spHist = false, spLang = null;
function pfBuild(){
  var v = $('#apAccount'); if (!v || pf) return;
  pf = el('div', 'm2-pf');
  var sc = scene('<div class="m2-av" id="m2Av"></div>', 17);
  var back = el('button', 'm2-round', '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M15 5l-7 7 7 7"/></svg>'); back.type = 'button'; back.id = 'm2Back';
  sc.appendChild(back); pf.appendChild(sc);
  pf.appendChild(el('div', 'm2-who', '<div class="m2-name"><span id="m2Name"></span><span class="m2-badge" id="m2Badge" hidden></span></div><p class="m2-mail" id="m2Mail"></p>'));
  pf.appendChild(el('p', 'm2-gl', '<span data-k="sg.acc"></span>'));
  pf.appendChild(el('div', 'm2-list', row('m2Prof', 'prof') + row('m2Sec', 'sec') + row('m2Tt', 'tt')));
  pf.appendChild(el('p', 'm2-gl', '<span data-k="sg.stk"></span>'));
  pf.appendChild(el('div', 'm2-list', row('m2Plan', 'plan') + row('m2Lang', 'lang') + row('m2Help', 'help')));
  pf.appendChild(el('p', 'm2-gl', '<span data-k="sg.more"></span>'));
  pf.appendChild(el('div', 'm2-list m2-more', row('m2Gal', 'gal') + row('m2Legal', 'legal')));
  pf.appendChild(el('div', 'm2-list m2-last', row('m2Out', 'out', false) + row('m2Del', 'del')));
  v.insertBefore(pf, v.firstChild);
  // the pages: their header (back, title) and what they show
  sp = el('div', 'm2-sp', '<div class="m2-sph"><button type="button" class="m2-spb"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M15 5l-7 7 7 7"/></svg></button><h2 tabindex="-1"></h2></div><div class="m2-spc"></div>');
  // (3/12 22 h 15, bug seen on an iPhone: the pages opened empty, only the top of their title showed) inside « Ton compte » the
  // page's « position: fixed » was held in that block's own box (24 px high); it lives on the account page itself, which covers
  // the screen, so it always covers the whole screen
  sp.hidden = true; ($('#acctPage') || v).appendChild(sp);
  $('.m2-spb', sp).onclick = function(){ spBack(); };
  back.onclick = function(){ M.hide(); };
  $('#m2Prof', pf).onclick = function(){ spOpen('prof'); };
  $('#m2Sec', pf).onclick = function(){ spOpen('sec'); };
  $('#m2Tt', pf).onclick = function(){ spOpen('tt'); };
  $('#m2Plan', pf).onclick = function(){ spOpen('plan'); };
  $('#m2Lang', pf).onclick = function(){ spOpen('lang'); };
  $('#m2Del', pf).onclick = function(){ spOpen('del'); };
  $('#m2Gal', pf).onclick = function(){ M.go('gallery'); };
  $('#m2Help', pf).onclick = function(){ var h = $('#helpBtn'); if (h) h.click(); };
  $('#m2Legal', pf).onclick = legalOpen;
  $('#m2Out', pf).onclick = function(){ var b = $('#apOut'); if (b) b.click(); };
  // the account's back button, inside a page: back to the profile
  $('#apBack').addEventListener('click', function(ev){ if (spAt && root.classList.contains('m2-prof')){ ev.preventDefault(); ev.stopImmediatePropagation(); spBack(); } }, true);
  W.addEventListener('popstate', function(e){ if (spHist && !(e.state && e.state.m2s)){ spHist = false; spClose(); }
    // a language picked on its page: the page's step is left first, then the app changes the language (and the address) on the
    // account's own step, so « back » never brings the old language's address back
    if (spLang && !spAt){ var l = spLang; spLang = null; var b = $('#apAccount .langsw button[data-lang="' + l + '"]'); if (b) b.click(); } });
  // the account's blocks can arrive after the profile (TikTok answers late): the profile follows them
  if (W.MutationObserver){ var due = 0; new MutationObserver(function(ms){
    if (due || !root.classList.contains('m2-prof')) return;
    for (var i = 0; i < ms.length; i++) if (!pf.contains(ms[i].target) && !(sp && sp.contains(ms[i].target))){ due = setTimeout(function(){ due = 0; if (root.classList.contains('m2-prof')) pfRender(true, false); }, 60); return; }
  }).observe($('#apAccount'), { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['hidden'] }); }
}
/* the blocks of the old page that a page shows: moved in while it is open, put back where they were when it closes */
function spMove(node, into){ if (!node) return; spMoved.push({ n: node, p: node.parentNode, nx: node.nextSibling }); into.appendChild(node); }
function spPut(){ spMoved.reverse().forEach(function(m){ if (m.p) m.p.insertBefore(m.n, m.nx && m.nx.parentNode === m.p ? m.nx : null); }); spMoved = []; }
function spOpen(k){
  if (!sp) return; if (spAt) spPut();
  var c = $('.m2-spc', sp); c.innerHTML = ''; spAt = k; sp.dataset.k = k;
  var cards = $$('#apAccount > .ap-card');
  if (k === 'prof'){ spMove(cards[0], c); c.appendChild(el('p', 'm2-spn', esc(t('sg.nameP')))); }
  else if (k === 'sec') spMove(cards[1], c);
  else if (k === 'tt') spMove($('#ttkCard'), c);
  else if (k === 'plan') planPage(c);
  else if (k === 'lang') langPage(c);
  else if (k === 'del') delPage(c);
  $('.m2-sph h2', sp).textContent = t({ prof: 'sg.prof', sec: 'sg.sec', tt: 'pf.tt', plan: 'pf.plan', lang: 'pf.lang', del: 'sg.del' }[k]);
  $('.m2-spb', sp).setAttribute('aria-label', t('pf.back'));
  sp.hidden = false; root.classList.add('m2-sub');
  var page = $('#acctPage'); if (page) page.scrollTop = 0; sp.scrollTop = 0;
  if (!spHist){ try { history.pushState(Object.assign({}, history.state || {}, { m2s: 1 }), '', location.href); spHist = true; } catch(e){} }
  play(function(g){ return g.fromTo(sp, { opacity: 0, x: 26 }, { opacity: 1, x: 0, duration: 0.24, ease: 'power3.out', clearProps: 'opacity,transform' }); });
  try { $('.m2-sph h2', sp).focus({ preventScroll: true }); } catch(e){}
}
function spBack(){ if (spHist){ try { history.back(); return; } catch(e){} } spClose(); }
function spClose(){
  if (!spAt) return; var k = spAt; spAt = null; spPut(); sp.hidden = true; $('.m2-spc', sp).innerHTML = ''; root.classList.remove('m2-sub');
  pfRender(true, false);
  play(function(g){ return g.fromTo(pf, { opacity: 0, x: -26 }, { opacity: 1, x: 0, duration: 0.24, ease: 'power3.out', clearProps: 'opacity,transform' }); });
  var r = $({ prof: '#m2Prof', sec: '#m2Sec', tt: '#m2Tt', plan: '#m2Plan', lang: '#m2Lang', del: '#m2Del' }[k]); try { if (r) r.focus({ preventScroll: true }); } catch(e){}
}
function planPage(c){
  var paid = M.paid(), pr = M.planPrice ? M.planPrice() : null, line = $('#apSubT'), perks = $$('#apPerks li').map(function(li){ return li.textContent.trim(); }).filter(Boolean);
  var h = '<div class="m2-spcard m2-plan"><i class="m2-planE" aria-hidden="true"></i><div><span class="m2-badge">' + esc(paid ? M.t('pl.n.' + M.plan()).replace(/^Stalak\s+/i, '') : t('pf.free')) + '</span>'
    + (pr ? '<p class="m2-price">' + esc(pr.amt) + '<small>' + esc(t(pr.int === 'year' ? 'sg.perY' : 'sg.perM')) + '</small></p>' : '')
    + (paid ? '' : '<p class="m2-spn">' + esc(t('sg.freeP')) + '</p>') + '<div class="m2-subl"></div></div></div>';
  if (paid && perks.length) h += '<p class="m2-gl"><span>' + esc(t('sg.incl')) + '</span></p><div class="m2-list">' + perks.slice(0, 6).map(function(x){ return '<div class="m2-row m2-ok"><u style="background:#d6ecff"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5 12.500l4.500 4.500L19 7.500"/></svg></u><span>' + esc(x) + '</span></div>'; }).join('') + '</div>';
  var go = $('#apSubGo'), portalOwn = paid && !(go && !go.hidden && go.textContent.trim());
  h += '<p class="m2-gl"><span>' + esc(t('sg.bill')) + '</span></p><div class="m2-list">' + row('m2PlChange', 'plan') + (portalOwn ? row('m2PlPortal', 'gal') : '') + '</div>';
  c.innerHTML = h;
  // what the account says about the subscription (renewal, trial and first charge, cancellation, « Gérer ou annuler »): the
  // account's own block, moved in, written in full as before
  if (paid) spMove($('#apSub'), $('.m2-subl', c));
  var ch = $('#m2PlChange', c); $('span', ch).textContent = paid ? t('sg.change') : t('sg.see'); ch.onclick = function(){ M.go('pro', { from: 'account' }); };
  var po = $('#m2PlPortal', c); if (po){ $('svg', po).innerHTML = '<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18M7 15h4"/>'; $('u', po).style.background = '#e8dcff';
    $('span', po).innerHTML = esc(t('sg.portal')) + '<small>' + esc(t('sg.portalS')) + '</small>'; po.onclick = function(){ var b = $('#apSubGo'); if (b) b.click(); }; }
  var e = $('.m2-planE', c); e.style.backgroundImage = 'url("/emoji/' + (paid ? 'gg' : 'hello') + '.webp")';
}
function langPage(c){
  c.innerHTML = '<div class="m2-list m2-langs" role="group" aria-label="Langue · Language">'
    + [['en', 'English'], ['fr', 'Français']].map(function(l){ return '<button type="button" class="m2-row" data-lang="' + l[0] + '" lang="' + l[0] + '" aria-pressed="' + (M.lang() === l[0]) + '"><span>' + l[1] + '</span><b class="m2-tick" aria-hidden="true">✓</b></button>'; }).join('') + '</div>';
  $$('[data-lang]', c).forEach(function(b){ b.onclick = function(){
    var l = b.dataset.lang; if (l === M.lang()){ spBack(); return; }
    $$('[data-lang]', c).forEach(function(x){ x.setAttribute('aria-pressed', String(x === b)); });
    if (spHist){ spLang = l; spBack(); } else { spClose(); var o = $('#apAccount .langsw button[data-lang="' + l + '"]'); if (o) o.click(); }
  }; });
}
function delPage(c){
  c.innerHTML = '<div class="m2-spcard m2-del"><i class="m2-delE" aria-hidden="true"></i><p class="m2-delT">' + esc(t('sg.delT')) + '</p><p class="m2-spn">' + esc(t('sg.delP')) + '</p></div>'
    + '<button type="button" class="m2-bigb red" id="m2DelGo">' + esc(t('sg.delGo')) + '</button><button type="button" class="m2-bigb" id="m2Keep">' + esc(t('sg.keep')) + '</button>';
  $('#m2DelGo', c).onclick = function(){ var b = $('#apDel'); if (b) b.click(); };   // the app's own question (« sûr ? ») then Comptes, as before
  $('#m2Keep', c).onclick = function(){ spBack(); };
}
function pfRender(on, fresh){
  root.classList.toggle('m2-prof', on);
  if (!on){ if (spAt){ spAt = null; spPut(); if (sp){ sp.hidden = true; } root.classList.remove('m2-sub'); } return; }
  pfBuild(); if (fresh && spAt){ spAt = null; spPut(); sp.hidden = true; root.classList.remove('m2-sub'); }
  var u = M.acct.state.user; if (!u) return;
  var av = $('#m2Av'), url = u.avatarUrl || '';
  av.classList.toggle('has', !!url); av.style.backgroundImage = url ? 'url("' + String(url).replace(/["\\\n]/g, '') + '")' : '';
  var nm = M.name(u) || ''; $('#m2Name').textContent = nm;
  var nb = $('.m2-name'); if (nb){ nb.classList.toggle('long', nm.length > 12 && nm.length <= 20); nb.classList.toggle('xlong', nm.length > 20); } $('#m2Mail').textContent = u.email || '';
  var badge = $('#m2Badge'); badge.hidden = !M.paid(); if (M.paid()) badge.textContent = M.t('pl.n.' + M.plan()).replace(/^Stalak\s+/i, '');
  $$('.m2-gl [data-k]', pf).forEach(function(x){ x.textContent = t(x.dataset.k); });
  var set = function(id, label, val){ var r = $('#' + id, pf); if (!r) return; $('span', r).textContent = label; $('em', r).textContent = val || ''; };
  // the values on the right: only what the account really says
  var lk = $('#apLinked'), lv = lk && !lk.hidden ? ($('#apLinkedV') || {}).textContent : '';
  var card = $('#ttkCard'); if (card && card.hidden) card = null;
  var linked = !!(card && $('#ttkUnlink', card)), tn = card && $('b', card);
  set('m2Prof', t('sg.prof'), t('sg.profV'));
  set('m2Sec', t('sg.sec'), (lv || '').trim() || t('sg.secV'));
  set('m2Tt', t('pf.tt'), linked && tn ? tn.textContent.trim() : t('pf.ttNo')); $('#m2Tt', pf).hidden = !card;
  set('m2Plan', t('pf.plan'), M.paid() ? M.t('pl.n.' + M.plan()).replace(/^Stalak\s+/i, '') : t('pf.free'));
  var stl = $('#apSubT'), pline = M.paid() && stl ? stl.textContent.trim().replace(/\s*·\s*$/, '') : '';
  var ps = $('#m2Plan span'); if (pline){ var sm = D.createElement('small'); sm.id = 'm2PlanT'; sm.textContent = pline; ps.appendChild(sm); }
  set('m2Lang', t('pf.lang'), M.lang() === 'fr' ? 'Français' : 'English');
  set('m2Help', t('pf.help'), '');
  var cl = M.cloud(), n = cl && cl.list ? cl.list.length : null;
  set('m2Gal', t('pf.gal'), n ? String(n) : ''); set('m2Legal', t('pf.legal'), ''); set('m2Out', t('pf.out'), ''); set('m2Del', t('sg.del'), '');
  // « Revoir le tutoriel » (src/mobile4.js adds it after « Aide »): its place is in « Plus »
  var ag = $('#m4Again'), more = $('.m2-more', pf); if (ag && more && ag.parentNode !== more){ more.insertBefore(ag, $('#m2Legal', more)); }
  if (ag){ var as = $('span', ag); if (as) as.textContent = t('sg.again'); var ae = $('em', ag); if (ae) ae.textContent = ''; var au = $('u', ag); if (au) au.style.background = '#c8f2d6'; }
  $('#m2Back').setAttribute('aria-label', t('pf.back'));
  if (spAt) $('.m2-sph h2', sp).textContent = t({ prof: 'sg.prof', sec: 'sg.sec', tt: 'pf.tt', plan: 'pf.plan', lang: 'pf.lang', del: 'sg.del' }[spAt]);
  if (spAt === 'lang') $$('.m2-spc .m2-langs [data-lang]', sp).forEach(function(b){ b.setAttribute('aria-pressed', String(b.dataset.lang === M.lang())); });
  if (fresh) play(function(g){ var tl = g.timeline();
    tl.fromTo('#m2Av', { scale: 0.5, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.45, ease: 'back.out(2)', clearProps: 'transform,opacity' }, 0)
      .fromTo(['.m2-who'].concat($$('.m2-pf > .m2-gl, .m2-pf > .m2-list')), { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.32, ease: 'power3.out', stagger: 0.05, clearProps: 'opacity,transform' }, 0.08);
    return tl; });
}
// the links of the site's footer (legal pages, pricing, guides), which a phone no longer shows under the home screen
function legalOpen(){
  if (legal) return;
  var foot = $('#siteFoot') || $('footer.ft'), html = '<h2>' + esc(t('lgl.t')) + '</h2>';
  if (foot) $$('.ft-col', foot).forEach(function(c){ var h = $('h2, h3, .ft-h', c), as = $$('a[href]', c).filter(function(a){ return !a.closest('.langsw') && !a.closest('.ft-social'); }); if (!as.length || !h || !h.textContent.trim()) return;
    html += '<h3>' + esc(h ? h.textContent.trim() : '') + '</h3>' + as.map(function(a){ return '<a href="' + esc(a.getAttribute('href')) + '"' + (/^https?:/.test(a.getAttribute('href')) ? ' target="_blank" rel="noopener"' : '') + '>' + esc(a.textContent.trim()) + '</a>'; }).join(''); });
  html += '<button type="button" class="m2-x">' + esc(t('lgl.x')) + '</button>';
  legal = el('div', 'm2-sheet', '<div role="dialog" aria-modal="true" aria-label="' + esc(t('lgl.t')) + '">' + html + '</div>'); D.body.appendChild(legal);
  var box = legal.firstChild, last = D.activeElement;
  function close(){ if (!legal) return; var l = legal; legal = null; D.removeEventListener('keydown', key, true);
    var done = function(){ l.remove(); try { last && last.focus(); } catch(e){} };
    if (!play(function(g){ return g.timeline({ onComplete: done }).to(box, { yPercent: 100, duration: 0.24, ease: 'power2.in' }, 0).to(l, { backgroundColor: 'rgba(10,13,20,0)', duration: 0.24 }, 0); })) done(); }
  function key(ev){ if (ev.key === 'Escape'){ ev.stopPropagation(); close(); } }
  D.addEventListener('keydown', key, true);
  legal.addEventListener('click', function(ev){ if (ev.target === legal || ev.target.closest('.m2-x')) close(); });
  play(function(g){ return g.timeline().fromTo(legal, { backgroundColor: 'rgba(10,13,20,0)' }, { backgroundColor: 'rgba(10,13,20,.45)', duration: 0.25 }, 0).fromTo(box, { yPercent: 100 }, { yPercent: 0, duration: 0.36, ease: 'power3.out' }, 0); });
  try { $('.m2-x', legal).focus({ preventScroll: true }); } catch(e){}
}

/* ---- 3. pull to refresh on « Montages » -------------------------------------------------------------------------------- */
var ptr, ptrOn = false, ptrBusy = false, ptrY0 = null, ptrD = 0, PTR_GO = 118, PTR_MAX = 180;
function ptrBuild(){
  if (ptr) return; ptr = el('div', 'm2-ptr', '<b></b><i></i>'); ptr.setAttribute('aria-hidden', 'true');
  var s = 31; function R(){ return (s = s * 16807 % 2147483647) / 2147483647; }
  for (var i = 0; i < 14; i++){ var f = el('span'); f.textContent = '❄'; f.style.cssText = 'left:' + (R() * 96) + '%;top:' + (R() * 130) + 'px;font-size:' + (10 + R() * 14) + 'px;opacity:' + (0.45 + R() * 0.5); ptr.appendChild(f); }
  D.body.appendChild(ptr);
  var page = $('#acctPage');
  page.addEventListener('touchstart', function(ev){ ptrY0 = ptrOn && !ptrBusy && page.scrollTop <= 0 && ev.touches.length === 1 ? ev.touches[0].clientY : null; ptrD = 0; }, { passive: true });
  page.addEventListener('touchmove', function(ev){ if (ptrY0 == null) return; var d = ev.touches[0].clientY - ptrY0;
    if (d <= 0 || page.scrollTop > 0){ if (ptrD){ ptrD = 0; ptrSet(0); } return; }
    if (ev.cancelable) ev.preventDefault(); ptrD = Math.min(PTR_MAX, d * 0.55); ptrSet(ptrD); }, { passive: false });
  var end = function(){ if (ptrY0 == null) return; ptrY0 = null; if (ptrD >= PTR_GO) ptrRun(); else ptrBackTo(0); };
  page.addEventListener('touchend', end); page.addEventListener('touchcancel', end);
}
function ptrSet(d){
  var page = $('#acctPage'); root.classList.toggle('m2-pull', d > 0);
  page.style.transform = d ? 'translateY(' + d + 'px)' : ''; ptr.style.height = d ? (d + 30) + 'px' : '0';
  $('b', ptr).textContent = d >= PTR_GO ? t('ptr.go') : t('ptr.pull');
  // the hood shows behind the page, and pops up at the threshold
  $('i', ptr).style.transform = 'translateY(' + (d >= PTR_GO ? d - 80 : d - 40) + 'px)';
}
function ptrBackTo(to, then){
  var page = $('#acctPage'), o = { d: ptrD };
  var fin = function(){ ptrD = to; ptrSet(to); if (then) then(); };
  if (!play(function(g){ return g.to(o, { d: to, duration: to ? 0.45 : 0.4, ease: to ? 'elastic.out(1,0.5)' : 'back.out(1.3)', onUpdate: function(){ ptrD = o.d; ptrSet(Math.max(0, o.d)); }, onComplete: fin }); })) fin();
}
function ptrRun(){
  ptrBusy = true; var head = $('i', ptr), t0 = Date.now();
  var load = Promise.resolve().then(function(){ return M.reload(); }).catch(function(){});
  ptrBackTo(PTR_GO - 8, function(){
    // she looks left and right while the list is asked again, then dives back
    var look = play(function(g){ return g.timeline().to(head, { rotation: -9, duration: 0.28, ease: 'power2.inOut' }).to(head, { rotation: 8, duration: 0.4, ease: 'power2.inOut' }).to(head, { rotation: 0, duration: 0.25, ease: 'power2.out' }); });
    var wait = new Promise(function(r){ setTimeout(r, look ? 950 : 250); });
    Promise.all([load, wait]).then(function(){
      $('b', ptr).textContent = t('ptr.done');
      var done = function(){ ptrBackTo(0, function(){ ptrBusy = false; head.style.transform = ''; var tiles = $$('#clList .gal-item');
        if (tiles.length) play(function(g){ return g.fromTo(tiles.slice(0, 8), { opacity: 0, y: 16, scale: 0.96 }, { opacity: 1, y: 0, scale: 1, duration: 0.32, ease: 'back.out(1.6)', stagger: 0.04, clearProps: 'opacity,transform' }); }); }); };
      if (!play(function(g){ return g.timeline({ onComplete: done }).to(head, { scaleX: 1.1, scaleY: 0.86, duration: 0.1 }).to(head, { y: '+=70', scaleX: 1, scaleY: 1, duration: 0.26, ease: 'power2.in' }); })) done();
    });
  });
}

/* ---- 4. the onboarding --------------------------------------------------------------------------------------------------- */
var OB_KEY = 'stalak:onb', ob = null;
var POSE = ['hello', 'hype', 'cool', 'love', 'focus', 'think', 'focus', 'hype', 'hype', 'gg'];
var QS = [
  { id: 'artistName', kind: 'text' },
  { id: 'genres', kind: 'multi', grid: true, ops: [['rap', '🎤', 'ob.g.rap'], ['drill', '🔥', 'ob.g.drill'], ['chant', '🎶', 'ob.g.chant'], ['autre', '✨', 'ob.g.autre']] },
  { id: 'onPlatforms', kind: 'one', ops: [['oui', '✅', 'ob.p.oui'], ['non', '⏳', 'ob.p.non']] },
  { id: 'links', kind: 'links' },
  { id: 'listenersNow', kind: 'one', hint: 'ob.q4h', only: function(a){ return a.onPlatforms === 'oui' && !(a.links && a.links.spotify); }, ops: [['lt100', '🌱', 'ob.l.a'], ['100_1k', '🔥', 'ob.l.b'], ['1k_10k', '🚀', 'ob.l.c'], ['gt10k', '👑', 'ob.l.d']] },
  { id: 'postsOn', kind: 'multi', ops: [['tiktok', '📱', 'ob.s.tiktok'], ['reels', '📸', 'ob.s.reels'], ['shorts', '▶️', 'ob.s.shorts']] },
  { id: 'blockers', kind: 'multi', ops: [['few_views', '👀', 'ob.b.vues'], ['editing_time', '⏳', 'ob.b.temps'], ['no_ideas', '🤷', 'ob.b.idees']] },
  { id: 'listenersGoal', kind: 'one', ops: [['1k', '🌱', 'ob.t.a'], ['10k', '🔥', 'ob.t.b'], ['100k', '🚀', 'ob.t.c'], ['1m', '👑', 'ob.t.d']] },
  { id: 'goals', kind: 'multi', ops: [['song_launch', '💿', 'ob.o.son'], ['post_more', '📅', 'ob.o.poster'], ['fill_concerts', '🎤', 'ob.o.concerts']] }
];
// the sites Comptes accepts for each link (functions/_lib/artist.js); « @name » for Instagram
// (24/11, « Stats ») TikTok for everyone and Spotify when the music is out are needed for the analysis; YouTube added
var LINKS = [['tiktok', 'TikTok', '#0a0d14', '♪', '@…', ['tiktok.com', 'www.tiktok.com', 'vm.tiktok.com', 'm.tiktok.com']],
  ['spotify', 'Spotify', '#1db954', '♫', 'open.spotify.com/artist/…', ['open.spotify.com', 'spotify.link']], ['appleMusic', 'Apple Music', '#fa2d48', '', 'music.apple.com/…', ['music.apple.com']],
  ['soundcloud', 'SoundCloud', '#ff5500', '☁', 'soundcloud.com/…', ['soundcloud.com', 'm.soundcloud.com', 'on.soundcloud.com']], ['youtube', 'YouTube', '#ff0000', '▶', 'youtube.com/@…', ['youtube.com', 'www.youtube.com', 'm.youtube.com', 'youtu.be', 'music.youtube.com']],
  ['instagram', 'Instagram', 'linear-gradient(45deg,#f9a12e,#e1306c,#833ab4)', '@', '@…', ['instagram.com', 'www.instagram.com']]];
function linkNeed(kind, a){ return kind === 'tiktok' || (kind === 'spotify' && a.onPlatforms === 'oui'); }
function linkOk(kind, v){
  v = String(v || '').trim(); if (!v) return true;
  var l = LINKS.filter(function(x){ return x[0] === kind; })[0]; if (!l) return false;
  if (kind === 'instagram' && /^@?[A-Za-z0-9._]{1,30}$/.test(v)) return true;
  if ((kind === 'tiktok' || kind === 'youtube') && /^@[A-Za-z0-9._-]{1,40}$/.test(v)) return true;
  if (!/^https?:\/\//i.test(v)) v = 'https://' + v;
  try { var u = new URL(v), h = u.hostname.toLowerCase(); if (l[5].indexOf(h) < 0 || u.username || u.password) return false;
    // 3/12 (Comptes): Spotify = the artist profile only (open.spotify.com/artist/…), or a spotify.link short link the server follows
    if (kind === 'spotify' && h === 'open.spotify.com') return /^\/(intl-[a-z]{2}(-[a-z]{2})?\/)?artist\/[A-Za-z0-9]{22}(\/|$)/.test(u.pathname);
    return true; } catch(e){ return false; }
}
function obState(){ try { return JSON.parse(store.get(OB_KEY) || 'null'); } catch(e){ return null; } }
function obSave(st){ store.set(OB_KEY, JSON.stringify(st)); obSend(); }
// the answers go to the account (Comptes: StalakAccount.saveArtist, PUT /api/artist) as soon as the person is signed in, and at
// sign-in when the answers came first. Only what was answered is sent, so a question that was passed never erases an answer.
function obWire(a){
  var o = {}, k;
  if (a.artistName) o.artistName = a.artistName;
  if (a.genres && a.genres.indexOf('autre') >= 0 && a.genreOther) o.genreOther = a.genreOther;
  ['genres', 'postsOn', 'blockers', 'goals'].forEach(function(k){ if (a[k] && a[k].length) o[k] = a[k].slice(); });
  if (a.onPlatforms) o.onPlatforms = a.onPlatforms === 'oui';
  if (a.listenersNow) o.listenersNow = a.listenersNow; if (a.listenersGoal) o.listenersGoal = a.listenersGoal;
  var L = {}; for (k in (a.links || {})) if (a.links[k] && linkOk(k, a.links[k])) L[k] = a.links[k]; if (Object.keys(L).length) o.links = L;
  return o;
}
var obBusy = false;
function obSend(){
  var st = obState(), A = M.acct, u = A && A.state.user;
  if (obBusy || !st || !(st.done || st.skipped) || st.sent || !st.a || !u || typeof A.saveArtist !== 'function') return;
  var o = obWire(st.a), mark = function(){ var s = obState(); if (s){ s.sent = Date.now(); store.set(OB_KEY, JSON.stringify(s)); } };
  if (!Object.keys(o).length){ mark(); return; }
  obBusy = true;
  var put = function(x){ return Promise.resolve(A.saveArtist(x)); };
  try { put(o).catch(function(e){ if (e && e.code === 'bad_link' && o.links){ delete o.links; return put(o); } throw e; })
    .then(mark).catch(function(){}).then(function(){ obBusy = false; }); } catch(e){ obBusy = false; }
}
function labels(q, vals){ var q2 = QS.filter(function(x){ return x.id === q; })[0]; return (vals || []).map(function(v){ var o = q2.ops.filter(function(o){ return o[0] === v; })[0]; return o ? t(o[2]) : v; }); }
function obBubble(i, a){
  var g = labels('genres', a.genres), p = labels('postsOn', a.postsOn);
  switch (i){ case 0: return t('ob.b0'); case 1: return a.artistName ? t('ob.b1', { name: a.artistName }) : t('ob.b1n'); case 2: return g.length ? t('ob.b2', { list: list(g) }) : t('ob.b2n');
    case 3: return a.onPlatforms === 'oui' ? t('ob.b3') : t('ob.b3n'); case 4: return t('ob.b4'); case 5: return a.onPlatforms === 'oui' ? t('ob.b5') : t('ob.b3n');
    case 6: return p.length ? t('ob.b6', { list: list(p) }) : t('ob.b6n'); case 7: return t('ob.b7'); case 8: return t('ob.b8'); default: return t('ob.b9'); } }
// the lines of the loading screen and of the plan: only what the person answered, or what Stalak really does
function obLines(a){
  var g = labels('genres', a.genres), p = labels('postsOn', a.postsOn), to = labels('listenersGoal', [a.listenersGoal])[0], L = [];
  if (a.links && a.links.tiktok) L.push(['📱', esc(t('ob.st.tt')), 2.6]);
  if (g.length) L.push(['🔥', t('ob.st.style', { list: esc(list(low(g))) }), 0.9]);
  if (a.links && a.links.spotify) L.push(['🎧', esc(t('ob.st.sp')), 2.3]);
  if (a.listenersGoal) L.push(['🎯', t('ob.st.goal', { v: esc(to) }), 0.8]);
  if (p.length) L.push(['✂️', esc(t('ob.st.posts', { list: list(p) })), 0.9]);
  L.push(['📝', esc(t('ob.st.end')), 1.2]);
  // about 9 s in all, whatever was answered: the slow steps take the rest
  var tot = L.reduce(function(x, l){ return x + l[2]; }, 0), slow = L.filter(function(l){ return l[2] > 1.5; });
  if (!slow.length) slow = [L[L.length - 1]];
  slow.forEach(function(l){ l[2] += (9 - tot) / slow.length; }); L.forEach(function(l){ l[2] = Math.max(0.6, l[2]); });
  return L; }
function obPlan(a){
  var g = labels('genres', a.genres), p = labels('postsOn', a.postsOn), go = labels('goals', a.goals), P = [], now = labels('listenersNow', [a.listenersNow])[0], to = labels('listenersGoal', [a.listenersGoal])[0];
  if (g.length && p.length) P.push(t('ob.pl.who', { genres: list(low(g)), posts: list(p) })); else if (g.length) P.push(t('ob.pl.whoG', { genres: list(low(g)) })); else if (p.length) P.push(t('ob.pl.whoP', { posts: list(p) }));
  if (a.listenersGoal && a.listenersNow) P.push(t('ob.pl.path', { from: t('ob.f.' + a.listenersNow), to: to })); else if (a.listenersGoal) P.push(t('ob.pl.to', { to: to }));
  // 3/12 (Comptes): « suivis chaque semaine » only when the weekly Spotify figures really run; otherwise what « Stats » does now
  var sp = M.acct && M.acct.state && M.acct.state.stats && M.acct.state.stats.spotifyTracking;
  P.push(t('ob.pl.week')); P.push(t(sp ? 'ob.pl.stats' : 'ob.pl.stats0'));
  P.push(t('ob.pl.first')); return P; }

function obOpen(opts){
  if (ob) return; opts = opts || {};
  var a = { artistName: '', genres: [], genreOther: '', onPlatforms: '', links: {}, listenersNow: '', postsOn: [], blockers: [], listenersGoal: '', goals: [] };
  var u = M.acct && M.acct.state.user; if (u && u.displayName) a.artistName = u.displayName;
  var kept = obState(); if (kept && kept.a) for (var kk in a) if (kept.a[kk] != null && kept.a[kk] !== '') a[kk] = kept.a[kk];
  if (!a.links || typeof a.links !== 'object') a.links = {};
  var box = el('div', 'm2-ob'); box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.id = 'm2Onb';
  var sc = scene('<div class="ob-m">' + POSE.filter(function(p, i){ return POSE.indexOf(p) === i; }).map(function(p){ return '<img alt="" data-p="' + p + '" src="/emoji/' + p + '.webp">'; }).join('') + '</div><div class="m2-bub" aria-live="polite"></div>', 3);
  var back = el('button', 'm2-round', '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M15 5l-7 7 7 7"/></svg>'); back.type = 'button'; back.setAttribute('aria-label', t('ob.back'));
  var prog = el('div', 'ob-prog', '<i></i>'), skip = el('button', 'ob-skip'); skip.type = 'button'; skip.textContent = t('ob.skip');
  sc.appendChild(back); sc.appendChild(prog); sc.appendChild(skip); box.appendChild(sc);
  var qs = el('div', 'ob-qs'); box.appendChild(qs);
  var foot = el('div', 'ob-foot'), cta = el('button', 'ob-cta'); cta.type = 'button'; foot.appendChild(cta); box.appendChild(foot);
  var load = el('div', 'ob-load', '<div class="ob-ring"><svg viewBox="0 0 500 500" aria-hidden="true"><circle cx="250" cy="250" r="220" fill="none" stroke="rgba(255,255,255,.25)" stroke-width="34"/><circle class="arc" cx="250" cy="250" r="220" fill="none" stroke="#ffd23f" stroke-width="34" stroke-linecap="round" transform="rotate(-90 250 250)" stroke-dasharray="1382.3" stroke-dashoffset="1382.3"/></svg><img alt="" src="/emoji/think.webp"></div><div class="ob-pct">0 %</div><div class="ob-lt"></div><div class="ob-lns"></div>');
  box.appendChild(load);
  // the questions
  QS.forEach(function(q, i){
    var s = el('section', 'ob-q'); s.dataset.i = i; var h = '<h1 id="obT' + i + '">' + esc(t('ob.q' + i)) + '</h1>';
    if (q.kind === 'multi') h += '<p class="ob-hint">' + esc(t('ob.multi')) + '</p>'; else if (q.hint) h += '<p class="ob-hint">' + esc(t(q.hint)) + '</p>'; else if (q.kind === 'links') h += '<p class="ob-hint">' + esc(t('ob.q3h')) + '</p>';
    if (q.kind === 'text') h += '<div class="ob-ops"><div class="ob-in big"><label style="position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)" for="obName">' + esc(t('ob.q0')) + '</label><input id="obName" type="text" maxlength="30" autocomplete="nickname" autocapitalize="words" spellcheck="false" enterkeyhint="next" placeholder="' + esc(t('ob.q0ph')) + '"></div></div>';
    else if (q.kind === 'links') h += '<div class="ob-ops">' + LINKS.map(function(l){ return '<div class="ob-in" data-l="' + l[0] + '"><i style="background:' + l[2] + '">' + l[3] + '</i><label>' + l[1] + ' <b class="ob-req" hidden></b><input type="text" inputmode="url" autocapitalize="off" autocomplete="off" spellcheck="false" maxlength="200" placeholder="' + esc(l[4]) + '"></label><span class="ok" aria-hidden="true">✓</span><em class="ob-bad" role="alert" hidden></em></div>'; }).join('') + '</div>';
    else h += '<div class="ob-ops' + (q.grid ? ' grid' : '') + '" role="group" aria-labelledby="obT' + i + '">' + q.ops.map(function(o){ return '<button type="button" class="ob-op" data-v="' + o[0] + '" aria-pressed="false"><i aria-hidden="true">' + o[1] + '</i><span>' + esc(t(o[2])) + '</span>' + (q.kind === 'multi' ? '<span class="ck" aria-hidden="true">✓</span>' : '') + '</button>'; }).join('') + '</div>';
    // (24/11) « Autre »: a free field, « Dis-nous ce que tu fais »
    if (q.id === 'genres') h += '<div class="ob-in ob-other" hidden><label style="position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)" for="obOther">' + esc(t('ob.other')) + '</label><input id="obOther" type="text" maxlength="60" autocomplete="off" placeholder="' + esc(t('ob.other')) + '"></div>';
    if (q.kind === 'links') h += '<p class="ob-need">' + esc(t('ob.need')) + '</p>';
    s.innerHTML = h; qs.appendChild(s);
  });
  var planS = el('section', 'ob-q'); planS.dataset.i = 9; qs.appendChild(planS);
  D.body.appendChild(box); root.classList.add('m2-onb');
  var cur = -1, bub = $('.m2-bub', box), bar = $('i', prog), last = D.activeElement, busy = false;
  ob = { box: box };
  var nameIn = $('#obName', box); nameIn.value = a.artistName;
  // the answers already given are shown as chosen (the questionnaire opened again from « Stats »)
  QS.forEach(function(q, i){ var sec = $('.ob-q[data-i="' + i + '"]', box); if (!q.ops) return; $$('.ob-op', sec).forEach(function(b){ var v = a[q.id]; b.setAttribute('aria-pressed', String(Array.isArray(v) ? v.indexOf(b.dataset.v) >= 0 : v === b.dataset.v)); }); });
  $$('.ob-in[data-l]', box).forEach(function(w){ var v = a.links[w.dataset.l]; if (v){ $('input', w).value = v; w.classList.toggle('has', linkOk(w.dataset.l, v)); } });
  var oth = $('#obOther', box); if (oth){ oth.value = a.genreOther || ''; $('.ob-other', box).hidden = a.genres.indexOf('autre') < 0; }
  function steps(){ return QS.map(function(q, i){ return i; }).filter(function(i){ return !QS[i].only || QS[i].only(a); }); }
  function pose(i){ var p = POSE[i]; $$('.ob-m img', box).forEach(function(im){ im.classList.toggle('on', im.dataset.p === p); });
    play(function(g){ return g.fromTo($('.ob-m', box), { scaleX: 1.15, scaleY: 0.85, y: 8 }, { scaleX: 1, scaleY: 1, y: 0, duration: 0.5, ease: 'elastic.out(1,0.4)', transformOrigin: '50% 100%', clearProps: 'transform' }); }); }
  function say(i){ bub.textContent = obBubble(i, a); play(function(g){ return g.fromTo(bub, { opacity: 0, scale: 0.4, rotation: -8 }, { opacity: 1, scale: 1, rotation: 4, duration: 0.4, ease: 'back.out(2.5)' }); }); }
  function show(i, dir){
    var from = $('.ob-q.on', box), to = $('.ob-q[data-i="' + i + '"]', box), st = steps(), pos = i === 9 ? st.length : st.indexOf(i);
    if (QS[i] && QS[i].kind === 'links') $$('.ob-in[data-l]', to).forEach(function(w){ var r = $('.ob-req', w); r.hidden = !linkNeed(w.dataset.l, a); r.textContent = t('ob.req'); });
    cur = i; back.hidden = i === 0 || i === 9; skip.hidden = i === 9; cta.textContent = t(i === 9 ? 'ob.go' : 'ob.next');
    var frac = pos / st.length;
    if (!play(function(g){ return g.to(bar, { scaleX: frac, duration: 0.5, ease: 'back.out(1.6)' }); })) bar.style.transform = 'scaleX(' + frac + ')';
    pose(i); say(i);
    var W2 = box.clientWidth, items = $$('.ob-op, .ob-in, .ob-plan > div', to);
    to.classList.add('on'); to.scrollTop = 0;
    var tl = play(function(g){ var tl = g.timeline();
      if (from && from !== to) tl.to(from, { x: -dir * W2, filter: 'blur(6px)', duration: 0.26, ease: 'power3.in', onComplete: function(){ from.classList.remove('on'); g.set(from, { clearProps: 'transform,filter' }); } }, 0);
      tl.fromTo(to, { x: from ? dir * W2 : 0, filter: from ? 'blur(6px)' : 'blur(0px)' }, { x: 0, filter: 'blur(0px)', duration: 0.38, ease: 'power4.out', clearProps: 'transform,filter' }, from ? 0.14 : 0);
      tl.fromTo($('h1', to), { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.32, ease: 'back.out(2)', clearProps: 'opacity,transform' }, from ? 0.2 : 0.1);
      if (items.length) tl.fromTo(items, { opacity: 0, y: 22 }, { opacity: 1, y: 0, duration: 0.3, ease: 'back.out(2)', stagger: 0.05, clearProps: 'opacity,transform' }, from ? 0.3 : 0.2);
      return tl; });
    if (!tl && from && from !== to) from.classList.remove('on');
    try { ($('h1', to) || to).setAttribute('tabindex', '-1'); (i === 0 ? nameIn : $('h1', to)).focus({ preventScroll: true }); } catch(e){}
  }
  function next(){
    if (busy) return;
    if (cur === 9){ finish(true); return; }
    if (opts.start === 'links' && QS[cur] && QS[cur].kind === 'links'){ if (!linksCheck()) return; loading(); return; }
    if (cur === 0) a.artistName = nameIn.value.trim().slice(0, 30);
    if (QS[cur] && QS[cur].id === 'genres') a.genreOther = a.genres.indexOf('autre') >= 0 ? ($('#obOther', box).value || '').trim().slice(0, 60) : '';
    if (QS[cur] && QS[cur].kind === 'links' && !linksCheck()) return;
    var st = steps(), k = st.indexOf(cur);
    if (k < st.length - 1) show(st[k + 1], 1); else loading();
  }
  function linksCheck(){
    var first = null;
    $$('.ob-in[data-l]', box).forEach(function(w){ var k = w.dataset.l, v = a.links[k], wrong = !linkOk(k, v), need = !v && linkNeed(k, a), bad = wrong || need, m = $('.ob-bad', w), l = LINKS.filter(function(x){ return x[0] === k; })[0];
      w.classList.toggle('bad', bad); m.hidden = !bad; m.textContent = wrong ? (k === 'spotify' ? t('ob.badsp') : t('ob.badlink', { site: l[1] })) : need ? t('ob.needOne', { site: l[1] }) : ''; if (bad && !first) first = w; });
    if (first){ try { $('input', first).focus(); } catch(e){} }
    return !first;
  }
  function prev(){ if (busy) return; var st = steps(), k = st.indexOf(cur); if (k > 0) show(st[k - 1], -1); }
  // (24/11, « Stats ») about 9 s of « analysis », at an uneven pace: quick steps, one or two that drag 2 to 3 s
  function loading(){
    busy = true; var lines = obLines(a), host = $('.ob-lns', load), pct = $('.ob-pct', load), arc = $('.arc', load);
    $('.ob-lt', load).textContent = t('ob.load'); host.innerHTML = lines.map(function(l){ return '<div class="ob-ln"><u aria-hidden="true">' + l[0] + '</u><span>' + l[1] + '</span></div>'; }).join('');
    load.classList.add('on'); bar.style.transform = 'scaleX(1)';
    obSave({ v: 2, done: Date.now(), a: a });
    var done = function(){ ready(); };
    var n = lines.length, tot = lines.reduce(function(x, l){ return x + l[2]; }, 0);
    var tl = play(function(g){ var tl = g.timeline({ onComplete: done }), P = { v: 0 }, at = 0.4, pc = 0;
      tl.fromTo(load, { yPercent: 100 }, { yPercent: 0, duration: 0.5, ease: 'power3.inOut' }, 0);
      tl.fromTo($('.ob-ring img', load), { rotation: -6 }, { rotation: 6, duration: 0.5, ease: 'sine.inOut', repeat: Math.max(1, Math.round(tot / 0.5) - 1), yoyo: true }, 0.4);
      $$('.ob-ln', load).forEach(function(l, k){ var d = lines[k][2], to = Math.round(100 * (pc + d) / tot), from = Math.round(100 * pc / tot); pc += d;
        tl.fromTo(l, { opacity: 0, y: 40, scale: 0.9 }, { opacity: 1, y: 0, scale: 1, duration: 0.3, ease: 'back.out(2)' }, at);
        // the ring and the per cent follow each step: fast when it is fast, slow when it drags
        tl.fromTo(arc, { strokeDashoffset: 1382.3 * (1 - from / 100) }, { strokeDashoffset: 1382.3 * (1 - to / 100), duration: d, ease: d > 1.8 ? 'power2.inOut' : 'power1.out' }, at);
        tl.fromTo(P, { v: from }, { v: to, duration: d, ease: d > 1.8 ? 'power2.inOut' : 'power1.out', onUpdate: function(){ pct.textContent = Math.round(P.v) + ' %'; } }, at);
        if (k < n - 1) tl.to(l, { opacity: 0, y: -30, filter: 'blur(6px)', duration: 0.2, ease: 'power2.in' }, at + d - 0.15);
        at += d; });
      tl.to(load, { yPercent: -105, duration: 0.5, ease: 'power3.in' }, at + 0.3);
      return tl; });
    // a touch passes it; with « less motion » the result comes at once
    load.onclick = function(){ if (tl) tl.timeScale(6); };
    if (!tl){ pct.textContent = '100 %'; done(); }
  }
  // « Ton analyse est prête »: a blurred preview with a padlock; signed out → « Crée ton compte pour la voir »
  function ready(){
    load.classList.remove('on'); busy = false;
    var signed = !!(M.acct && M.acct.state.user);
    var rich = W.StalakM5 && W.StalakM5.preview && W.StalakM5.preview();
    planS.innerHTML = '<h1>' + esc(t('ob.ready')) + '</h1>' + (rich ? '<div class="ob-lock ob-rich">' + rich + '</div>' : '<div class="ob-lock" aria-hidden="true"><div class="ob-fake"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div><div class="ob-fl"><b></b><b></b><b></b></div><span class="ob-pad">🔒</span></div>')
      + '<p class="ob-hint">' + esc(t(signed ? 'ob.readyIn' : 'ob.readyP')) + '</p>';
    var from = $('.ob-q.on', box); if (from) from.classList.remove('on');
    show(9, 1); cta.textContent = t(signed ? 'ob.see' : 'ob.create');
    play(function(g){ return g.timeline().fromTo($('.ob-lock', planS), { scale: 0.9, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.45, ease: 'back.out(2)', clearProps: 'transform,opacity' }, 0.2)
      .fromTo($('.ob-pad, .m5-pad', planS), { scale: 0.3, rotation: -20 }, { scale: 1, rotation: 0, duration: 0.5, ease: 'back.out(3)', clearProps: 'transform' }, 0.45)
      .fromTo(cta, { y: 30, scale: 0.92 }, { y: 0, scale: 1, duration: 0.5, ease: 'back.out(2)', clearProps: 'transform' }, 0.5); });
  }
  function finish(done){
    if (!done){ for (var k in a.links) if (!linkOk(k, a.links[k])) delete a.links[k]; var was = obState(); obSave({ v: 2, skipped: Date.now(), a: a, done: was && was.done || undefined }); }
    var end = function(){ box.remove(); root.classList.remove('m2-onb'); ob = null; try { last && last.focus && last.focus(); } catch(e){} W.__stalakOnbDone = 1;
      // then « Stats »: signed in, the analysis; signed out, the account to create first (Stats opens after it)
      if (opts.from === 'stats' && W.StalakM5) W.StalakM5.after(!!done); };
    if (!play(function(g){ return g.to(box, { yPercent: -104, duration: 0.42, ease: 'power3.in', onComplete: end }); })) end();
  }
  box.addEventListener('click', function(ev){
    var b = ev.target.closest && ev.target.closest('.ob-op'); if (!b || busy) return;
    var q = QS[+b.closest('.ob-q').dataset.i], v = b.dataset.v;
    if (q.kind === 'multi'){ var arr = a[q.id], k = arr.indexOf(v); if (k >= 0) arr.splice(k, 1); else arr.push(v); b.setAttribute('aria-pressed', String(k < 0)); }
    else { a[q.id] = a[q.id] === v ? '' : v; $$('.ob-op', b.parentNode).forEach(function(x){ x.setAttribute('aria-pressed', String(x.dataset.v === a[q.id])); }); }
    if (q.id === 'genres'){ var of = $('.ob-other', box), on = a.genres.indexOf('autre') >= 0; of.hidden = !on; if (on){ try { $('input', of).focus({ preventScroll: true }); } catch(e){} } }
    play(function(g){ return g.timeline().to(b, { scale: 0.96, duration: 0.08 }).to(b, { scale: 1, duration: 0.3, ease: 'back.out(3)', clearProps: 'transform' }); });
  });
  box.addEventListener('input', function(ev){ var w = ev.target.closest && ev.target.closest('.ob-in[data-l]'); if (!w) return; var v = ev.target.value.trim().slice(0, 200); if (v) a.links[w.dataset.l] = v; else delete a.links[w.dataset.l]; w.classList.toggle('has', !!v && linkOk(w.dataset.l, v)); if (w.classList.contains('bad') && linkOk(w.dataset.l, v)){ w.classList.remove('bad'); $('.ob-bad', w).hidden = true; } });
  nameIn.addEventListener('keydown', function(ev){ if (ev.key === 'Enter'){ ev.preventDefault(); next(); } });
  box.addEventListener('keydown', function(ev){ if (ev.key === 'Tab'){ var f = $$('button:not([hidden]), input', box).filter(function(x){ return x.getClientRects().length; }); if (!f.length) return;
    if (ev.shiftKey && D.activeElement === f[0]){ ev.preventDefault(); f[f.length - 1].focus(); } else if (!ev.shiftKey && D.activeElement === f[f.length - 1]){ ev.preventDefault(); f[0].focus(); } } });
  cta.onclick = next; back.onclick = prev; skip.onclick = function(){ if (!busy) finish(false); };
  if (!play(function(g){ return g.fromTo(box, { yPercent: 100 }, { yPercent: 0, duration: 0.45, ease: 'power3.out', clearProps: 'transform' }); })) { /* shown at once */ }
  show(opts.start === 'links' ? QS.map(function(q){ return q.kind; }).indexOf('links') : 0, 1);
}
// the first launch on this phone, after the opening; never over an edit, a page of the account or a link to something
function obMaybe(){
  if (ob || obState() || !M.phone() || !M.home() || M.view() || location.hash) return;
  if (navigator.webdriver && !W.__stalakOnb) return;
  if (root.classList.contains('splash-on')){ setTimeout(obMaybe, 300); return; }
  var open = function(){ M.gsap().then(function(){ if (!ob && !obState() && M.home() && !M.view()) obOpen(); }); };
  var A = M.acct;
  // signed in and already answered on another phone: nothing is asked twice
  if (A && A.state.user && typeof A.artist === 'function'){
    Promise.resolve(A.artist()).then(function(r){ if (r && r.profile && r.profile.answeredAt){ if (!obState()) store.set(OB_KEY, JSON.stringify({ v: 2, done: Date.now(), sent: Date.now(), remote: 1 })); W.__stalakOnbDone = 1; } else open(); }).catch(open);
  } else open();
}

/* ---- the app tells what is shown ---------------------------------------------------------------------------------------- */
var lastView = null;
function sync(){
  var phone = M.phone(), v = phone ? M.view() : null, fresh = v !== lastView; lastView = v;
  lgRender(v === 'login', fresh); pfRender(v === 'account', fresh);
  ptrOn = v === 'gallery'; if (ptrOn) ptrBuild(); else if (ptr && ptrD && !ptrBusy){ ptrD = 0; ptrSet(0); }
  if (legal && v !== 'account'){ legal.remove(); legal = null; }
  obSend();
}
M.on(sync); sync();
W.StalakM2 = { onboarding: obOpen, state: obState };
// (24/11) the first launch shows the tutorial (lot 4); the questionnaire opens from « Stats » (src/mobile5.js)
})();
