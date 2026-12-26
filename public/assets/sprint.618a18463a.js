/* App & montage, « Sprint conversion » (7/12/2026, docs/handoff/chef-sprint-conversion.md; target picture:
   docs/audit/2026-12-07-maquettes-parcours-v2-reference.png, its layout and words, with the real mascot, backgrounds and fonts).
   stalak.app only, every width (a full screen on a phone, a column in the middle of the same sky on a computer). Loaded by the
   app after itself: /assets/sprint.<hash>.js. It carries its own style and words (EN / FR) and talks to the app through
   window.StalakSprint (src/app.js) and window.StalakM.pw: every price, trial and payment is the app's (the server's settings);
   nothing here sets a price or opens a payment of its own.
   Lot 1:
   - screen 8, « Export your snippet »: before every free export, the free video (a real button) or Pro;
   - screen 13, « How your free week works »: before the sign-in and Paddle, when the offer chosen has a free trial. The date
     and the amount are computed from that offer.
   Lot 2:
   - screen 6, « Syncing your takes to the beat »: after « Make my snippet » when the takes are still being synced: the real
     stage of each take, nothing to do, and the preview opens (and plays) by itself once they are all ready.
   Lot 3:
   - screen 10, « Your iPhone ran out of memory »: after an export that the memory stopped on a phone (twice in the page, or
     the tab closed by the browser and found at the next visit): the takes are safe, « Export in 720p » or « Try again in
     full quality ».
   Under test (navigator.webdriver) it stays off unless the test asks (window.__stalakSCon), so the older tests keep the
   journey they know. */
