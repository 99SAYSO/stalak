/* after the first screen: the programs of the V2. Then, once the home is up or at the first tap, the page and the program of the V1 behind it, unseen: they do the
   export, the account, the payment, the lyrics and TikTok (V2.core() gives window.StalakV2, their door: porte.js). A file that did not come is asked for again */
(function () {
  var C = window.STALAK_V2, V = window.V2, d = document, done = {};
  function once(k, f) { return done[k] || (done[k] = f().catch(function (e) { delete done[k]; throw e; })); }
  function script(src) { return once(src, function () { return new Promise(function (ok, no) { var s = d.createElement('script'); s.src = src; s.async = false; s.onload = ok; s.onerror = function () { s.remove(); no(new Error('not loaded: ' + src)); }; d.body.appendChild(s); }); }); }
  function ahead(src) { var l = d.createElement('link'); l.rel = 'preload'; l.as = 'script'; l.href = src; d.head.appendChild(l); }
  function page() { return once('page', function () { return fetch(C.core).then(function (r) { if (!r.ok) throw new Error('not loaded: ' + r.status); return r.text(); }).then(function (t) { var x = d.createElement('template'); x.innerHTML = t; d.body.appendChild(x.content); }); }); }
  V.core = function () { return once('core', function () { C.app.forEach(ahead); return C.app.reduce(function (p, s) { return p.then(function () { return script(s); }); }, page()).then(function () { if (!window.StalakV2) throw new Error('no door'); V.got = 1; if (V.ready) V.ready(); return window.StalakV2; }); }); };
  // asked for again by itself, later and later (1.5 s to 48 s): a weak network, or the minute after a release, when a new file is not everywhere yet. Otherwise the first button stays dead
  function again(f, s) { return f().catch(function (e) { console.warn(e && e.message); if (s > 48) throw e; return new Promise(function (ok) { setTimeout(ok, s * 1000); }).then(function () { return again(f, s * 2); }); }); }
  V.up = again(function () { return Promise.all(C.prog.map(script)); }, 1.5);
  var soon = function () { again(V.core, 1.5).catch(function () {}); };
  V.up.then(function () { setTimeout(function () { (window.requestIdleCallback || function (f) { f(); })(soon, { timeout: 2000 }); }, 1200); }, function () {});
  V.root.addEventListener('click', soon, { once: true, capture: true });
  /* « À propos de Stalak » */
  var about = d.getElementById('v2about'); V.about = function () { soon(); about.hidden = false; about.scrollTop = 0; about.querySelector('.v2x').focus({ preventScroll: true }); };
  V.about.on = function () { return !about.hidden; }; V.about.off = function () { about.hidden = true; }; about.querySelector('.v2x').addEventListener('click', V.about.off);
  // its link to the home: this very page. It is not loaded again, the app is under it with what is being made
  about.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('a[href]'); if (!a || a.host !== location.host || a.pathname !== location.pathname || a.hash || e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); V.about.off(); if (V.home) V.home(); });
})();
