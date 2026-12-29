// La forme unique du film : des boîtes arrondies décrites par leur distance, qui fondent les unes dans les autres.
// Une forme est une fonction (x, y) → distance (négative dedans). On mélange deux formes pour passer de l'une à l'autre.
export const boite = (x, y, w, h, r, a = 0) => {
  const c = Math.cos(a), s = Math.sin(a), q = Math.min(r, w / 2, h / 2), W = w / 2 - q, H = h / 2 - q;
  return (px, py) => { const dx = px - x, dy = py - y, X = Math.abs(dx * c + dy * s) - W, Y = Math.abs(dy * c - dx * s) - H; return Math.hypot(Math.max(X, 0), Math.max(Y, 0)) + Math.min(Math.max(X, Y), 0) - q; };
};
// Réunion : k = 0, bords nets ; k > 0, les morceaux se collent comme des gouttes.
export const union = (k, ...f) => (x, y) => {
  let d = 1e9;
  for (const g of f) { const e = g(x, y); if (k <= 0) d = Math.min(d, e); else { const h = Math.max(k - Math.abs(d - e), 0) / k; d = Math.min(d, e) - h * h * k * .25; } }
  return d;
};
export const melange = (a, b, e) => e <= 0 ? a : e >= 1 ? b : (x, y) => a(x, y) * (1 - e) + b(x, y) * e;

// Le contour (carrés de `pas` pixels, bords calculés exactement) → un tracé à remplir, border ou découper.
export function contour(f, [x0, y0, x1, y1], pas = 8) {
  const n = Math.ceil((x1 - x0) / pas) + 1, m = Math.ceil((y1 - y0) / pas) + 1, v = new Float32Array(n * m), lien = new Map(), pts = new Map();
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) v[j * n + i] = (i === 0 || j === 0 || i === n - 1 || j === m - 1) ? 1 : f(x0 + i * pas, y0 + j * pas);
  const bord = (i, j, vert) => { // le point où la distance passe par zéro sur un côté du carré
    const c = (j * n + i) * 2 + vert; if (!pts.has(c)) { const a = v[j * n + i], b = vert ? v[(j + 1) * n + i] : v[j * n + i + 1], t = a / (a - b); pts.set(c, vert ? [x0 + i * pas, y0 + (j + t) * pas] : [x0 + (i + t) * pas, y0 + j * pas]); } return c;
  };
  const trace = (a, b) => lien.set(a, b);
  for (let j = 0; j < m - 1; j++) for (let i = 0; i < n - 1; i++) {
    const k = j * n + i, c = (v[k] < 0) | (v[k + 1] < 0) << 1 | (v[k + n + 1] < 0) << 2 | (v[k + n] < 0) << 3; if (!c || c === 15) continue;
    const H = () => bord(i, j, 0), D = () => bord(i + 1, j, 1), B = () => bord(i, j + 1, 0), G = () => bord(i, j, 1);
    switch (c) { // toujours dans le même sens : l'intérieur à droite
      case 1: trace(G(), H()); break; case 2: trace(H(), D()); break; case 3: trace(G(), D()); break; case 4: trace(D(), B()); break;
      case 5: trace(G(), H()); trace(D(), B()); break; case 6: trace(H(), B()); break; case 7: trace(G(), B()); break; case 8: trace(B(), G()); break;
      case 9: trace(B(), H()); break; case 10: trace(H(), D()); trace(B(), G()); break; case 11: trace(B(), D()); break; case 12: trace(D(), G()); break;
      case 13: trace(D(), H()); break; case 14: trace(H(), G()); break;
    }
  }
  const p = new Path2D();
  while (lien.size) { const [d] = lien.keys(); let c = d, premier = true; while (lien.has(c)) { const [x, y] = pts.get(c); premier ? p.moveTo(x, y) : p.lineTo(x, y); premier = false; const s = lien.get(c); lien.delete(c); c = s; } p.closePath(); }
  return p;
}

const ENCRE = '#0a0d14';
// La forme dessinée : ombre dure, tranche épaisse, face, contenu découpé au bord, trait d'encre.
export function dessine(x, p, { face, tranche, epais = 22, trait = 15, ombre = .34, dedans, reflet }) {
  x.save(); x.lineJoin = 'round'; x.lineCap = 'round'; x.strokeStyle = ENCRE;
  x.save(); x.translate(12, epais + 20); x.globalAlpha = ombre; x.fillStyle = '#04102e'; x.strokeStyle = '#04102e'; x.lineWidth = trait; x.fill(p); x.stroke(p); x.restore();
  x.fillStyle = ENCRE; x.lineWidth = trait * 2; for (let d = epais; d >= 0; d -= 4) { x.save(); x.translate(0, d); x.fill(p); x.stroke(p); x.restore(); }
  x.fillStyle = tranche; for (let d = epais; d >= 0; d -= 3) { x.save(); x.translate(0, d); x.fill(p); x.restore(); }
  x.fillStyle = face; x.fill(p);
  x.save(); x.clip(p); dedans?.(x); reflet?.(x); x.restore();
  x.lineWidth = trait * .8; x.stroke(p); x.restore();
}