(function(){
'use strict';
var M = window.StalakM, P = M && M.pw, H = window.StalakSprint, D = document, W = window;
if (!M || !P || !H || W.__stalakSC) return;
if (navigator.webdriver && !W.__stalakSCon) return;
W.__stalakSC = 1;
var $ = function(s, r){ return (r || D).querySelector(s); }, $$ = function(s, r){ return Array.prototype.slice.call((r || D).querySelectorAll(s)); };
function el(tag, cls, html){ var e = D.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
function esc(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

/* ---- words (the target picture's, word for word; « MOST POPULAR »: the owner's decision of 7/12. « Higher quality » taken away on 7/12, 10 h, by the owner: a Pro export has the same quality as a free one today) ---- */
var TX = {
en: { back: 'Back', expT: 'Export your snippet', free: 'Free', pro: 'Pro', most: 'Most popular', perM: '{m}/mo',
  unl: 'Unlimited exports', wm: 'With Stalak watermark', nowm: 'No watermark', goFree: 'Export for free', baA: 'With', baB: 'Without', baL: 'Your video with and without the Stalak watermark',
  week: 'Start my free week', tryN: 'Try {n} days free', getPro: 'Get Pro', o1Go: 'Remove the watermark for {p}',
  fine: '{n} days free then {m}/month. Auto-renews until canceled.', fine1: '{n} days free, then {m}/month from {d}. Auto-renews until canceled.', filt: 'Unlock all filters', clipm: 'Make a real music video (Clip mode)',
  legalY: 'Then {a}/year from {d} unless you cancel. Cancel anytime.', legalM: 'Then {a}/month from {d} unless you cancel. Cancel anytime.',
  paidM: '{a} a month. Cancel anytime online.', all: 'See all plans',
  rcT: 'How your free week works', rcTn: 'How your {n} free days work', rc1: 'Today: {z}', rc2: 'Before {d}: a reminder email',
  rc3Y: '{d}: {a} for 1 year', rc3M: '{d}: {a} for 1 month', rc4: 'Card needed, not charged today', rc5: 'Cancel in 2 taps',
  rcGo: 'Continue to payment', rcBack: 'Back to my video',
  syT: 'Syncing your takes to the beat', syB: 'Nothing to do. Your preview opens by itself in a few seconds.', syTk: 'Take {n}', syOk: 'Ready', syCut: 'Making the cuts',
  liT: 'Your {d} ran out of memory', d_iphone: 'iPhone', d_ipad: 'iPad', d_phone: 'phone', d_computer: 'computer',
  li1: 'Your takes are safe', li2: 'Same cuts, same lip sync', li3: 'Lighter file: 720p instead of 1080p', liGo: 'Export in 720p', liFull: 'Try again in full quality', liWait: 'Getting your takes back…',
  liMT: 'Full quality is too heavy for your {d}', liM1: 'Full quality: 1080p, {q} Mbit/s', liM2: 'Cut to {s} s, it stays at full quality', liM3: 'Lighter: {b} Mbit/s, a little less sharp', liMShort: 'Cut to {s} s (full quality)', liMLight: 'Export lighter ({b} Mbit/s)',
  liLT: 'Long video: let’s go easy on your {d}', liL2: '720p: made in one go, even when it’s long', liL3: 'Full quality can stop past 45 seconds', liLFull: 'Export in full quality' },
fr: { back: 'Retour', expT: 'Exporte ton snippet', free: 'Gratuit', pro: 'Pro', most: 'Le plus choisi', perM: '{m}/mois',
  unl: 'Exports illimités', wm: 'Avec le filigrane Stalak', nowm: 'Sans filigrane', goFree: 'Exporter gratuitement', baA: 'Avec', baB: 'Sans', baL: 'Ta vidéo avec et sans le filigrane Stalak',
  week: 'Commencer ma semaine gratuite', tryN: 'Essayer {n} jours gratuits', getPro: 'Prendre Pro', o1Go: 'Retire le filigrane pour {p}',
  fine: '{n} jours gratuits puis {m}/mois. Renouvelé automatiquement jusqu’à l’annulation.', fine1: '{n} jours gratuits, puis {m}/mois à partir du {d}. Renouvelé automatiquement jusqu’à l’annulation.', filt: 'Tous les filtres débloqués', clipm: 'Fais un vrai clip (mode Clip)',
  legalY: 'Puis {a}/an dès le {d}, sauf si tu annules. Annulable à tout moment.', legalM: 'Puis {a}/mois dès le {d}, sauf si tu annules. Annulable à tout moment.',
  paidM: '{a} par mois. Annulable à tout moment en ligne.', all: 'Voir toutes les formules',
  rcT: 'Comment marche ta semaine gratuite', rcTn: 'Comment marchent tes {n} jours gratuits', rc1: 'Aujourd’hui : {z}', rc2: 'Avant le {d} : un e\u2011mail de rappel',
  rc3Y: 'Le {d} : {a} pour 1\u00a0an', rc3M: 'Le {d} : {a} pour 1\u00a0mois', rc4: 'Carte demandée, rien n’est débité aujourd’hui', rc5: 'Annulable en 2 gestes',
  rcGo: 'Continuer vers le paiement', rcBack: 'Retour à ma vidéo',
  syT: 'On cale tes prises sur le rythme', syB: 'Rien à faire. Ton aperçu s’ouvre tout seul dans quelques secondes.', syTk: 'Prise {n}', syOk: 'Prête', syCut: 'On fait les coupes',
  liT: 'Ton {d} a manqué de mémoire', d_iphone: 'iPhone', d_ipad: 'iPad', d_phone: 'téléphone', d_computer: 'ordinateur',
  li1: 'Tes prises sont à l’abri', li2: 'Mêmes coupes, même synchro des lèvres', li3: 'Fichier plus léger : 720p au lieu de 1080p', liGo: 'Exporter en 720p', liFull: 'Réessayer en pleine qualité', liWait: 'On récupère tes prises…',
  liMT: 'La qualité max est trop lourde pour ton {d}', liM1: 'Qualité max : 1080p, {q} Mbit/s', liM2: 'Coupée à {s} s, elle reste en qualité max', liM3: 'Plus léger : {b} Mbit/s, un peu moins net', liMShort: 'Couper à {s} s (qualité max)', liMLight: 'Exporter plus léger ({b} Mbit/s)',
  liLT: 'Vidéo longue : on ménage ton {d}', liL2: '720p : faite d’une traite, même longue', liL3: 'La pleine qualité peut s’arrêter après 45 secondes', liLFull: 'Exporter en pleine qualité' }
};
function t(k, v){ var s = (TX[M.lang()] || TX.en)[k] || TX.en[k] || k; if (v) for (var x in v) s = s.split('{' + x + '}').join(v[x]); return s; }
function loc(){ return M.lang() === 'fr' ? 'fr-FR' : 'en-US'; }
function zero(cur){ try { return new Intl.NumberFormat(loc(), { style: 'currency', currency: cur || 'USD', currencyDisplay: 'narrowSymbol', minimumFractionDigits: 2 }).format(0); } catch(e){ return '0.00'; } }
function dayAfter(n){ return new Date(Date.now() + n * 864e5).toLocaleDateString(loc(), { month: 'short', day: 'numeric' }); }

/* ---- drawings: stroke icons (no emoji), the same hand as the app's ---- */
var I = {
  bk: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M14.5 5.5L8 12l6.5 6.5"/></svg>',
  ok: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="10"/><path d="M7.5 12.4l3 3 6-6.4"/></svg>',
  go: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 12h15M13 6l6 6-6 6"/></svg>',
  // (7/12 14 h, owner: « mieux dessinés, dans le style de Stalak, et qui bougent un peu ») an ice cube and a crown drawn with their
  // faces, lights and a sparkle; their small moves are in show()
  cube: '<svg class="sc-art sc-cube" viewBox="-6 -6 60 60" aria-hidden="true" focusable="false"><g class="a-body"><path d="M24 4.5L42 14v20L24 43.5 6 34V14z" fill="#8fd0ff" stroke="#0a0d14" stroke-width="3.2" stroke-linejoin="round"/>'
    + '<path d="M24 4.5L42 14 24 23.5 6 14z" fill="#e8f6ff" stroke="none"/><path d="M24 23.5V43.5L6 34V14z" fill="#b9e2ff" stroke="none"/><path d="M6 14l18 9.5L42 14M24 23.5v20" fill="none" stroke="#0a0d14" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/>'
    + '<path d="M24 4.5L42 14v20L24 43.5 6 34V14z" fill="none" stroke="#0a0d14" stroke-width="3.2" stroke-linejoin="round"/><path d="M11 20.5v8M15.5 23v4" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/><path d="M30 28.5l7-3.7" fill="none" stroke="#e8f6ff" stroke-width="2.4" stroke-linecap="round"/></g>'
    + '<path class="a-spark" d="M39 3.5l1.5 3.5 3.5 1.5-3.5 1.5L39 13.5 37.5 10 34 8.5 37.5 7z" fill="#fff" stroke="#0a0d14" stroke-width="1.6" stroke-linejoin="round"/></svg>',
  crown: '<svg class="sc-art sc-crown" viewBox="-6 -6 60 60" aria-hidden="true" focusable="false"><g class="a-body"><path d="M7 36L4.5 14.5 15.5 23 24 8l8.5 15 11-8.5L41 36z" fill="#ffd23f" stroke="#0a0d14" stroke-width="3.2" stroke-linejoin="round"/>'
    + '<path d="M24 8l8.5 15 11-8.5L41 36H24z" fill="#f2b400" stroke="none"/><path d="M7 36L4.5 14.5 15.5 23 24 8l8.5 15 11-8.5L41 36z" fill="none" stroke="#0a0d14" stroke-width="3.2" stroke-linejoin="round"/>'
    + '<rect x="6.5" y="34" width="35" height="8" rx="3" fill="#ffe27a" stroke="#0a0d14" stroke-width="3"/><circle cx="24" cy="38" r="2.2" fill="#ff6b9a" stroke="#0a0d14" stroke-width="1.6"/><circle cx="14" cy="38" r="1.7" fill="#6fd0ff" stroke="#0a0d14" stroke-width="1.4"/><circle cx="34" cy="38" r="1.7" fill="#6fd0ff" stroke="#0a0d14" stroke-width="1.4"/>'
    + '<circle cx="4.5" cy="14" r="2.8" fill="#fff" stroke="#0a0d14" stroke-width="2.2"/><circle cx="24" cy="7.5" r="3.2" fill="#fff" stroke="#0a0d14" stroke-width="2.2"/><circle cx="43.5" cy="14" r="2.8" fill="#fff" stroke="#0a0d14" stroke-width="2.2"/><path d="M12 24.5l1.5 6" fill="none" stroke="#fff5c2" stroke-width="2.4" stroke-linecap="round"/></g>'
    + '<path class="a-spark" d="M40 22.5l1.2 2.8 2.8 1.2-2.8 1.2L40 30.5l-1.2-2.8-2.8-1.2 2.8-1.2z" fill="#fff" stroke="#0a0d14" stroke-width="1.5" stroke-linejoin="round"/></svg>',
  cal: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>',
  mail: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="3" y="5.5" width="18" height="13.5" rx="3"/><path d="M4 8l8 6 8-6"/></svg>',
  card: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="3" y="5.5" width="18" height="13.5" rx="3"/><path d="M3 10.5h18M7 15h4"/></svg>',
  x: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="9"/><path d="M9 9l6 6M15 9l-6 6"/></svg>',
  spin: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M19.5 9A8 8 0 0 0 5 8.5M4.5 15A8 8 0 0 0 19 15.500"/><path d="M5 4v4.5h4.500M19 20v-4.500h-4.500"/></svg>'
};

var INK = '#0a0d14';
var FLAKES = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='240' height='240' viewBox='0 0 240 240'%3E%3Cg fill='%23ffffff'%3E%3Ccircle cx='18' cy='22' r='3' opacity='.9'/%3E%3Ccircle cx='96' cy='12' r='2' opacity='.6'/%3E%3Ccircle cx='170' cy='40' r='3.5' opacity='.85'/%3E%3Ccircle cx='222' cy='96' r='2' opacity='.6'/%3E%3Ccircle cx='60' cy='88' r='2.5' opacity='.7'/%3E%3Ccircle cx='128' cy='120' r='3' opacity='.9'/%3E%3Ccircle cx='30' cy='160' r='2' opacity='.6'/%3E%3Ccircle cx='196' cy='176' r='3' opacity='.8'/%3E%3Ccircle cx='92' cy='204' r='2.5' opacity='.7'/%3E%3Ccircle cx='150' cy='224' r='2' opacity='.6'/%3E%3C/g%3E%3C/svg%3E\")";
// the snow at the bottom of every screen of the target picture: two rounded drifts, the near one white
var DRIFT = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 430 90' preserveAspectRatio='none'%3E%3Cpath d='M0 46 Q60 14 120 40 T250 34 T370 30 T430 44 V90 H0z' fill='%23cfe8ff'/%3E%3Cpath d='M0 66 Q70 36 150 58 T300 52 T430 60 V90 H0z' fill='%23ffffff'/%3E%3C/svg%3E\")";
var CSS = ''
+ '.sc{position:fixed;inset:0;z-index:66;overflow-x:hidden;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;'
+   'background:radial-gradient(90vw 36vh at 50% 22%,rgba(255,255,255,.22),transparent 70%),linear-gradient(180deg,#0b2f73 0%,#1f6fd6 48%,#6fb6ff 80%,#cfe8ff 100%);background-color:#1f6fd6;'
+   'font:500 15px/1.35 var(--body);color:' + INK + ';-webkit-tap-highlight-color:transparent}'
+ '.sc.sc-rc{z-index:80}html.sc-on .tabbar,html.sc-on .help-cube{display:none !important}'
+ '.sc::before,.sc::after{content:"";position:fixed;left:-60px;right:-60px;top:-240px;height:calc(100vh + 480px);background:' + FLAKES + ' 0 0/240px 240px;pointer-events:none;will-change:transform}'
+ '.sc::before{background-size:150px 150px;background-position:70px 40px;opacity:.45;animation:al-snow-far 19s linear infinite}'
+ '.sc::after{animation:al-snow-near 13s linear infinite}'
+ '.sc-dr{position:fixed;left:0;right:0;bottom:0;height:86px;background:' + DRIFT + ' center bottom/100% 100% no-repeat;pointer-events:none}'
+ '.sc-in{position:relative;z-index:1;box-sizing:border-box;display:flex;flex-direction:column;width:100%;max-width:430px;min-height:100%;margin:0 auto;'
+   'padding:max(10px,env(safe-area-inset-top,0px)) 18px calc(max(14px,env(safe-area-inset-bottom,0px)) + 40px)}'
+ '.sc-top{display:flex;align-items:center;gap:12px;min-height:44px}'
+ '.sc-bk{flex:none;display:grid;place-items:center;width:44px;height:44px;padding:0;border:3px solid ' + INK + ';border-radius:50%;background:#fff;box-shadow:0 3px 0 ' + INK + ';cursor:pointer}'
+ '.sc-bk svg{width:22px;height:22px;fill:none;stroke:' + INK + ';stroke-width:3;stroke-linecap:round;stroke-linejoin:round}'
+ '.sc-bk:active,.sc-btn:active{transform:translateY(3px);box-shadow:0 1px 0 ' + INK + '}'
+ '.sc-bars{flex:1;display:flex;gap:7px}.sc-bars i{flex:1;height:10px;border:2.5px solid ' + INK + ';border-radius:99px;background:#fff}.sc-bars i.on{background:#4a93ea}'
+ '.sc-sp{flex:none;width:44px}'
+ '.sc-hd{position:relative;display:flex;align-items:flex-end;min-height:66px;margin:8px 0 0;padding-right:88px}'
+ '.sc-h{margin:0 0 10px;font:400 clamp(24px,7.4vw,30px)/1.08 var(--display);color:#fff;-webkit-text-stroke:6px ' + INK + ';paint-order:stroke fill;text-shadow:0 3px 0 ' + INK + ';text-wrap:balance}'
+ '.sc-m{position:absolute;right:-2px;bottom:-14px;z-index:2;width:86px;height:86px;object-fit:contain;filter:drop-shadow(0 3px 0 rgba(10,13,20,.25));pointer-events:none}'
+ '.sc-card{position:relative;box-sizing:border-box;margin:0 0 14px;padding:11px 14px 14px;border:3.5px solid ' + INK + ';border-radius:22px;background:#fff;box-shadow:0 5px 0 ' + INK + '}'
+ '.sc-ch{display:flex;align-items:center;flex-wrap:wrap;gap:6px 8px;min-height:30px}'
+ '.sc-ic{flex:none;width:30px;height:30px}.sc-ic svg{display:block;width:100%;height:100%;fill:none;stroke:' + INK + ';stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}'
+ '.sc-ch .sc-ic{width:50px;height:50px;margin:-9px -5px -9px -8px}.sc-ic svg.sc-art{fill:initial;stroke:initial;stroke-width:initial;overflow:visible}.sc-ic svg.sc-art *{vector-effect:none}.sc-art .a-body,.sc-art .a-spark{transform-box:fill-box;transform-origin:50% 60%}'
+ '.sc-ch b{font:400 23px/1 var(--display)}'
+ '.sc-tag{padding:4px 8px 3px;border:2.5px solid ' + INK + ';border-radius:8px;background:#ffd23f;font:400 clamp(10px,2.9vw,11.5px)/1 var(--display);font-style:normal;letter-spacing:.03em;text-transform:uppercase;white-space:nowrap}'
+ '.sc-ch strong{margin-left:auto;padding-left:2px;font:400 clamp(17px,5.2vw,21px)/1 var(--display);white-space:nowrap}'
+ '.sc-ck{list-style:none;margin:8px 0 0;padding:0;display:grid;gap:5px}'
+ '.sc-ck li{display:flex;align-items:center;gap:9px;font:500 15px/1.25 var(--body)}'
+ '.sc-ck svg{flex:none;width:20px;height:20px;fill:#2fbf5b;stroke:#fff;stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round}.sc-ck svg circle{stroke:' + INK + ';stroke-width:1.6}'
+ '.sc-btn{display:flex;align-items:center;justify-content:center;gap:10px;box-sizing:border-box;width:100%;min-height:46px;margin:10px 0 0;padding:6px 14px;border:3.5px solid ' + INK + ';border-radius:16px;'
+   'background:#fff;color:' + INK + ';box-shadow:0 4px 0 ' + INK + ';font:400 18px/1.1 var(--display);cursor:pointer;text-align:center;text-wrap:balance}'
+ '.sc-btn svg{flex:none;width:22px;height:22px;fill:none;stroke:' + INK + ';stroke-width:3;stroke-linecap:round;stroke-linejoin:round}'
+ '.sc-btn.sc-y{min-height:54px;background:#ffd23f;box-shadow:0 5px 0 ' + INK + ';font-size:clamp(17px,5.4vw,22px)}'
+ '.sc-btn:focus-visible,.sc-bk:focus-visible,.sc-lnk:focus-visible{outline:3px solid #ffd23f;outline-offset:3px}'
+ '.sc-fine{margin:9px 0 0;font:500 12px/1.35 var(--body);color:#3d4a63;text-align:center;text-wrap:balance}.sc-fine + .sc-fine{margin-top:2px}'
+ '.sc-lnk{align-self:center;min-height:44px;margin:-6px 0 0;padding:6px 12px;border:0;background:none;color:#0e3f8f;font:700 15.5px/1.2 var(--body);text-decoration:underline;text-underline-offset:3px;cursor:pointer}'
+ '.sc-rows{list-style:none;margin:0;padding:0}'
+ '.sc-rows li{display:flex;align-items:center;gap:14px;min-height:50px;padding:6px 2px;font:600 16px/1.25 var(--body)}.sc-rows li + li{border-top:2px solid #e3ecf7}'
+ '.sc-rows .sc-ic{width:28px;height:28px}.sc-rows .sc-ic.y svg path:first-child{fill:#ffd23f}'
+ '.sc-rc .sc-card{margin-top:4px;padding:6px 16px}.sc-rc .sc-btn.sc-y{margin-top:6px;min-height:58px}.sc-rc .sc-fine{color:#0a2350;margin:14px 6px 2px;font-size:12.5px}.sc-rc .sc-lnk{margin-top:4px}'
+ '.sc-rc .sc-hd{min-height:88px;margin-top:14px}'
/* screen 8 (27/12, owner): the person's own video, whole, the line going from « with » to « without » by itself, as on the end screen
   (src/mobile4.js .m4-ba). It takes the height the cards leave: the two buttons stay in sight without scrolling */
+ '.sc-ba{position:relative;box-sizing:border-box;width:min(calc(var(--bh)*var(--ar)),54%);aspect-ratio:var(--ar);overflow:hidden;border:3.5px solid ' + INK + ';border-radius:16px;background:#d6ecff;box-shadow:0 5px 0 ' + INK + ';isolation:isolate}'
/* an upright video: on the left, the title and the free card beside it, Pro under them over the whole width */
+ '.sc-vt .sc-in{--bh:clamp(236px,calc(100svh - 392px),330px);display:grid;grid-template-columns:auto minmax(0,1fr);grid-template-rows:auto auto 1fr auto auto;column-gap:12px;align-content:start}.sc-vt .sc-in > .sc-top,.sc-vt .sc-in > .sc-pro,.sc-vt .sc-in > .sc-lnk{grid-column:1/-1}'
+ '.sc-vt .sc-ba{grid-column:1;grid-row:2/4;width:calc(var(--bh)*var(--ar));align-self:start;margin:10px 0 17px}.sc-vt .sc-hd{grid-column:2;grid-row:2;min-height:0;margin:8px 0 0;padding:0}.sc-vt .sc-h{margin:0 0 8px;font-size:clamp(21px,6.3vw,26px)}'
+ '.sc-vt .sc-m{right:-4px;bottom:-9px;width:clamp(48px,15.5vw,64px);height:auto}.sc-vt .sc-free{grid-column:2;grid-row:3;align-self:end;margin-bottom:17px;padding:9px 10px 11px}'
+ '.sc-vt .sc-free .sc-ch{flex-wrap:nowrap;gap:5px}.sc-vt .sc-free .sc-ch b{font-size:clamp(18px,5.2vw,21px)}.sc-vt .sc-free .sc-ch strong{font-size:clamp(16px,4.6vw,19px)}.sc-vt .sc-free .sc-ic{width:42px;height:42px}.sc-vt .sc-free .sc-btn{padding:5px 6px;font-size:clamp(15px,4.2vw,17px)}'
+ '.sc-vt .sc-ck{margin-top:6px;gap:4px}.sc-vt .sc-ck li{font-size:14px}.sc-vt .sc-free .sc-ck li{gap:6px;font-size:13px}.sc-vt .sc-free .sc-ck svg{width:18px;height:18px}.sc-vt .sc-pro{padding:9px 14px 12px}'
+ '@media (max-width:350px){.sc-vt .sc-m{display:none}.sc-vt .sc-in{--bh:236px;column-gap:10px}.sc-vt .sc-free{padding:9px 8px 11px}.sc-vt .sc-free .sc-ic{width:36px;height:36px}}'
/* another shape (4:5, square, 16:9): at the top, the title beside it */
+ '.sc-vw .sc-hd{--bh:clamp(148px,calc(100svh - 500px),260px);align-items:center;gap:14px;min-height:0;margin:8px 0 16px;padding-right:0}.sc-vw .sc-ba{flex:none}'
+ '.sc-vw .sc-ht{flex:1;min-width:0;display:flex;flex-direction:column;align-items:flex-start}.sc-vw .sc-h{margin:0;font-size:clamp(20px,6.2vw,28px)}.sc-vw .sc-m{position:static;align-self:flex-end;width:62px;height:auto;margin:-4px 0 -8px}'
+ '.sc-ba canvas{position:absolute;left:0;top:0;display:block;width:100%;height:100%}.sc-ba-in{position:absolute;inset:0;opacity:0;transition:opacity .24s cubic-bezier(.165,.84,.44,1)}.sc-ba.on .sc-ba-in{opacity:1}'
+ '.sc-ba-w{position:absolute;inset:0;overflow:hidden;transform:translateX(-50%)}.sc-ba-w canvas{transform:translateX(50%)}.sc-ba-l{position:absolute;inset:0;transform:translateX(50%)}'
+ '.sc-ba-l::before{content:"";position:absolute;left:-2px;top:0;bottom:0;width:4px;background:#ffd23f;box-shadow:0 0 0 1.5px ' + INK + '}'
+ '.sc-ba i{position:absolute;bottom:6px;padding:3px 6px;border:2px solid ' + INK + ';border-radius:8px;font:800 11px/1.1 var(--body);font-style:normal;color:' + INK + '}.sc-ba-x{left:6px;background:#fff}.sc-ba-y{right:6px;background:#ffd23f}'
+ '.sc-ba.on .sc-ba-w{animation:scbaA 5.5s cubic-bezier(.645,.045,.355,1) infinite}.sc-ba.on .sc-ba-w canvas{animation:scbaB 5.5s cubic-bezier(.645,.045,.355,1) infinite}.sc-ba.on .sc-ba-l{animation:scbaC 5.5s cubic-bezier(.645,.045,.355,1) infinite}.sc-ba.on .sc-ba-x{animation:scbaX 5.5s ease infinite}.sc-ba.on .sc-ba-y{animation:scbaY 5.5s ease infinite}'
+ '@keyframes scbaA{0%,12%,100%{transform:translateX(0)}50%,68%{transform:translateX(-100%)}}@keyframes scbaB{0%,12%,100%{transform:translateX(0)}50%,68%{transform:translateX(100%)}}@keyframes scbaC{0%,12%,100%{transform:translateX(101%)}50%,68%{transform:translateX(-1%)}}'
+ '@keyframes scbaX{0%,18%,95%,100%{opacity:1}26%,87%{opacity:0}}@keyframes scbaY{0%,28%,85%,100%{opacity:0}37%,76%{opacity:1}}'
/* screen 6: the mascot and her bubble, one row per take (a tick or the turning arrows, « Take 2 · 62% », its bar) */
+ '.sc-sy .sc-h{margin:22px 0 0;font-size:clamp(26px,8vw,32px)}'
+ '.sc-say{display:flex;align-items:center;gap:6px;margin:18px 0 16px}.sc-say img{flex:none;width:104px;height:104px;object-fit:contain;filter:drop-shadow(0 3px 0 rgba(10,13,20,.25))}'
+ '.sc-say p{position:relative;flex:1;min-width:0;margin:0;padding:12px 14px;border:3.5px solid ' + INK + ';border-radius:22px;background:#d6ecff;box-shadow:0 4px 0 ' + INK + ';font:400 17px/1.25 var(--display);text-wrap:balance}'
+ '.sc-say p::after{content:"";position:absolute;left:-10px;top:50%;width:14px;height:14px;margin-top:-7px;background:#d6ecff;border-left:3.5px solid ' + INK + ';border-bottom:3.5px solid ' + INK + ';border-radius:0 0 0 5px;transform:rotate(45deg)}'
+ '.sc-tks{list-style:none;margin:0;padding:0}.sc-tks li{display:flex;align-items:center;gap:14px;padding:13px 2px}.sc-tks li + li{border-top:2px solid #e3ecf7}'
+ '.sc-tks .sc-st{flex:none;width:30px;height:30px}.sc-tks .sc-st svg{display:block;width:100%;height:100%;fill:none;stroke:#1f6fd6;stroke-width:2.8;stroke-linecap:round;stroke-linejoin:round}'
+ '.sc-tks li.ok .sc-st svg{fill:#2fbf5b;stroke:#fff;stroke-width:2.6}.sc-tks li.ok .sc-st svg circle{stroke:' + INK + ';stroke-width:1.6}.sc-tks li:not(.ok) .sc-st svg{animation:sc-turn 1.1s linear infinite}'
+ '@keyframes sc-turn{to{transform:rotate(360deg)}}'
+ '.sc-tks div{flex:1;min-width:0}.sc-tks b{display:block;font:700 16.5px/1.2 var(--body)}'
+ '.sc-pb{display:block;height:12px;margin-top:8px;border:2.5px solid ' + INK + ';border-radius:99px;background:#e3ecf7;overflow:hidden}'
+ '.sc-pb i{display:block;height:100%;width:100%;background:#1f6fd6;transform-origin:0 50%;transform:scaleX(0);transition:transform .35s cubic-bezier(.165,.84,.44,1),background-color .2s ease}.sc-tks li.ok .sc-pb i{background:#2fbf5b}'
+ '.sc-sy.out{opacity:0;transition:opacity .22s ease-out}'
/* screen 10: three ticked lines in a card, the yellow way out, the white one under it */
+ '.sc-li .sc-hd{min-height:96px;margin-top:14px;padding-right:96px}.sc-li .sc-m{width:98px;height:98px;right:-6px;bottom:-10px}'
+ '.sc-li .sc-card{margin-top:6px;padding:6px 16px}.sc-li .sc-rows svg{fill:#2fbf5b;stroke:#fff;stroke-width:2.6}.sc-li .sc-rows svg circle{stroke:' + INK + ';stroke-width:1.6}'
+ '.sc-li .sc-btn{min-height:56px;margin-top:8px}.sc-li .sc-btn.sc-y{min-height:60px;margin-top:6px}.sc-li .sc-btn + .sc-btn{margin-top:14px}'
+ '.sc-li .sc-btn:disabled{opacity:1;background:#d6ecff;color:#5b6884;border-color:#5b6884;box-shadow:0 4px 0 #5b6884;cursor:default}'
+ '@media (min-width:900px) and (hover:hover),(min-width:900px) and (pointer:fine),(min-width:900px) and (pointer:none),(min-width:900px) and (min-height:500.02px){.sc-vt .sc-in{align-content:center}.sc-in{justify-content:center;padding-top:28px}.sc-top{margin-bottom:6px}}'
+ '@media (max-height:600px){.sc-rows li{min-height:44px}}'
+ '@media (prefers-reduced-motion: reduce){.sc::before,.sc::after{animation:none}.sc-tks li:not(.ok) .sc-st svg{animation:none}.sc-pb i,.sc-sy.out,.sc-ba-in{transition:none}.sc-ba.on .sc-ba-w,.sc-ba.on .sc-ba-w canvas,.sc-ba.on .sc-ba-l,.sc-ba.on i{animation:none}.sc-ba-r .sc-ba-w{transform:translateX(50%)}.sc-ba-r .sc-ba-w canvas{transform:translateX(-50%)}.sc-ba-r .sc-ba-x{left:auto;right:6px}.sc-ba-r .sc-ba-y{right:auto;left:6px}}';
D.head.appendChild(el('style', null, CSS)).id = 'scStyle';

/* ---- a screen: opened over the app, closed by its own buttons; the focus goes in and comes back; Escape = its back button ---- */
function screen(cls, label){
  var s = el('div', 'sc ' + cls); s.setAttribute('role', 'dialog'); s.setAttribute('aria-modal', 'true'); s.setAttribute('aria-labelledby', label); s.tabIndex = -1;
  s.appendChild(el('div', 'sc-dr')).setAttribute('aria-hidden', 'true');
  s.appendChild(el('div', 'sc-in'));
  s.addEventListener('keydown', function(e){ if (e.key === 'Escape'){ e.preventDefault(); e.stopPropagation(); var b = $('.sc-bk', s); if (b) b.click(); } });
  return s;
}
function top(n){ return '<div class="sc-top"><button type="button" class="sc-bk" aria-label="' + esc(t('back')) + '">' + I.bk + '</button><div class="sc-bars" aria-hidden="true">'
  + [0, 1, 2].map(function(i){ return '<i' + (i < n ? ' class="on"' : '') + '></i>'; }).join('') + '</div><span class="sc-sp"></span></div>'; }
function show(s){
  var back = D.activeElement; D.body.appendChild(s); D.documentElement.classList.add('sc-on');
  setTimeout(function(){ try { s.focus({ preventScroll: true }); } catch(e){} }, 30);
  // (skill motion-design) the blocks come in from just below, ease-out, 60 ms apart; the mascot keeps moving; nothing when motion is not welcome
  M.gsap().then(function(){ if (!s.isConnected) return; M.play(function(g){
    var tl = g.timeline();
    tl.fromTo($$('.sc-in > *', s), { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.32, ease: 'power3.out', stagger: 0.06, clearProps: 'opacity,transform' }, 0);
    // the ice cube rocks and its light blinks; the crown lifts a little and shines (never with « reduce motion »)
    $$('.sc-art', s).forEach(function(a, i){ var b = $('.a-body', a), sp = $('.a-spark', a), crown = a.classList.contains('sc-crown');
      if (b) g.to(b, crown ? { y: -2.5, rotation: -5, duration: 1.3, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: 0.3 } : { rotation: 7, y: -1.5, duration: 1.5, ease: 'sine.inOut', yoyo: true, repeat: -1 });
      if (sp) g.fromTo(sp, { scale: 0.3, opacity: 0, rotation: -30 }, { scale: 1.15, opacity: 1, rotation: 20, duration: 0.7, ease: 'sine.inOut', yoyo: true, repeat: -1, repeatDelay: 0.5, delay: 0.4 + i * 0.5 }); });
    var m = $('.sc-m, .sc-say img', s); if (m) g.to(m, { y: -5, rotation: 3, duration: 1.1, ease: 'sine.inOut', yoyo: true, repeat: -1, transformOrigin: '50% 90%' });
    return tl; }); });
  return function(){ try { if (W.gsap) W.gsap.killTweensOf($$('.sc-m, .sc-say img, .sc-in > *, .sc-art .a-body, .sc-art .a-spark', s)); } catch(e){} s.remove(); if (!$('.sc')) D.documentElement.classList.remove('sc-on'); try { if (back && back.isConnected) back.focus({ preventScroll: true }); } catch(e){} };
}
function checks(list){ return '<ul class="sc-ck">' + list.map(function(k){ return '<li>' + I.ok + '<span>' + esc(t(k)) + '</span></li>'; }).join('') + '</ul>'; }

/* ---- screen 8: « Export your snippet » ---------------------------------------------------------------------------------- */
var ask = null;   // { s, close, done }
function askFill(){
  if (!ask) return;
  var a = P.amountsOf('pro'), n = P.trialFor('pro', 'month'), m = P.money(a.m, a.cur), box = $('.sc-in', ask.s), up = ask.s.classList.contains('sc-vt');
  // (14/12, owner) the Pro card becomes the 1 € offer for whoever has the right to it, the two amounts given by Paddle in clear;
  // without the right, with a partner code in use, or until Paddle has given the amounts: the usual Pro card (never a guessed
  // amount next to a payment button). The free card does not change.
  var o1 = P.of1Here ? P.of1Here() : null;
  if (!o1 && P.of1Fetch && !ask.fetched){ ask.fetched = true; P.of1Fetch().then(function(p){ if (p && ask) askFill(); }); }
  if (o1 && !ask.o1Said){ ask.o1Said = true; P.of1Ev('shown', 'ask'); }
  // (7/12 evening, owner: « tu annonces deux fois le prix après l'essai, fusionne ») one sentence: the free days, the price, the real date, the renewal
  var fine = n > 0 ? '<p class="sc-fine">' + esc(t('fine1', { n: n, m: m, d: dayAfter(n) })) + '</p>'
    : '<p class="sc-fine">' + esc(t('paidM', { a: m })) + '</p>';
  box.innerHTML = top(3)
    + (ask.ba && !up ? '<div class="sc-hd"><div class="sc-ht">' : '<div class="sc-hd">') + '<h2 class="sc-h" id="scExpT">' + esc(t('expT')) + '</h2><img class="sc-m" src="/emoji/cool.webp" alt="" width="96" height="96">' + (ask.ba && !up ? '</div>' : '') + '</div>'
    + '<section class="sc-card sc-free"><div class="sc-ch"><span class="sc-ic">' + I.cube + '</span><b>' + esc(t('free')) + '</b><strong>' + esc(P.money(0, a.cur)) + '</strong></div>'
    +   checks(['unl', 'wm']) + '<button type="button" class="sc-btn sc-gofree">' + esc(t('goFree')) + '</button></section>'
    + (o1
      ? '<section class="sc-card sc-pro sc-o1"><div class="sc-ch"><span class="sc-ic">' + I.crown + '</span><b>' + esc(t('pro')) + '</b><em class="sc-tag">' + esc(t('most')) + '</em><strong>' + esc(o1.today) + '</strong></div>'
        + checks(['nowm', 'unl', 'filt', 'clipm']) + '<button type="button" class="sc-btn sc-y sc-gopro sc-goo1"><span>' + esc(t('o1Go', { p: o1.today })) + '</span>' + I.go + '</button>'
        + '<p class="sc-fine">' + esc(P.of1Fine()) + '</p></section>'
      : '<section class="sc-card sc-pro"><div class="sc-ch"><span class="sc-ic">' + I.crown + '</span><b>' + esc(t('pro')) + '</b><em class="sc-tag">' + esc(t('most')) + '</em><strong>' + esc(t('perM', { m: m })) + '</strong></div>'
        + checks(['nowm', 'unl', 'filt', 'clipm']) + '<button type="button" class="sc-btn sc-y sc-gopro"><span>' + esc(n === 7 ? t('week') : n > 0 ? t('tryN', { n: n }) : t('getPro')) + '</span>' + I.go + '</button>' + fine + '</section>')
    + '<button type="button" class="sc-lnk sc-all">' + esc(t('all')) + '</button>';
  if (ask.ba){ var hd = $('.sc-hd', box); if (up) box.insertBefore(ask.ba, hd); else hd.insertBefore(ask.ba, hd.firstChild); }   // (the same element at each writing: its pictures stay)
  $('.sc-bk', box).onclick = function(){ askDone(null); };
  $('.sc-gofree', box).onclick = function(){ H.ev('export_ask_free'); askDone('free'); };
  $('.sc-gopro', box).onclick = o1 ? function(){ H.ev('export_ask_pro'); P.of1Ev('go', 'ask'); P.of1Go(); } : function(){ H.ev('export_ask_pro'); P.buyOf('pro', 'month', this); };
  $('.sc-all', box).onclick = function(){ H.plans(); };
}
// (27/12) the person's own video at the top: its place is kept at once, the two pictures come in when they are drawn; no picture
// possible: the screen of before
function askVideo(){
  var a = ask, p = H.shots ? H.shots() : null; if (!p) return;
  var ar = H.shape(), ba = a.ba = el('div', 'sc-ba', '<div class="sc-ba-in"><span class="sc-ba-w"></span><span class="sc-ba-l"></span><i class="sc-ba-x"></i><i class="sc-ba-y"></i></div>');
  ba.setAttribute('role', 'img'); ba.setAttribute('aria-label', t('baL')); $('.sc-ba-x', ba).textContent = t('baA'); $('.sc-ba-y', ba).textContent = t('baB');
  a.s.style.setProperty('--ar', ar.toFixed(4)); a.s.classList.add(ar < 0.7 ? 'sc-vt' : 'sc-vw');
  p.then(function(r){
    if (ask !== a) return;
    if (!r){ a.ba = null; a.s.classList.remove('sc-vt', 'sc-vw'); askFill(); return; }
    var i = $('.sc-ba-in', ba); i.insertBefore(r.no, i.firstChild); $('.sc-ba-w', ba).appendChild(r.wm); ba.classList.toggle('sc-ba-r', !!r.right); ba.classList.add('on'); H.ev('export_ask_video');
  });
}
function askDone(v){ if (!ask) return; var a = ask; ask = null; a.close(); a.done(v); }
H.asking = function(){ return !!ask; };   // (19/12) the question is on screen (the Pro thank-you waits for its export)
H.exportAsk = function(){
  if (ask) return Promise.resolve(null);
  return new Promise(function(res){
    var s = screen('sc-exp', 'scExpT'); ask = { s: s, done: res, close: null };
    askVideo(); askFill(); ask.close = show(s); H.ev('export_ask');
  });
};
// the plan paid while the screen is open (Paddle, the thank-you comes over it): the screen goes, the next export has no watermark;
// the server's settings arriving late (prices, the trial): the figures are written again
if (M.acct && M.acct.onChange) M.acct.onChange(function(){ if (!ask) return; if (M.paid()){ askDone('paid'); return; }   // (19/12) the export goes on, without the watermark (src/app.js exportOne)
  var f = D.activeElement && ask.s.contains(D.activeElement) ? D.activeElement.className : ''; askFill();
  if (f){ var n = $('.' + f.split(' ').join('.'), ask.s); if (n) try { n.focus({ preventScroll: true }); } catch(e){} } });
D.addEventListener('stalak:plans', function(){ if (ask) askFill(); });

/* ---- screen 13: « How your free week works », before the sign-in and Paddle ----------------------------------------------- */
var rc = null;
H.recap = function(o){
  var plan = o && o.plan === 'creator' ? 'creator' : 'pro', int = o && o.int === 'month' ? 'month' : 'year';
  var n = P.trialFor(plan, int); if (!(n > 0) || rc) return Promise.resolve(true);
  return new Promise(function(res){
    var a = P.amountsOf(plan), amt = P.money(int === 'year' ? a.y : a.m, a.cur), d = dayAfter(n), s = screen('sc-rc', 'scRcT'), box = $('.sc-in', s);
    function row(ic, txt, y){ return '<li><span class="sc-ic' + (y ? ' y' : '') + '">' + ic + '</span><span>' + esc(txt) + '</span></li>'; }
    box.innerHTML = top(3)
      + '<div class="sc-hd"><h2 class="sc-h" id="scRcT">' + esc(n === 7 ? t('rcT') : t('rcTn', { n: n })) + '</h2><img class="sc-m" src="/emoji/hello.webp" alt="" width="96" height="96"></div>'
      + '<section class="sc-card"><ul class="sc-rows">' + row(I.cal, t('rc1', { z: zero(a.cur) })) + row(I.mail, t('rc2', { d: d })) + row(I.crown, t(int === 'year' ? 'rc3Y' : 'rc3M', { d: d, a: amt }), 1)
      +   row(I.card, t('rc4')) + row(I.x, t('rc5')) + '</ul></section>'
      + '<button type="button" class="sc-btn sc-y sc-rcgo">' + esc(t('rcGo')) + '</button>'
      + '<p class="sc-fine">' + esc(t(int === 'year' ? 'legalY' : 'legalM', { a: amt, d: d })) + '</p>'
      + '<button type="button" class="sc-lnk sc-rcback">' + esc(t('rcBack')) + '</button>';
    var close = show(s); rc = s; H.ev('recap_open');
    function end(ok){ if (rc !== s) return; rc = null; H.ev(ok ? 'recap_continue' : 'recap_back'); close(); res(ok); }
    $('.sc-rcgo', box).onclick = function(){ end(true); };
    $('.sc-rcback', box).onclick = $('.sc-bk', box).onclick = function(){ end(false); };
  });
};

/* ---- screen 6: « Syncing your takes to the beat » (lot 2) ------------------------------------------------------------------
   « Make my snippet » can be touched as soon as 2 takes are there. Takes all synced: the edit opens at once. Otherwise this
   screen: each take with its real stage (the app's: file opened, index read, sound decoded, set on the song), nothing to
   touch; once they are all ready the edit is made under the screen, then the screen fades and the preview plays by itself.
   The back arrow: back to the takes, nothing opens by itself any more. sync_done: the takes were synced after a wait here;
   preview_auto: the preview opened by itself. ---- */
var sy = null;
function syRows(){
  if (!sy) return; var tk = H.takes(), ul = $('.sc-tks', sy.s), key = tk.length;
  if (ul.dataset.k !== String(key)){ ul.dataset.k = String(key);
    ul.innerHTML = tk.map(function(){ return '<li><span class="sc-st"></span><div><b></b><span class="sc-pb"><i></i></span></div></li>'; }).join(''); }
  $$('li', ul).forEach(function(li, i){ var x = tk[i]; if (!x) return; var ok = !x.pend, pct = Math.round(x.p * 100);
    var w = t('syTk', { n: x.n }) + ' · ' + (ok ? t('syOk') : pct + (M.lang() === 'fr' ? '\u00a0%' : '%')), b = $('b', li); if (b.textContent !== w) b.textContent = w;
    if (li.dataset.ok !== String(ok)){ li.dataset.ok = String(ok); li.classList.toggle('ok', ok); $('.sc-st', li).innerHTML = ok ? I.ok : I.spin; }
    $('.sc-pb i', li).style.transform = 'scaleX(' + (ok ? 1 : x.p).toFixed(3) + ')'; });
}
function syEnd(open){
  if (!sy) return; var a = sy; sy = null; clearInterval(a.iv);
  if (!open){ a.close(); return; }
  H.ev('preview_auto'); H.quiet(); a.s.classList.add('out');
  setTimeout(function(){ a.close(); H.play(); }, M.calm() ? 0 : 230);
}
function syTick(){
  if (!sy) return; var tk = H.takes();
  if (tk.length < 2 || H.busy()){ syEnd(false); return; }
  syRows();
  if (tk.some(function(x){ return x.pend; })) return;
  if (doubt()){ syEnd(false); return; }   // (23/12, audit n° 1) a video that does not fit: back to the takes, the mascot says it there
  if (!sy.synced){ sy.synced = Date.now(); H.ev('sync_done'); }
  // every take is ready: the edit, under this screen; it stays a moment with every row ticked (never a flash), then goes
  if (H.step() !== 4 && !H.edit()){ syEnd(false); return; }
  var now = Date.now();
  if (H.cuts() > 0 && now - sy.at > 1400 && now - sy.synced > 700) syEnd(true);
  else if (now - sy.synced > 20000) syEnd(true);
}
// (23/12, audit n° 1) true when the edit must wait: a take is doubtful (not the song, no sound, no picture) and the mascot has not
// said it yet (H.oddAt: since when its bubble shows it, src/mobile3.js), or no take has a picture at all. Asked once: touching
// « Make my snippet » again with the bubble in sight keeps the take.
function doubt(){
  if (!H.noPic || !H.odd || !(H.noPic() || H.odd() && !(H.oddAt && Date.now() - H.oddAt > 900))) return false;
  try { D.dispatchEvent(new CustomEvent('stalak:odd')); } catch(e){}
  return true;
}
H.sync = function(){
  if (sy || H.busy()) return; var tk = H.takes(); if (tk.length < 2) return;
  if (H.prime) H.prime();   // the sound allowed by this touch: the preview plays by itself with it
  // (23/12, audit n° 2) the takes already synced: the edit opens at once and plays by itself too
  if (!tk.some(function(x){ return x.pend; })){ if (doubt()) return; if (H.edit()){ H.ev('preview_auto'); H.play(); } return; }
  var s = screen('sc-sy', 'scSyT'), box = $('.sc-in', s);
  box.innerHTML = top(2)
    + '<h2 class="sc-h" id="scSyT">' + esc(t('syT')) + '</h2>'
    + '<div class="sc-say"><img src="/emoji/coffee.webp" alt="" width="104" height="104"><p>' + esc(t('syB')) + '</p></div>'
    + '<section class="sc-card"><ul class="sc-tks" role="status" aria-live="polite"></ul></section>';
  sy = { s: s, at: Date.now(), synced: 0, close: null, iv: 0 };
  $('.sc-bk', box).onclick = function(){ syEnd(false); };
  syRows(); sy.close = show(s); sy.iv = setInterval(syTick, 200);
};
/* ---- screen 10: « Your iPhone ran out of memory » (lot 3) -----------------------------------------------------------------
   Shown when the memory stopped an export on a phone: in the page (the app calls light() once its own second go failed too) or
   at the next visit when the browser had closed the tab (crashed(): the app found the export left unfinished and the project
   kept in the phone). « Export in 720p »: the takes come back if they were gone, then the same edit is made at 720p;
   « Try again in full quality »: the same, at full size with the safer settings. The back arrow: nothing is exported, the
   edit (or the offer to pick it up again on the home screen) stays. export_light_offer: the screen was shown. ---- */
var li = null;
H.light = function(o){
  if (li || H.busy()) return;
  // (9/12, Chef: iOS crashes on long videos) why 'long': offered BEFORE a long export on an iPhone / iPad, not after a failure
  // (11/12, owner: the quality at its best, never lowered without saying it) why 'mem': full quality does not fit this device's
  // memory: cut the passage to o.s seconds at full quality (the first button), or « Export lighter » at o.b Mbit/s, both said
  var s = screen('sc-li', 'scLiT'), box = $('.sc-in', s), lg = !!(o && o.why === 'long'), mm = !!(o && o.why === 'mem'), fr = M.lang() === 'fr',
    nb = function(x){ return fr ? String(x).replace('.', ',') : String(x); },
    dv = { d: t('d_' + H.dev()), s: mm ? o.s : '', b: mm ? nb(o.b) : '', q: mm ? nb(o.q) : '' };
  function row(k){ return '<li><span class="sc-ic">' + I.ok + '</span><span>' + esc(t(k, dv)) + '</span></li>'; }
  box.innerHTML = top(3)
    + '<div class="sc-hd"><h2 class="sc-h" id="scLiT">' + esc(t(mm ? 'liMT' : lg ? 'liLT' : 'liT', dv)) + '</h2><img class="sc-m" src="/img/mascot-pouce.webp" alt="" width="98" height="98"></div>'
    + '<section class="sc-card"><ul class="sc-rows">' + (mm ? row('liM1') + (o.s ? row('liM2') : '') + row('liM3') : lg ? row('li2') + row('liL2') + row('liL3') : row('li1') + row('li2') + row('li3')) + '</ul></section>'
    + (mm && !o.s ? '' : '<button type="button" class="sc-btn sc-y sc-ligo">' + esc(t(mm ? 'liMShort' : 'liGo', dv)) + '</button>')
    + '<button type="button" class="sc-btn ' + (mm && !o.s ? 'sc-y ' : '') + 'sc-lifull">' + esc(t(mm ? 'liMLight' : lg ? 'liLFull' : 'liFull', dv)) + '</button>';
  var close = show(s); li = s; H.ev(mm ? 'export_mem_offer' : lg ? 'export_long_offer' : 'export_light_offer'); if (o && o.why === 'crash') H.crashSeen();
  function end(){ if (li !== s) return; li = null; close(); }
  function pick(lite){ var a = $('.sc-ligo', box), b = $('.sc-lifull', box); if ((a || b).disabled) return; if (a) a.disabled = true; b.disabled = true; (lite && a ? a : b).textContent = t('liWait');
    // the memory screen: the first button cuts the passage (full quality), the second makes it lighter
    H.lightGo(mm ? (lite ? { short: o.s } : 'mem') : lite).then(end, end); }
  if ($('.sc-ligo', box)) $('.sc-ligo', box).onclick = function(){ pick(true); };
  $('.sc-lifull', box).onclick = function(){ pick(false); };
  $('.sc-bk', box).onclick = end;
};
// the tab was closed during the last export: asked a few times, the project kept in the phone is read a moment after the page
(function(){ var n = 0, iv = setInterval(function(){ var c = 'no'; try { c = H.crashed(); } catch(e){}
  if (c === 'yes' && !$('.sc')){ clearInterval(iv); H.light({ why: 'crash' }); } else if (c === 'no' || ++n > 40) clearInterval(iv); }, 300); })();
// (lot 4, screen 1) the home screen of the sprint: the lobby for everyone on a phone (src/app.js lobAll)
H.home = true; try { H.homeUi(); } catch(e){}
try { H.nav(); } catch(e){}
})();
