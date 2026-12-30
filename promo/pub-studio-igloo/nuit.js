// Le décor « La nuit qui danse », choisi par le propriétaire le 30/12 pour la page du son de l'app (src/v2/nuit.js), remis ici derrière l'écran de Stalak :
// le ciel, la lune, les barres de son qui dansent sur le beat, et la banquise de l'app en bas (teintée en bleu nuit : la légende d'Instagram, blanche, passe dessus).
// Les images viennent de l'app (w/nuit/ : lune, glacon, rides).
const INK = '#0a0d14', TAU = Math.PI * 2;
// chaque barre de son dessin (941 de large) : gauche, droite, haut, bas, couleur
const B = [[2, 31, 128, 338, '#81c9fd'], [42, 68, 170, 354, '#aedfff'], [78, 101, 214, 375, '#87cefe'], [111, 133, 246, 392, '#92d2ff'], [144, 166, 226, 377, '#9bd7fd'], [176, 201, 181, 351, '#aedfff'], [212, 240, 120, 324, '#addefe'], [251, 282, 61, 299, '#acdefe'], [294, 328, 7, 316, '#abddfe'], [340, 372, 67, 348, '#79c8fe'], [383, 411, 136, 382, '#9dd7fd'], [422, 448, 203, 410, '#addefe'], [459, 484, 264, 439, '#8cd0fd'], [494, 517, 316, 464, '#b1dffe'], [528, 551, 353, 471, '#9ed7fd'], [562, 586, 333, 456, '#92d2fe'], [597, 625, 286, 435, '#afdfff'], [636, 667, 235, 409, '#aedfff'], [679, 712, 191, 382, '#a5dafe'], [723, 758, 162, 362, '#a4dafe'], [769, 801, 207, 384, '#82cbfd'], [811, 837, 263, 410, '#aedfff'], [848, 871, 305, 435, '#afdfff'], [882, 903, 331, 444, '#8bcffb'], [913, 935, 304, 423, '#92d2fd']];
const ETOILES = [[.055, .09, 24, 4], [.94, .47, 22, 4], [.045, .47, 18, 4], [.31, .2, 4], [.69, .17, 4], [.985, .3, 5], [.02, .28, 5], [.13, .22, 4], [.4, .6, 5], [.62, .6, 5], [.025, .6, 6, 0, 1], [.975, .6, 6, 0, 1], [.965, .6, 4]];
const ETAGE = 60 / 135, SOL = 655;

// nuit(x, t, { bat, barres }) : bat = le coup du beat (1 sur le temps), barres = la hauteur des barres (0 à 1 ; basses quand il y a du texte devant).
export const creerNuit = (image, neige) => {
  let glaceNuit = null;                                                // la banquise, une fois pour toutes en bleu nuit
  const teinte = (im, c) => { const k = document.createElement('canvas'); k.width = im.width; k.height = im.height; const y = k.getContext('2d'); y.drawImage(im, 0, 0); y.globalCompositeOperation = 'multiply'; y.fillStyle = c; y.fillRect(0, 0, k.width, k.height); y.globalCompositeOperation = 'destination-in'; y.drawImage(im, 0, 0); return k; };
  return (x, t, { L = 1080, H = 885, bat = 0, barres = 1 } = {}) => {
    const lune = image('w/nuit/lune.webp'), glace = image('w/nuit/glacon.webp'), rides = image('w/nuit/rides.webp');
    let g = x.createLinearGradient(0, 0, 0, 640); g.addColorStop(0, '#071c5a'); g.addColorStop(.55, '#0f3fa6'); g.addColorStop(1, '#2f7fe8'); x.fillStyle = g; x.fillRect(0, 0, L, H);
    for (const [a, b, s, br, or] of ETOILES) { const z = .5 + .5 * Math.sin(t * (1.1 + (a * 7) % 1.3) + a * 40), X = a * L, Y = b * H; x.fillStyle = or ? '#ffd23f' : '#fff'; x.globalAlpha = .4 + .6 * z; x.beginPath(); if (br) { const R = s * (.8 + .2 * z), n = R * .16; x.moveTo(X, Y - R); x.quadraticCurveTo(X + n, Y - n, X + R, Y); x.quadraticCurveTo(X + n, Y + n, X, Y + R); x.quadraticCurveTo(X - n, Y + n, X - R, Y); x.quadraticCurveTo(X - n, Y - n, X, Y - R); } else x.arc(X, Y, s, 0, TAU); x.fill(); } x.globalAlpha = 1;
    g = x.createRadialGradient(540, 320, 40, 540, 320, 640); g.addColorStop(0, `rgba(120,190,255,${.34 + .1 * bat})`); g.addColorStop(1, 'rgba(120,190,255,0)'); x.fillStyle = g; x.fillRect(0, 0, L, H);
    const XL = 1010, Yl = 100 + 5 * Math.sin(t * .8); g = x.createRadialGradient(XL, Yl, 50, XL, Yl, 170); g.addColorStop(0, 'rgba(190,225,255,.5)'); g.addColorStop(1, 'rgba(190,225,255,0)'); x.fillStyle = g; x.fillRect(830, 0, 250, 290); if (lune.pret) x.drawImage(lune, XL - 64, Yl - 64, 128, 128);
    // les barres, posées derrière la banquise : elles sautent sur le temps, chacune à sa façon
    if (barres > 0) { const k = L / 941, n = Math.floor(t / ETAGE + 1e-3); x.lineCap = 'round'; for (let i = 0; i < B.length; i++) { const [x1, x2, a, , c] = B[i], X = (x1 + x2) / 2 * k, r = (x2 - x1) / 2 * k * 1.06, haut = 1 - (a - 7) / 420, vit = .5 + .22 * Math.sin(t * 2.1 + i * .62) * Math.sin(t * .83 + i * .37 + 1) + .42 * bat * (.45 + .55 * Math.abs(Math.sin(i * 2.4 + n * 1.7))), Y = SOL - (90 + 250 * haut * vit) * barres; x.beginPath(); x.moveTo(X, Y + r); x.lineTo(X, SOL + 30); x.lineWidth = 2 * r + 13; x.strokeStyle = INK; x.stroke(); x.lineWidth = 2 * r; x.strokeStyle = c; x.stroke(); } }
    g = x.createLinearGradient(0, 700, 0, H); g.addColorStop(0, '#0d3a9a'); g.addColorStop(1, '#061544'); x.fillStyle = g; x.fillRect(0, 742, L, H - 742); if (rides.pret) for (const [a, b, q] of [[0, 800, .8], [-190, 838, .5]]) { x.globalAlpha = q; x.drawImage(rides, a + 14 * Math.sin(t * .9 + b), b, 1280, 70); } x.globalAlpha = 1;
    if (glace.pret) { glaceNuit ??= teinte(glace, '#8fb6f2'); x.drawImage(glaceNuit, -50 + 9 * Math.sin(t * .5), 596, 1180, 1180 * 283 / 1410); }
    neige(x, t, 38, L, H, .95, .85, 130);                                   // jamais de flocon derrière un titre : il ressemblerait à un point
  };
};
