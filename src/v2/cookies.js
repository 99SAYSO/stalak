/* the cookie notice (src/consent.js: the same words and the same two buttons as on every page of the site). On a computer it stands beside the phone (dehors.css).
   On a phone it never comes over the first page, over a button, nor while filming or editing: it is a card in the free part of a calm page, out of sight the rest of the time. First in the sky
   above the cassette, from the first tap (30/12, the owner: early, the recordings of Clarity need it): the cassette makes itself smaller to leave the room, and grows back once answered. Not
   answered there: again on « Ta vidéo se prépare ». « Gérer les cookies » (data-ck) was tapped: at its usual place, at once */
(() => {
  const h = document.documentElement, app = V2.root.getElementById('app'), K7 = V2.root.getElementById('k7'), wide = matchMedia('(min-width:1000px) and (min-height:560px)');
  const box = () => document.querySelector('body>.st-cc'), at = s => V2.root.querySelector(s).getBoundingClientRect(), page = () => V2.root.querySelector('.page.on');
  const calm = () => { if (V2.host.inert || app.classList.contains('bk')) return ''; const p = page(); return p ? (p.id === 'pMake' ? 'make' : '') : app.dataset.p === 'song' ? 'song' : ''; };
  const show = on => { h.classList.toggle('v2cc', on); V2.host.classList.toggle('ck', on); }; let t = 0;
  // the free part: from the back arrow to the title over the cassette (--kc: how much smaller the cassette is, from its foot; the title comes down with it), or the place of the mascot
  function room(k){
    const n = box().offsetHeight + 4; if (k === 'make'){ const y0 = at('#tL').top, y1 = at('#pMake h2').top - 16; return y1 - y0 < n ? null : (y0 + y1 - n) / 2; }
    const y0 = at('#tL').bottom + 8, c = V2.root.getElementById('cas').offsetHeight, lack = n + 12 - (K7.getBoundingClientRect().top + V2.root.getElementById('tSong').offsetTop - y0), q = c ? 1 - Math.max(0, lack) / c : 0;
    if (q < .45){ K7.style.removeProperty('--kc'); return null; } K7.style.setProperty('--kc', q.toFixed(3)); return y0;
  }
  function put(){ const k = calm(), y = box() && k && !wide.matches ? room(k) : null; if (y == null) return show(false); box().style.setProperty('--cct', Math.round(y) + 'px'); show(true); }
  function look(){ clearTimeout(t); const b = box(), k = b && !wide.matches ? calm() : ''; const y = k === 'song' ? room(k) : K7.style.removeProperty('--kc') && null; V2.host.classList.toggle('ckw', k === 'song' && y != null);   // at once, so that the cassette comes at the right size
    if (!b){ h.classList.remove('v2ck'); return show(false); } if (!k) show(false); else t = setTimeout(put, 520); }   // 520 ms: the page is in place
  window.__stalakCcNow = 1;   // it is this file that waits for the right moment
  new MutationObserver(look).observe(document.body, { childList: true });
  { const o = new MutationObserver(look); o.observe(app, { attributes: true, attributeFilter: ['class', 'data-p', 'data-s'] }); o.observe(V2.host, { attributes: true, attributeFilter: ['inert'] }); }
  addEventListener('resize', look); document.addEventListener('click', e => { if (e.target.closest && e.target.closest('[data-ck]')){ h.classList.add('v2ck'); setTimeout(look, 1500); } }, true);
})();
