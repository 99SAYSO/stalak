/* each language has its own page (/ and /fr/). ?lang= then the choice made before decide; without them nobody is sent anywhere on a guess (decided on 01/11),
   except the app installed on a phone: opened from the English address on a French phone, it stays in French as before */
(function () { try {
  var L = document.documentElement.lang, q = new URLSearchParams(location.search), ok = function (x) { return x === 'fr' || x === 'en' ? x : null; }, want = ok(q.get('lang')), kept = null;
  try { kept = ok(JSON.parse(localStorage.getItem('stalak:lang'))); if (want) localStorage.setItem('stalak:lang', JSON.stringify(want)); } catch (e) {}
  if (!want) want = kept; if (!want && L === 'en' && (q.get('app') === '1' || navigator.standalone === true || matchMedia('(display-mode: standalone)').matches) && /^fr\b/i.test((navigator.languages || [])[0] || navigator.language || '')) want = 'fr';
  /* the projects saved online (the link of an e-mail): they are opened by the V1, on its own page */
  if (/^#(galerie|gallery)$/i.test(location.hash)) { location.replace((want || L) === 'fr' ? '/fr/v1/#galerie' : '/v1/#gallery'); return; }
  if (want && want !== L) { q.delete('lang'); var s = q.toString(); location.replace((want === 'fr' ? '/fr/' : '/') + (s ? '?' + s : '') + location.hash); }
} catch (e) {} })();
