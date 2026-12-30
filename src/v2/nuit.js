/* ---------- the night around the cassette: « La nuit qui danse », chosen by the owner on 30/12 (« le décor est un peu trop simple là ») ----------
   His drawing (made with ChatGPT), taken apart so that it lives: the moon and the hills are cut from it (lune.webp, monts.webp), the bars and the stars are drawn here at the same places
   and in the same colours. The bars go up and down by themselves, on a slow beat. Drawn on the canvas of the snow, behind the flakes (app.js, snowRun) */
V2.night = (() => {
  const app = V2.root.getElementById('app'), q = s => V2.root.querySelector(s), INK = '#0a0d14';
  const pic = s => { const i = new Image(); i.decoding = 'async'; i.src = s; return i; }; let moon, hills;
  // each bar in the drawing (941 wide): left, right, top, bottom (from the highest one), colour
  const B = [[2,31,128,338,'#81c9fd'],[42,68,170,354,'#aedfff'],[78,101,214,375,'#87cefe'],[111,133,246,392,'#92d2ff'],[144,166,226,377,'#9bd7fd'],[176,201,181,351,'#aedfff'],[212,240,120,324,'#addefe'],[251,282,61,299,'#acdefe'],[294,328,7,316,'#abddfe'],[340,372,67,348,'#79c8fe'],[383,411,136,382,'#9dd7fd'],[422,448,203,410,'#addefe'],[459,484,264,439,'#8cd0fd'],[494,517,316,464,'#b1dffe'],[528,551,353,471,'#9ed7fd'],[562,586,333,456,'#92d2fe'],[597,625,286,435,'#afdfff'],[636,667,235,409,'#aedfff'],[679,712,191,382,'#a5dafe'],[723,758,162,362,'#a4dafe'],[769,801,207,384,'#82cbfd'],[811,837,263,410,'#aedfff'],[848,871,305,435,'#afdfff'],[882,903,331,444,'#8bcffb'],[913,935,304,423,'#92d2fd']], TALL = 478;
  // the stars: x (0 to 1), y (0 to 1, from the top to the title), size; 4 branches or a dot, yellow or white
  const ST = [[.225,.15,22,4],[.633,.39,30,4],[.26,.92,17,4],[.74,.93,18,4],[.257,.09,4.6],[.053,.26,4.6],[.156,.42,5.4],[.444,.26,4.8],[.55,.54,4.4],[.692,.08,4.6],[.962,.5,4.6],[.917,.61,4.6],[.042,.93,4.6],[.95,.95,4.6],[.42,.97,4.6],[.512,.14,8,0,1],[.84,.97,7,0,1]];
  let up = 0, mu = 0, M = null, key = '', since = 0;   // how much the bars and the moon are there: 0 while the cookie card holds their place
  return (g, w, h, t, dt, calm) => {
    if (!moon){ moon = pic('a/lune.webp'); hills = pic('a/monts.webp'); }
    const u = Math.max(Math.min(w / 390, h / 614), w / 470), song = app.classList.contains('k7'), k0 = app.dataset.p + app.dataset.s + w + '.' + h + V2.host.className;
    // where things are: asked at each picture while the screen settles, 4 times a second after
    if (k0 !== key){ key = k0; since = t; } if (!M || t - since < .9 || t - M.t > .25){ const a = q('#tL').getBoundingClientRect(), o = V2.host.getBoundingClientRect(), c = q('#cas'), n = c.offsetHeight; M = { t, y0: a.top - o.top, right: a.right - o.left, tall: a.height, title: q('#tSong').offsetTop, foot: n ? c.offsetTop + n : 0 }; }
    const y0 = M.y0, low = M.title - 9 * u, foot = (M.foot || h - 178 * u) - 27 * u, sky = !V2.host.classList.contains('ckw'), free = song && sky, ease = calm ? 1 : Math.min(1, dt * 5);
    up += ((free ? 1 : 0) - up) * ease; mu += ((sky ? 1 : 0) - mu) * ease; if (up < .01) up = 0;
    // the hills, on each side of the cassette, their feet in the snow
    if (song && hills.naturalWidth){ const k = u * 390 / 941, y = foot - 146 * k; g.globalAlpha = 1; g.drawImage(hills, 0, 0, 266, 150, 0, y, 266 * k, 150 * k); g.drawImage(hills, 668, 0, 273, 150, w - 273 * k, y, 273 * k, 150 * k); }
    // the stars, each at its own pace
    for (let i = 0; i < ST.length; i++){ const [x, y, s, b, gold] = ST[i], X = x * w, Y = Math.max(8, low * y), r = b ? s * u * .22 : s * u * .4, z = calm ? 1 : .5 + .5 * Math.sin(t * (.9 + i % 5 * .23) + i * 1.9); g.fillStyle = gold ? '#ffd23f' : '#fff'; g.globalAlpha = .45 + .55 * z; g.beginPath();
      if (b){ const R = r * 2.1 * (.82 + .18 * z), n = R * .16; g.moveTo(X, Y - R); g.quadraticCurveTo(X + n, Y - n, X + R, Y); g.quadraticCurveTo(X + n, Y + n, X, Y + R); g.quadraticCurveTo(X - n, Y + n, X - R, Y); g.quadraticCurveTo(X - n, Y - n, X, Y - R); } else g.arc(X, Y, r, 0, 7); g.fill(); }
    // the moon, in the corner: as big as the room allows
    const mr = Math.min(.1125 * w, low * .17, 64 * u), mx = w - mr - 20 * u, my = y0 + mr + Math.max(0, (low - y0) * .04); if (moon.naturalWidth && mr > 8){ g.globalAlpha = mu; g.drawImage(moon, mx - mr, my - mr, mr * 2, mr * 2); }
    if (!up || low < 40) return void (g.globalAlpha = 1); g.globalAlpha = up;
    // the bars: between the top of the screen and the title, never over the arrow nor the moon
    const kx = w / 941, H = Math.min(TALL * kx, low - 10), top = low - H, ax = M.right + 7, ay = y0 + M.tall + 8, edge = Math.max(3.2, 6.6 * kx), beat = (t * 1.55) % 1, hit = Math.exp(-beat * 4.2), turn = Math.floor(t * 1.55), got = app.dataset.p === 'got' ? 1.18 : 1;
    g.lineCap = 'round';
    for (let i = 0; i < B.length; i++){ const [x1, x2, a, b, c] = B[i], x = (x1 + x2) / 2 * kx, r = (x2 - x1) / 2 * kx; let ya = top + a / TALL * H, yb = top + b / TALL * H; const mid = (ya + yb) / 2;
      const live = calm ? 1 : (.66 + .2 * Math.sin(t * 2.1 + i * .62) * Math.sin(t * .83 + i * .37 + 1) + .3 * hit * (.45 + .55 * Math.abs(Math.sin(i * 2.4 + turn * 1.7)))) * got, half = (yb - ya) / 2 * Math.min(1, live) * (.25 + .75 * up), drift = calm ? 0 : Math.sin(t * .9 + i * .45) * 4 * u * Math.min(1, H / 160);
      ya = Math.max(mid - half + drift, edge + 4); yb = Math.min(mid + half + drift, low - edge); if (x - r - edge < ax) ya = Math.max(ya, ay + edge); { const dx = Math.max(0, Math.abs(x - mx) - r); if (dx < mr + 6) ya = Math.max(ya, my + Math.sqrt((mr + 6) ** 2 - dx * dx) + edge); }
      if (yb - ya < r * 2) continue; g.beginPath(); g.moveTo(x, ya + r); g.lineTo(x, yb - r); g.lineWidth = 2 * (r + edge); g.strokeStyle = INK; g.stroke(); g.lineWidth = 2 * r; g.strokeStyle = c; g.stroke(); }
    g.globalAlpha = 1;
  };
})();
