// La main « curseur » du reel de référence, redessinée d'après ses mesures (image 30 de l'original, pixels de 720 x 1280).
// Un corps blanc aux bords gris, un dessous presque noir : dessinée une fois, puis elle suit la main de l'original (assets/main.json).
export const CADRE = { x: 480, y: 430, w: 330, h: 380, pivot: [590, 620] };
export function dessineMain(x, e = 3) { // x : contexte d'une toile de CADRE.w x e sur CADRE.h x e
  x.setTransform(e, 0, 0, e, -CADRE.x * e, -CADRE.y * e);
  const flou = v => { x.filter = v ? `blur(${v * e}px)` : 'none'; };
  const trace = (P, clos = true) => { x.beginPath(); P.forEach((p, i) => p.length === 2 ? (i ? x.lineTo(...p) : x.moveTo(...p)) : x.quadraticCurveTo(...p)); clos && x.closePath(); };
  const doux = P => { // courbe lisse passant par tous les points
    x.beginPath(); const n = P.length, q = i => P[(i + n) % n]; x.moveTo(...P[0]);
    for (let i = 0; i < n; i++) { const [a, b, c, d] = [q(i - 1), q(i), q(i + 1), q(i + 2)], k = 1 / 6; x.bezierCurveTo(b[0] + (c[0] - a[0]) * k, b[1] + (c[1] - a[1]) * k, c[0] - (d[0] - b[0]) * k, c[1] - (d[1] - b[1]) * k, c[0], c[1]); }
    x.closePath();
  };
  const deg = (x0, y0, x1, y1, S) => { const g = x.createLinearGradient(x0, y0, x1, y1); S.forEach(([p, c]) => g.addColorStop(p, c)); return g; };
  // axe du doigt : du bout T à la base B ; u le long, n vers la droite
  const T = [553.6, 499.3], B = [610.6, 620.3], L = Math.hypot(B[0] - T[0], B[1] - T[1]), u = [(B[0] - T[0]) / L, (B[1] - T[1]) / L], n = [u[1], -u[0]], a = Math.atan2(u[1], u[0]);
  const doigt = (r, long = 0) => { x.save(); x.translate(...T); x.rotate(a); x.beginPath(); x.roundRect(-r, -r, L + 2 * r + long, 2 * r, r); x.restore(); };
  const travers = S => deg(T[0] - n[0] * 40, T[1] - n[1] * 40, T[0] + n[0] * 40, T[1] + n[1] * 40, S);

  const calque = (dessin, masque) => { // un dessin fondu par un dégradé (pour un bord de plus en plus flou)
    const c = document.createElement('canvas'); c.width = x.canvas.width; c.height = x.canvas.height; const y = c.getContext('2d'); y.setTransform(e, 0, 0, e, -CADRE.x * e, -CADRE.y * e); dessin(y); y.filter = 'none'; y.globalCompositeOperation = 'destination-in'; y.fillStyle = masque(y); y.fillRect(CADRE.x, CADRE.y, CADRE.w, CADRE.h); return c;
  };

  // 1. le dessous sombre du pouce et de la paume
  flou(1.1); const g = x.createLinearGradient(520, 0, 700, 0); [[0, '#a59c9a'], [.04, '#959796'], [.12, '#8b8d8d'], [.2, '#77787a'], [.3, '#5e5c60'], [.45, '#4b4a4d'], [.62, '#3c3b3f'], [.85, '#2e2f34'], [1, '#2b2b2d']].forEach(([p, c]) => g.addColorStop(p, c)); x.fillStyle = g;
  doux([[528, 653], [523, 659], [521, 666.5], [521.7, 676], [525.5, 687.5], [532.5, 698.5], [542.5, 707.8], [554, 715.3], [567, 722.8], [582, 730.2], [600, 738.2], [619, 747], [634, 754.2], [643, 762], [652, 771.5], [662, 778.7], [674, 782.8], [688, 783.8], [702, 783.3], [716, 780.5], [732, 773], [748, 760], [775, 740], [775, 660], [640, 660], [560, 660]]); x.fill();
  x.save(); flou(1); x.strokeStyle = '#4a403c'; x.lineWidth = 2.4; x.lineCap = 'round'; x.beginPath(); x.moveTo(526, 688.5); x.bezierCurveTo(530, 696.5, 536, 702.5, 543.5, 707.4); x.bezierCurveTo(552, 713, 562, 718.6, 574, 724.6); x.stroke(); x.restore(); // liseré plus noir sous le pouce

  // 2. le doigt : filet sombre (absent au bout, à gauche), puis ses deux flancs gris
  flou(.75); x.fillStyle = travers([[0, '#46433f'], [.5, '#5c5a5e'], [1, '#6e6c70']]); doigt(39.4, 20); x.save(); x.clip(); x.fillRect(480, 430, 330, 380); x.restore();
  flou(.6); x.save(); doigt(37.8, 20); x.clip(); flou(0);
  x.fillStyle = travers([[0, '#9f9a9e'], [.05, '#a7a3a6'], [.12, '#b0adaf'], [.17, '#bfbdbe'], [.5, '#c4c3c5'], [.86, '#bababa'], [.91, '#b2b2b2'], [.945, '#adadad'], [.965, '#8a8a8a'], [1, '#77767a']]); x.fillRect(480, 430, 330, 380);
  x.fillStyle = deg(...T, ...B, [[0, '#ffffff78'], [.25, '#ffffff50'], [.6, '#ffffff20'], [1, '#ffffff00']]); x.fillRect(480, 430, 330, 380); x.restore();
  flou(1.4); x.fillStyle = '#f4f4f4'; x.beginPath(); x.moveTo(513.2, 503); x.bezierCurveTo(512.5, 484, 524, 459.4, 553, 459.6); x.bezierCurveTo(561, 460, 567, 462.6, 571, 465); x.bezierCurveTo(566, 470, 572, 478, 574, 486); x.lineTo(530, 512); x.bezierCurveTo(524, 505, 519, 501, 513.2, 503); x.fill(); flou(.8); x.strokeStyle = '#f4f4f4'; x.lineWidth = 3; x.beginPath(); x.moveTo(514, 494); x.bezierCurveTo(515, 477, 530, 461, 553, 460.6); x.stroke();

  // 3. fine ombre au-dessus des phalanges, puis le corps blanc : pouce, paume, phalanges
  const ph1 = [[612, 560], [616, 550.5], [624, 543.6], [634, 539.4], [645, 538.2], [655, 540.5], [661, 544.6]], ph2 = [[664, 541], [671, 533.6], [681, 526.6], [692, 523.8], [704, 526], [713, 531], [719.5, 537]], ph3 = [[723, 532], [732, 525], [744, 521], [757, 522], [768, 528], [776, 540]];
  const filet = (P, c0, c1, l) => { x.save(); x.translate(0, -1.9); flou(1.2); x.strokeStyle = deg(P[0][0], 0, P.at(-1)[0], 0, [[0, '#b0b0b400'], [.35, c0], [1, c1]]); x.lineWidth = l; x.lineCap = 'round'; x.beginPath(); P.forEach((p, i) => i ? x.lineTo(...p) : x.moveTo(...p)); x.stroke(); x.restore(); };
  filet(ph1, '#b4b5ba', '#a0a0a4', 3.6); filet(ph2, '#b2b3b9', '#929296', 3.9); filet(ph3, '#b2b3b9', '#929296', 4);
  const corps = [[529.4, 655], [532.8, 645.8], [540.4, 639], [551, 635.8], [563, 636], [574, 639.6], [585, 645], [596, 651], [606, 656.6], [612, 640], [612, 600], ...ph1, ...ph2, ...ph3, [779, 600], [779, 690], [752, 724], [737, 742], [722, 752], [708, 758.6], [692, 762.4], [677, 762], [663, 757.6], [652.4, 750.4], [645, 741.4], [637.6, 734.6], [627, 731.4], [612, 725], [595, 717.6], [577, 709.4], [561, 701.4], [548, 694.4], [538, 686.8], [531.6, 677.8], [528.8, 667]];
  const blanc = f => y => { y.filter = `blur(${f * e}px)`; y.fillStyle = '#f3f3f3'; y.beginPath(); corps.forEach((p, i) => i ? y.lineTo(...p) : y.moveTo(...p)); y.closePath(); y.fill(); }, pose = (f, M) => { x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.filter = 'none'; x.drawImage(calque(blanc(f), y => { const h = y.createLinearGradient(530, 660, 690, 760); M.forEach(([p, c]) => h.addColorStop(p, c)); return h; }), 0, 0); x.restore(); };
  pose(4.4, [[0, '#0000'], [.3, '#0000'], [.95, '#000']]); pose(3.1, [[0, '#0000'], [.1, '#0000'], [.45, '#000'], [.75, '#000'], [1, '#0000']]); pose(2.2, [[0, '#000'], [.2, '#000'], [.5, '#0000']]);
  x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.filter = 'none'; x.drawImage(calque(blanc(1.3), y => { const h = y.createLinearGradient(0, 654, 0, 674); h.addColorStop(0, '#000'); h.addColorStop(1, '#0000'); return h; }), 0, 0); x.restore(); // le haut est plus net
  flou(2.6); x.fillStyle = '#f3f3f3'; trace([[541, 672], [548, 683], [562, 691.5], [600, 708], [632, 721], [648, 732], [660, 741], [680, 746], [704, 742], [724, 733], [745, 712], [765, 690], [765, 560], [640, 580], [600, 662], [556, 648]]); x.fill(); // plein, au milieu
  flou(1.5); x.strokeStyle = deg(576, 640, 608, 658, [[0, '#a39ea1'], [.45, '#a8a4a6'], [.8, '#bdbbbc'], [1, '#d8d8d800']]); x.lineWidth = 5; x.lineCap = 'butt'; x.beginPath(); x.moveTo(574, 636.5); x.quadraticCurveTo(590, 644.5, 608, 655.5); x.stroke(); // le creux entre le doigt et le pouce

  // 4. le dessus blanc du doigt, posé sur la paume
  flou(1.6); x.strokeStyle = '#e6e6e7'; x.lineWidth = 3; x.save(); x.beginPath(); x.rect(604, 600, 60, 70); x.clip(); doigt(28); x.stroke(); x.restore();
  flou(2.6); x.fillStyle = '#f4f4f4'; doigt(27.2); x.fill();
  // 5. les deux traits entre les doigts
  const trait = (x0, y0, x1, y1, l, c) => { flou(1.25); x.strokeStyle = c; x.lineWidth = l; x.lineCap = 'butt'; x.beginPath(); x.moveTo(x0, y0); x.lineTo(x1, y1); x.stroke(); };
  trait(677.5, 581, 710.8, 650, 4.6, '#b4b4b5'); trait(645, 629, 662, 666, 4.2, '#b0b0b1'); trait(630, 594, 645, 629, 5, deg(630, 594, 645, 629, [[0, '#e6e6e700'], [.5, '#e2e2e3'], [1, '#d4d4d5']]));
  flou(0); x.setTransform(1, 0, 0, 1, 0, 0);
}
