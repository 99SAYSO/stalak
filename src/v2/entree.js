/* the entrance: the words and the button first; then the floe comes up with its film (app.js), and the mascot behind it. A tap before the programs is kept */
(function () {
  var V = window.V2, host = document.getElementById('v2'), R = host.shadowRoot;
  if (!R) { var t = host.querySelector('template'); R = host.attachShadow({ mode: 'open' }); R.appendChild(t.content); t.remove(); }   // a browser from before 2023
  /* a picture that came damaged or not at all (a weak network, a new version being put online): asked for again, up to three times, the last ones past what the browser had kept */
  R.addEventListener('error', function (e) { var i = e.target, n; if (i.tagName !== 'IMG' || !i.getAttribute('src') || (n = i.again = (i.again || 0) + 1) > 3) return; var s = i.getAttribute('src').split('?again')[0]; setTimeout(function () { i.src = n > 1 ? s + '?again' + n : s; }, 500 * n); }, true);
  V.root = R; V.host = host;
  /* Chrome on Android offers to put Stalak with the apps: kept for the button of « Mets Stalak sur ton téléphone » (app.js) */
  addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); V.bip = e; }); addEventListener('appinstalled', function () { V.bip = null; V.inst = 1; if (V.onapp) V.onapp(); });
  /* « go »: sent here by the browser of an app that cannot save a video (app.js, « outside »). It is the same visit, and the button has already been touched. The address loses it at once */
  var q = new URLSearchParams(location.search), on = q.get('go'); if (/^[0-9a-f]{24}$/.test(on || '')) { V.on = on; q.delete('go'); try { history.replaceState(history.state, '', location.pathname + (q.toString() ? '?' + q : '') + location.hash); } catch (e) {} }
  V.vid = V.on || Array.from(crypto.getRandomValues(new Uint8Array(12)), function (b) { return b.toString(16).padStart(2, '0'); }).join(''); var app = R.getElementById('app'), go = R.getElementById('go');
  /* this tab held an edit when the page went. V.back 1: it comes back by itself, the home does not show in between (its end screen was there, or the browser dropped the page, or came back to it).
     2: the home asks (app.js) */
  var k = '', nv = performance.getEntriesByType ? performance.getEntriesByType('navigation')[0] : null; try { k = sessionStorage.getItem('stalak:v2') || ''; } catch (e) {}
  if (k) V.back = /\|[01]\|e$/.test(k) || /\|[01]$/.test(k) && (document.wasDiscarded || nv && nv.type === 'back_forward') ? 1 : 2; if (V.back === 1) { app.classList.add('paged', 'bk'); R.getElementById('pMake').classList.add('on'); }
  var img = function (src) { var i = new Image(); i.src = src; return i; }, up = function (k) { requestAnimationFrame(function () { requestAnimationFrame(function () { app.classList.remove(k); }); }); }, late = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  var first = [img('a/bouton.webp'), host.lang === 'en' ? img('a/go-en.webp') : img('a/go-fr.webp')].map(function (i) { return i.decode().catch(function () {}); }).concat(document.fonts ? document.fonts.load('700 33px "DM Sans"').catch(function () {}) : []);
  Promise.race([late(1500), Promise.all(first)]).then(function () { up('pre'); }); late(6000).then(function () { up('cold'); });
  V.bande = img('a/bande.webp'); V.early = function () { V.tapped = 1; }; go.addEventListener('click', V.early); R.getElementById('acB').addEventListener('click', function () { V.tapAcc = 1; }, { once: true });
})();
