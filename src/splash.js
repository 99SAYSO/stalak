/* App & montage: the opening « le glaçon » (validated by the owner on 23/11, docs/audit/maquettes/mobile-2026-11-23/01-ouverture-glacon.mp4).
   (23/12, audit mobile n° 4, owner's « 4 ») much shorter: 1.5 s in all instead of 4 to 5 (loading included), and at the first
   visit only. The same story: the ice cube falls with the mascot frozen in it, it bursts, she jumps out, « Stalak » pops, the blue
   curtain lifts on the home screen and she goes to her place there.
   - stalak.app only (build_site.py writes this file inside the page, first in <body>, after its own test SPLASH_IF: a phone, no
     « reduce motion », the first visit, no #… address, a page that did not take more than 3 s to come);
   - nothing to download: no library (Web Animations), the mascot of the stylesheet. transform and opacity only, so it stays
     smooth while the app loads behind;
   - the home screen can be touched from LIFT on; a touch before that lifts the curtain at once. */
(function () {
  var d = document, W = window, root = d.documentElement, T0 = Date.now(), LIFT = 1060, END = 1460, A = [], done = false, lifted = false;
  var sp = d.createElement('div'); if (!sp.animate) return;
  sp.id = 'splash'; sp.setAttribute('aria-hidden', 'true');
  var snow = '', shards = '', seed = 11, R = function () { return (seed = (seed * 16807) % 2147483647) / 2147483647; }, i;
  for (i = 0; i < 14; i++) { var z = 3 + R() * 7; snow += '<i class="sp-fl" style="left:' + (R() * 100).toFixed(1) + '%;top:' + (R() * 92).toFixed(1) + '%;width:' + z.toFixed(1) + 'px;height:' + z.toFixed(1) + 'px;opacity:' + (0.25 + R() * 0.5).toFixed(2) + '"></i>'; }
  for (i = 0; i < 12; i++) shards += '<div class="sp-sh"><svg viewBox="0 0 120 120"><path d="M12 ' + (24 + R() * 30).toFixed(0) + 'L' + (84 + R() * 26).toFixed(0) + ' 10L' + (64 + R() * 40).toFixed(0) + ' 110Z" fill="' + (i % 3 ? '#d6ecff' : '#fff') + '" stroke="#0a0d14" stroke-width="11" stroke-linejoin="round"/></svg></div>';
  sp.innerHTML = '<div class="sp-curtain"><div class="sp-bg"></div><div class="sp-snow">' + snow + '</div>'
    + '<svg class="sp-edge" viewBox="0 0 1080 120" preserveAspectRatio="none"><path d="M0 0H1080V20H960Q945 80 930 112Q912 76 900 20H640Q622 70 600 96Q578 70 560 20H330Q316 66 300 90Q282 62 270 20H120Q106 76 90 108Q72 70 60 20H0Z" fill="#1657b3"/></svg>'
    + '<svg class="sp-ice" viewBox="0 0 1080 230"><path d="M-20 -20H1100V112H950Q934 172 916 206Q898 168 884 112H700Q684 164 668 190Q650 160 638 112H420Q404 176 386 214Q366 170 352 112H190Q174 160 160 184Q144 156 132 112H-20Z" fill="#fff" stroke="#0a0d14" stroke-width="16" stroke-linejoin="round"/></svg>'
    + '<div class="sp-stage"><div class="sp-word"><span>S</span><span>t</span><span>a</span><span>l</span><span>a</span><span>k</span></div></div></div>'
    + '<div class="sp-stage"><div class="sp-shadow"></div><div class="sp-flash"></div>'
    + '<div class="sp-cube"><div class="sp-cubeIn"><div class="sp-box"><div class="sp-face"></div><div class="sp-frost"></div><div class="sp-shine"></div><div class="sp-shine2"></div></div>'
    + '<svg class="sp-cracks" viewBox="0 0 500 500" fill="none" stroke="#0a0d14" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"><path d="M262 8L224 96L286 168L236 250"/><path d="M236 250L128 282L20 244M236 250L282 352L246 492"/><path d="M286 168L392 196L492 170M282 352L388 384L490 350M128 282L96 380"/></svg></div></div>'
    + shards + '<div class="sp-masc"><div class="sp-mascIn"></div></div></div>';
  var vw = W.innerWidth || 390, vh = W.innerHeight || 664, k = vw / 1080;
  sp.style.setProperty('--sp', String(k)); sp.style.setProperty('--sp-y', Math.round(vh * 0.44 - 890 * k) + 'px');
  root.classList.add('splash-on'); d.body.insertBefore(sp, d.body.firstChild);

  var IN = 'cubic-bezier(.55,.085,.68,.53)', OUT = 'cubic-bezier(.215,.61,.355,1)', BACK = 'cubic-bezier(.34,1.56,.64,1)', INOUT = 'cubic-bezier(.645,.045,.355,1)';
  function $(s) { return sp.querySelector(s); }
  // e, keyframes, start, length (ms), easing: what comes before the start shows the first keyframe
  function an(e, kf, at, len, ease) { if (!e) return null; var a = e.animate(kf, { delay: at, duration: len, easing: ease || 'linear', fill: 'both' }); A.push(a); return a; }
  an($('.sp-ice'), [{ transform: 'translateY(-110%)' }, { transform: 'none' }], 0, 280, BACK);
  // it falls (0.28 s), lands, cracks and shakes
  an($('.sp-cube'), [{ transform: 'translateY(-1500px) rotate(-22deg)', opacity: 1, easing: IN }, { transform: 'none', opacity: 1, offset: .5 },
    { transform: 'rotate(5deg)', opacity: 1, offset: .64 }, { transform: 'rotate(-6deg)', opacity: 1, offset: .76 }, { transform: 'rotate(7deg)', opacity: 1, offset: .88 }, { transform: 'none', opacity: 1, offset: .999 }, { transform: 'none', opacity: 0 }], 0, 560);
  an($('.sp-cubeIn'), [{ transform: 'none' }, { transform: 'scale(1.2,.8)', offset: .25 }, { transform: 'none', offset: .6 }, { transform: 'scale(.96,1.05)', offset: .82 }, { transform: 'scale(1.24)' }], 270, 290, 'ease-out');
  an($('.sp-shadow'), [{ transform: 'scale(.15)', opacity: 0 }, { transform: 'none', opacity: 1 }], 0, 280, IN);
  [].forEach.call(sp.querySelectorAll('.sp-cracks path'), function (p, n) { p.style.strokeDasharray = '900'; an(p, [{ strokeDashoffset: 900 }, { strokeDashoffset: 0 }], 300 + n * 75, 90, OUT); });
  // it bursts, she jumps out
  an($('.sp-flash'), [{ transform: 'scale(.5)', opacity: 0 }, { transform: 'scale(.6)', opacity: 1, offset: .05 }, { transform: 'scale(3.4)', opacity: 0 }], 550, 320, OUT);
  [].forEach.call(sp.querySelectorAll('.sp-sh'), function (e, n) { var a = (n / 12) * 6.283 + R() * .3, r = 420 + R() * 380, x = Math.cos(a), y = Math.sin(a), s = .6 + R(), t = (R() - .5) * 700;
    an(e, [{ transform: 'translate(' + x * 150 + 'px,' + y * 150 + 'px) scale(' + s + ')', opacity: 0 }, { transform: 'translate(' + x * 170 + 'px,' + y * 170 + 'px) scale(' + s + ')', opacity: 1, offset: .02 },
      { transform: 'translate(' + x * r * .8 + 'px,' + (y * r * .8 - 120) + 'px) rotate(' + t * .5 + 'deg) scale(' + s + ')', opacity: 1, offset: .5 }, { transform: 'translate(' + x * r + 'px,' + (y * r + 420) + 'px) rotate(' + t + 'deg) scale(' + s + ')', opacity: 0 }], 555, 440, OUT); });
  an($('.sp-masc'), [{ transform: 'translateY(70px) scale(.72) rotate(-9deg)', opacity: 0 }, { transform: 'translateY(60px) scale(.74) rotate(-9deg)', opacity: 1, offset: .02, easing: OUT },
    { transform: 'translateY(-200px) rotate(5deg)', opacity: 1, offset: .55, easing: IN }, { transform: 'none', opacity: 1 }], 555, 330);
  an($('.sp-mascIn'), [{ transform: 'none' }, { transform: 'scale(1.14,.86)', offset: .3 }, { transform: 'none' }], 870, 190, OUT);
  [].forEach.call(sp.querySelectorAll('.sp-word span'), function (l, n) { an(l, [{ transform: 'translateY(110px) scale(.3) rotate(' + (n % 2 ? 14 : -14) + 'deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], 640 + n * 28, 240, BACK); });
  // the curtain lifts by itself, even if the app is loading at that moment
  var cur = an($('.sp-curtain'), [{ transform: 'none' }, { transform: 'translateY(-112%)' }], LIFT, 360, 'cubic-bezier(.5,0,.75,0)');

  function end() {
    if (done) return; done = true;
    root.classList.remove('splash-on'); if (sp.parentNode) sp.parentNode.removeChild(sp);
    var s = W.__stalakSplashSpot; if (s) s.style.visibility = ''; W.__stalakSplashSpot = null;
    W.__stalakSplashDone = true; W.__stalakSplashMs = Date.now() - T0;
  }
  // she goes to where the home screen has its own mascot (the big button, or the pitch of the older home)
  function lift() {
    if (lifted || done) return; lifted = true; sp.style.pointerEvents = 'none'; W.__stalakSplashLift = Date.now() - T0;
    var m = $('.sp-masc'), spot = [d.querySelector('#mhNew i'), d.querySelector('.hero-m')].filter(function (n) { return n && n.getClientRects().length > 0; })[0];
    an($('.sp-shadow'), [{ opacity: 1 }, { opacity: 0 }], 0, 120);
    if (spot) {
      var a = m.getBoundingClientRect(), b = spot.getBoundingClientRect(), s = b.height / a.height;
      W.__stalakSplashSpot = spot; spot.style.visibility = 'hidden';
      an(m, [{ transform: 'none' }, { transform: 'translate(' + ((b.left + b.width / 2) - (a.left + a.width / 2)) / k + 'px,' + (b.bottom - a.bottom) / k + 'px) scale(' + s + ')' }], 0, END - LIFT, INOUT);
    } else an(m, [{ transform: 'none', opacity: 1 }, { transform: 'scale(.6)', opacity: 0 }], 0, 240, IN);
    setTimeout(end, END - LIFT);
  }
  var tl = setTimeout(lift, LIFT); setTimeout(end, 2600);
  sp.addEventListener('pointerdown', function () { if (lifted) return; clearTimeout(tl); A.forEach(function (a) { try { a.currentTime = Math.max(LIFT, +a.currentTime || 0); } catch (e) {} }); lift(); });
})();
