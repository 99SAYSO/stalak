/* The offer, moving: the comparison of the end screen, and the four little films of the watermark's panel.
   Both show the person's own snippet, as the player gives it picture by picture (s, see lecteur.js): the free version, or the Pro one with its effects. */
const Offer = (() => {
  const SW = .48, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ease = q => q * q * q * (q * (6 * q - 15) + 10), wm = Object.assign(new Image(), { src: '/badges/chaine.png' });
  /* where the bar is at each moment of the part (0: the free video is seen whole, 1: the Pro one). It is on the Pro side for every effect, and comes back
     to the free one in between: left, right, left, right, about once a bar */
  function path(P){ const L = P.L, W = [], S0 = { clin: -.22, replay: -.22, pile: -.1 }; let l = P.fx.map(e => [e.w0 + (S0[e.type] != null ? S0[e.type] : (e.t - e.w0) * (e.type === 'glisse' ? .3 : .15)), e.t + (S0[e.type] != null ? .3 : .45)]); if (!l.length) l = [[L * .2, L * .42], [L * .65, L * .88]];
    for (const w of l){ const z = W[W.length - 1]; if (z && w[0] - z[1] < 2 * SW + .3) z[1] = Math.max(z[1], w[1]); else W.push(w.slice()); }
    return p => { let x = 0; for (const [a, b] of W) for (const o of [-L, 0, L]){ const q = p + o; if (q > a - SW && q < b + SW) x = Math.max(x, q < a ? ease((q - a + SW) / SW) : q > b ? ease((b + SW - q) / SW) : 1); } return x; }; }
  // the watermark, where the export puts it
  function mark(g, w, h, k = 1){ if (!wm.naturalWidth) return; const s = w * .23 * k, z = s * wm.naturalHeight / wm.naturalWidth; g.save(); g.globalAlpha = .96; g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = w * .012; g.drawImage(wm, w * .055, h * .8 - z / 2, s, z); g.restore(); }
  // the two versions in one picture: the free one at the left of the bar, the Pro one at its right
  function duo(g, w, h, s, x){ const X = Math.round(w * (1 - x)); if (X < w) Lecteur.draw(g, w, h, s, true); if (X > 0){ g.save(); g.beginPath(); g.rect(0, 0, X, h); g.clip(); Lecteur.draw(g, w, h, s, false); mark(g, w, h); g.restore(); } }
  // a piece of the picture around the face, to fill a little film
  function bust(g, w, h, im, n = 1, fy = .3){ const iw = im.width || im.naturalWidth, ih = im.height || im.naturalHeight, sw = iw * (n > 1 ? 1 : .86), sh = sw * h / w / n, x = (iw - sw) / 2, y = clamp(n > 1 ? ih * fy - sh * .54 : ih * .06, 0, ih - sh); for (let i = 0; i < n; i++) g.drawImage(im, x, y, sw, sh, 0, h * i / n, w, h / n + .5); }
  /* the four little films. t: seconds since the panel opened, beat: seconds, words: what is sung, fy: where the face is */
  function tiles(els, t, beat, im, words, fy){ if (!im) return; let u = beat; while (u < .6) u *= 2; const b = t / u;
    els.forEach((c, i) => { const g = c.g || (c.g = c.getContext('2d')), w = c.width, h = c.height; g.globalAlpha = 1;
      if (i === 0){ bust(g, w, h, im); const q = (b % 4) / 4, e = clamp((q - .22) / .3, 0, 1), X = w * ease(e); if (q < .52 || q > .94){ g.save(); g.beginPath(); if (q > .94) g.globalAlpha = (q - .94) / .06; g.rect(q > .94 ? 0 : X, 0, w, h); g.clip(); const s = w * .74, z = s * wm.naturalHeight / wm.naturalWidth; g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = 5; if (wm.naturalWidth) g.drawImage(wm, (w - s) / 2, h * .54 - z / 2, s, z); g.restore(); }
        if (e > 0 && e < 1){ g.fillStyle = '#0a0d14'; g.fillRect(X - 5, 0, 10, h); g.fillStyle = '#ffd23f'; g.fillRect(X - 3, 0, 6, h); const G = g.createLinearGradient(X - 46, 0, X, 0); G.addColorStop(0, 'rgba(255,240,170,0)'); G.addColorStop(1, 'rgba(255,240,170,.6)'); g.fillStyle = G; g.fillRect(X - 46, 0, 43, h); } }
      else if (i === 1){ const q = b % 4, n = q < 1 ? 1 : q < 2 ? 2 : 3; bust(g, w, h, im, n, fy); const f = q < .5 ? 1 - q / .5 : 0; if (f > 0){ g.fillStyle = `rgba(255,255,255,${(f * .92).toFixed(3)})`; g.fillRect(0, 0, w, h); } }
      else if (i === 2){ bust(g, w, h, im); const j = Math.floor(b), q = b - j, s = 1 + .22 * Math.pow(1 - Math.min(1, q / .28), 3), x = words[j % words.length]; g.save(); g.translate(w / 2, h * .74); g.scale(s, s); let z = w * .235; g.font = `900 ${z}px "TikTok Sans","DM Sans",sans-serif`; const m = g.measureText(x).width; if (m > w * .9){ z *= w * .9 / m; g.font = `900 ${z}px "TikTok Sans","DM Sans",sans-serif`; } g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = z * .22; g.strokeStyle = '#0a0d14'; g.strokeText(x, 0, 0); g.fillStyle = j % 2 ? '#ffd23f' : '#fff'; g.fillText(x, 0, 0); g.restore(); }
      else { bust(g, w, h, im); const F = ['none', 'grayscale(1) contrast(1.25)', 'saturate(1.7) hue-rotate(-18deg) contrast(1.08)', 'sepia(.5) saturate(1.5) hue-rotate(165deg) brightness(1.05)'], k = Math.floor(b / 2) % 4; if (c.k !== k){ c.k = k; c.style.filter = F[k]; } } }); }
  /* the four effects of the panel, each on the person's own video. els: their canvases, s: the picture on screen, pics: one picture of each take.
     The last pictures are kept, small, to play them again or slower */
  const past = [], K = 44; let n = 0, w0 = 0;
  function fxs(els, t, beat, s, pics, fy, most){ const im = s.a, c0 = els.clin; if (!im || !c0) return; const w = c0.width, h = c0.height; if (w0 !== w){ past.length = 0; n = 0; w0 = w; }
    const r = past[n % K] || (past[n % K] = Object.assign(document.createElement('canvas'), { width: w, height: h })); bust(r.getContext('2d'), w, h, im); const now = n++, old = k => past[Math.max(0, now - Math.min(K - 2, Math.max(0, k))) % K]; let u = beat; while (u < .6) u *= 2; const T = 4 * u, q = t % T, b = q / u, g = k => els[k].g || (els[k].g = els[k].getContext('2d')), white = (x, a) => { if (a > 0){ x.fillStyle = `rgba(255,255,255,${a.toFixed(3)})`; x.fillRect(0, 0, w, h); } };
    // the next shot blinks three times, then it is there
    { const x = g('clin'), nx = pics[(s.k + 1) % pics.length], on = [1.5, 2, 2.5].some(z => b >= z && b < z + .2) || b >= 3; x.drawImage(r, 0, 0); if (on && nx && nx.naturalWidth) bust(x, w, h, nx); }
    // the last moment, a second time
    { const x = g('replay'), d = Math.round(u * 30); x.drawImage(b >= 2 && b < 3 ? old(d) : r, 0, 0); if (b >= 2 && b < 3){ const a = Math.min(1, (b - 2) * 8), z = w * .2; x.save(); x.globalAlpha = a; x.translate(w / 2, h * .5); x.rotate(-Math.PI * 2 * ease(clamp((b - 2) / .55, 0, 1))); x.lineCap = 'round'; for (const [lw, col] of [[w * .1, '#0a0d14'], [w * .055, '#fff']]){ x.lineWidth = lw; x.strokeStyle = x.fillStyle = col; x.beginPath(); x.arc(0, 0, z, -.3, Math.PI * 1.45); x.stroke(); x.beginPath(); const e = z * .5; x.moveTo(z - e * .9, -e * .35); x.lineTo(z + e * .15, -e * 1.25); x.lineTo(z + e * .85, 0); x.stroke(); } x.restore(); } }
    // the same shot, two then three times
    { const x = g('pile'); bust(x, w, h, im, b < 1 ? 1 : b < 2 ? 2 : most, fy); }
    // it slows down, up to a white flash
    { const x = g('slow'), L = 3 * u, late = q < L ? q - Montage.slowT('glisse', L, q) : 0, k = late * 30, i = Math.floor(k), f = k - i; x.globalAlpha = 1; x.drawImage(old(i), 0, 0); if (f > .02){ x.globalAlpha = f; x.drawImage(old(i + 1), 0, 0); x.globalAlpha = 1; } white(x, q < L ? Math.max(0, 1 - (L - q) / .3) : Math.max(0, 1 - (q - L) / .4)); } }
  return { path, duo, tiles, fxs, mark, ease };
})();
