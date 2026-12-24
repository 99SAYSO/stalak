// Le jeu de la mascotte : poses, enchaînements, expressions. Tout est calculé à partir du temps.
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, e) => a + (b - a) * e, inv = (t, a, b) => clamp((t - a) / (b - a));
export const doux = x => x * x * (3 - 2 * x), sortie = x => 1 - (1 - x) ** 4, entree = x => x ** 3, elan = x => { const c = 1.25; return 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2; }; // elan : dépasse à peine
const N = 7, z = n => Array(n).fill(0);
const BASE = { bend: 0, twist: 0, lean: 0, squash: 0, nod: 0, turn: 0, tilt: 0, right: [.52, .05, .12, 0, .2, 0, 0], left: [.52, .05, .12, 0, .2, 0, 0], legR: z(4), legL: z(4), x: 0, y: 0, z: 0, ry: 0 };
const plein = p => { const o = { ...BASE, ...p }; for (const k of ['right', 'left']) o[k] = [...o[k], ...z(N)].slice(0, N).map((v, i) => p[k] && p[k][i] == null ? BASE[k][i] : v ?? 0); for (const k of ['legR', 'legL']) o[k] = [...o[k], 0, 0, 0, 0].slice(0, 4); return o; };
const mele = (a, b, e) => { const o = {}; for (const k in BASE) o[k] = Array.isArray(BASE[k]) ? a[k].map((v, i) => lerp(v, b[k][i], e)) : lerp(a[k], b[k], e); return o; };

// bras : [écart, avant, coude, torsion, avant-bras vers l'avant, doigt, pouce]
export const P = {
  repos: {},
  crie: { right: [1.5, .55, .35, 0, .5], left: [1.5, .55, .35, 0, .5], bend: .2, nod: -.16, legL: [.1, .22, 0], legR: [.1, .22, 0] },
  souffle: { right: [.35, -.35, .5, 0, .7], left: [.35, -.35, .5, 0, .7], bend: .12, nod: .16, squash: .13 },
  accuse: { right: [.7, 1.25, .0, 0, .05, 1], left: [.95, -.15, -1.3, 0, .35], bend: .16, nod: -.1, lean: .04 },
  mime: { right: [.45, .95, -.35, 0, .55], left: [.45, .95, -.35, 0, .55], nod: .08 },
  cherche: { right: [1.75, .55, 1.35, 0, .5], left: [.95, -.15, -1.3, 0, .35], lean: -.05, turn: .2, tilt: .1 },
  hache: { right: [2.55, .35, .35, 0, .3], left: [.7, .6, -.3, 0, .6], lean: .1, bend: -.08, nod: -.1 },
  coupe: { right: [.25, 1.15, -.1, 0, .1], left: [.7, .3, -.3, 0, .6], lean: -.12, bend: .24, nod: .1, squash: .06 },
  tete: { right: [2.15, .55, 1.15, 0, .75], left: [2.15, .55, 1.15, 0, .75], nod: .05, bend: -.05 },
  marre: { right: [.95, .9, .1, 0, .75], left: [.95, .9, .1, 0, .75], bend: .14, nod: .14, lean: .05, squash: .05 },
  montre: { right: [2.35, .45, .25, 0, .15, 1], left: [.95, -.15, -1.3, 0, .35], lean: .06, tilt: -.08, nod: -.12 },
  montreG: { left: [2.35, .45, .25, 0, .15, 1], right: [.95, -.15, -1.3, 0, .35], lean: -.06, tilt: .08, nod: -.12 },
  unique: { right: [2.0, .8, .75, 0, .2, 1], left: [.95, -.15, -1.3, 0, .35], tilt: .1, bend: .08 },
  large: { right: [1.75, .3, .15, 0, .1], left: [1.75, .3, .15, 0, .1], nod: -.12, bend: -.05 },
  oreille: { right: [1.95, .35, 1.75, 0, .35], left: [.95, -.15, -1.3, 0, .35], lean: .14, tilt: .24, turn: -.2, bend: .06 },
  ecarte: { right: [1.45, .75, .0, 0, .3], left: [1.45, .75, .0, 0, .3], bend: -.06 },
  serre: { right: [.12, 1.15, -.75, 0, .35], left: [.12, 1.15, -.75, 0, .35], bend: .14, squash: .07, nod: .06 },
  levres: { right: [1.35, 1.0, 1.75, 0, 1.15, 1], left: [.95, -.15, -1.3, 0, .35], bend: .1, tilt: -.12, nod: -.02 },
  mainsO: { right: [.75, 1.05, .15, 0, .75], left: [.75, 1.05, .15, 0, .75], nod: -.05 },
  mainsF: { right: [.1, 1.12, -.72, 0, .5], left: [.1, 1.12, -.72, 0, .5], nod: .08, squash: .035 },
  danseA: { right: [2.2, .4, .5, 0, .2], left: [.95, .5, .2, 0, 1.1], lean: .13, tilt: -.1, legL: [.25, .1, 0, .12] },
  danseB: { left: [2.2, .4, .5, 0, .2], right: [.95, .5, .2, 0, 1.1], lean: -.13, tilt: .1, legR: [.25, .1, 0, .12] },
  offre: { right: [1.1, .8, .1, 0, .9], left: [1.1, .8, .1, 0, .9], tilt: .1, bend: .04, nod: -.04 },
  taquin: { right: [.95, -.15, -1.3, 0, .35], left: [.95, -.15, -1.3, 0, .35], lean: .08, tilt: .16, bend: .14, turn: -.15 },
};
// suite : [[début, pose ou réglages, durée, courbe], …] ; chaque étape part d'où en est le corps.
export function suite(t, l) {
  let c = null;
  for (const [t0, p, d = .26, e = sortie] of l) { const [nom, plus] = Array.isArray(p) ? p : [p]; const b = plein({ ...(typeof nom === 'string' ? P[nom] : nom), ...plus }); if (!c) { c = b; continue; } if (t <= t0) break; c = mele(c, b, e(inv(t, t0, t0 + d))); }
  return c;
}
export const etape = (t, l) => { let c = l[0][1]; for (const [t0, v] of l) if (t >= t0) c = v; return c; };
export function applique(m, p) {
  const net = b => b.map((v, i) => i === 5 ? (v > .5 ? 1 : 0) : v);
  m.pose({ ...p, right: net(p.right), left: net(p.left), y: 0 });
}
