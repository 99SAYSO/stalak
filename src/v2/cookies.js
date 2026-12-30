/* the cookie notice (src/consent.js: the same words and the same two buttons as on every page of the site). On a computer it stands beside the phone (dehors.css).
   On a phone it never comes over the first page, over a button, nor while filming or editing: it is a card in the free part of a calm page, « Ta vidéo se prépare »,
   where there is nothing else to do, out of sight the rest of the time. Until 30/12 it also came over the question of the song, the page where the most people left (the V1 waits until the
   song is there too). « Gérer les cookies » (data-ck) was tapped: at its usual place, at once */
(() => {
  const h = document.documentElement, app = V2.root.getElementById('app'), wide = matchMedia('(min-width:1000px) and (min-height:560px)');
  const box = () => document.querySelector('body>.st-cc'), at = s => V2.root.querySelector(s).getBoundingClientRect(), page = () => V2.root.querySelector('.page.on');
  const calm = () => { if (V2.host.inert || app.classList.contains('bk')) return false; const p = page(); return p && p.id === 'pMake'; };
  const show = on => { h.classList.toggle('v2cc', on); V2.host.classList.toggle('ck', on); }; let t = 0;
  function put(){
    const b = box(); if (!b || !calm() || wide.matches) return show(false); const n = b.offsetHeight + 4, y0 = at('#tL').top, y1 = at('#pMake h2').top - 16;   // the free part: the place of the mascot
    if (y1 - y0 < n) return show(false); b.style.setProperty('--cct', Math.round((y0 + y1 - n) / 2) + 'px'); show(true);
  }
  function look(){ clearTimeout(t); if (!box()){ h.classList.remove('v2ck'); return show(false); } if (!calm()) show(false); else t = setTimeout(put, 520); }   // 520 ms: the page is in place
  window.__stalakCcNow = 1;   // it is this file that waits for the right moment
  new MutationObserver(look).observe(document.body, { childList: true });
  { const o = new MutationObserver(look); o.observe(app, { attributes: true, attributeFilter: ['class', 'data-s'] }); o.observe(V2.host, { attributes: true, attributeFilter: ['inert'] }); }
  addEventListener('resize', look); document.addEventListener('click', e => { if (e.target.closest && e.target.closest('[data-ck]')){ h.classList.add('v2ck'); setTimeout(look, 1500); } }, true);
})();
