// Ce qui revient d'un film « questions rap » à l'autre : Lil Puddle, les noms en énorme, les effets de bande dessinée, la question du début,
// la foule, et le passage Stalak (trois vraies prises, un « clac », le montage calé sur le rythme). Tirés du film B, qui garde sa propre copie.
import { W, H, TAU, C, toile, THREE, V, rng, O, suite, applique, clamp, lerp, inv, doux, sortie, entree, elan } from './outils-film.js';
import { lamp, toon, put, telephone } from '../../tools/mascotte3d/decors.js';
import * as N from '../../tools/mascotte3d/personnages.js';

export function creerTroupe(o, base = '') {
  const { sc, font, cam, x, TEMPS, TM, w, cligne, temps, pouls, rebond, cles, secousses, surEcran, calme, relief, scintilles, main, mine, texte } = o;

  /* ---------- Lil Puddle ---------- */
  const LP = N.lilPuddle(font), NEUF = { base: 1, torse: 1, tete: 1, gonfle: 0, fonte: 0, lunettes: false, casquette: true, collier: true };
  // joue(groupe, personnage, place, pose, visage, bouche, clignement, état) : tout se refait à chaque image.
  const joue = (g, p, { x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1 }, po, mine = 'cool', v = 0, clin = 0, etat, plus) => { o.releve.gens.add(p); if (p.root.parent !== g) g.add(p.root); p.etat?.({ ...NEUF, ...etat }); p.root.visible = true; p.root.position.set(x, y, z); p.root.rotation.set(rx, ry, rz); p.root.scale.setScalar(s); applique(p, { ...(Array.isArray(po?.right) ? po : suite(0, [[-9, po || 'repos']])), ...plus }); p.visage(mine, v, clin); return p; };
  // Où tombe un point de Lil Puddle dans le décor, pour une place et un état donnés (sa tête, par défaut).
  const ouLP = (pl, etat, f = p => p.head.localToWorld(V(0, 0, 0))) => { joue(LP.root.parent || sc.lieu('banquise:libre').S, LP, pl, 'repos', 'cool', 0, 0, etat); LP.root.updateMatrixWorld(true); return f(LP).toArray(); };
  const poing = (p, cote, k = -1) => { p.root.updateMatrixWorld(true); return main(p, cote, k); }; // la main d'un personnage, dans le décor

  /* ---------- la bande dessinée : fond de rayons, étoiles, bouffées de neige, mots qui claquent ---------- */
  const devant = q => { q.traverse(m => { if (m.isMesh) m.userData.perso = true; }); return q; }; // passe devant le fond de bande dessinée
  const etoiles = (g, n, r) => { const k = g.children.length, f = scintilles(g, n, r); g.children.slice(k).forEach(devant); return f; };
  const fondC = toile(540, 960), fondX = fondC.getContext('2d'), fondT = new THREE.CanvasTexture(fondC); fondT.colorSpace = THREE.SRGBColorSpace;
  const rayons = (t, c1, c2, X = 540, Y = 860, k = 1) => { const a = fondX; a.setTransform(.5, 0, 0, .5, 0, 0); a.clearRect(0, 0, W, H); if (k <= 0) return null; a.save(); a.beginPath(); a.arc(X, Y, 1500 * k, 0, TAU); a.fillStyle = c1; a.fill(); a.clip(); a.fillStyle = c2; for (let i = 0; i < 12; i++) { const b = i / 12 * TAU + t * .55; a.beginPath(); a.moveTo(X, Y); a.arc(X, Y, 1800, b, b + TAU / 24); a.fill(); }
    a.fillStyle = 'rgba(255,255,255,.3)'; for (let l = 0; l < 17; l++) for (let i = 0; i < 28; i++) { const r = 15 * (1 - l / 17); a.beginPath(); a.arc(i * 40 + (l % 2) * 20, H - 20 - l * 36, r, 0, TAU); a.fill(); } a.restore(); fondT.needsUpdate = true; return fondT; };
  // Un voile sombre en haut de l'image, derrière les mots en énorme (à marquer avec devant()) : un décor chargé ne les mange plus. k : sa force ; bas : où il finit.
  const voileC = toile(16, 480), voileT = new THREE.CanvasTexture(voileC); voileT.colorSpace = THREE.SRGBColorSpace; let voileFait = '';
  const voile = (k = .7, bas = 900) => { const q = k.toFixed(2) + bas; if (q !== voileFait) { voileFait = q; const a = voileC.getContext('2d'), f = a.createLinearGradient(0, 0, 0, 480); f.addColorStop(0, `rgba(6,16,48,${k})`); f.addColorStop(bas / H * .62, `rgba(6,16,48,${k * .92})`); f.addColorStop(bas / H, 'rgba(6,16,48,0)'); a.clearRect(0, 0, 16, 480); a.fillStyle = f; a.fillRect(0, 0, 16, 480); voileT.needsUpdate = true; } return voileT; };
  // Une bouffée de neige : des boules blanches qui s'écartent et fondent. Plus petite, une boule ne serait plus qu'un point noir : on la cache avant.
  const bouffee = (g, n = 14, coul = 0xffffff) => { const l = Array.from({ length: n }, (_, i) => { const m = put(g, new THREE.SphereGeometry(.5, 18, 14), toon(coul, 0xcfe6ff, .16), [0, 0, 0], { piece: 'bouf' + i, ombre: false }); m.userData.fin = .8; m.visible = false; return m; }); return (t, t0, P, k = 1, d = .5) => { const u = (t - t0) / d; l.forEach((m, i) => { m.visible = u > 0 && u < 1; if (!m.visible) return; const h = rng(i * 7 + 3), a = i / n * TAU + h(), R = k * (.7 + 2.5 * sortie(u)) * (.6 + .6 * h()); m.position.set(P[0] + Math.cos(a) * R, P[1] + Math.sin(a) * R * .9, P[2] + (h() - .3) * 1.6 * k); const e = k * (1.2 + h()) * (1 - u) ** .8; m.scale.setScalar(Math.max(.001, e)); if (e < .5) m.visible = false; }); }; };
  // Un mot qui se colle : il arrive un peu plus gros, sans sortir de l'image (k0 : sa taille à l'arrivée).
  const tape = (t, t0, d = .12, k0 = 1.7) => { const u = inv(t, t0 - d, t0); return u < 1 ? lerp(k0, 1, u * u) : 1 + .12 * Math.exp(-(t - t0) * 12) * Math.cos((t - t0) * 34); };
  // Un nom en énorme sur une ligne : chaque mot claque quand la voix le dit, et repart à la fin.
  const nom = (g, mots, teinte = 'jaune', larg = 930, plus = {}) => { const l = mots.map((s, i) => { const m = devant(calme(relief(s, { teinte: Array.isArray(teinte) ? teinte[i] : teinte, neige: true, graine: i + 5, fin: 1.7, ...plus }))); g.add(m); return m; }), e = .34, tot = l.reduce((a, m) => a + m.larg, 0) + e * (l.length - 1), k = larg / tot; let X = 540 - larg / 2; const c = l.map(m => { const q = X + m.larg * k / 2; X += (m.larg + e) * k; return q; }); return (t, tm, Y, D, tFin = 1e9) => l.forEach((m, i) => { const f = entree(inv(t, tFin, tFin + .14)); m.visible = t > tm[i] - .1 && f < 1; if (!m.visible) return; const u = t - tm[i]; surEcran(m, c[i], Y - 520 * f, D, k * tape(t, tm[i], .1, 2.1), { rz: (i % 2 ? .03 : -.04) + .015 * Math.sin(t * 5 + i), ry: .06 * Math.sin(t * 2.4 + i), rx: -.06 }); }); };
  const flash = (t, t0, a = .8, d = .1) => { const b = t - t0; if (b > -.02 && b < d) { x.fillStyle = `rgba(255,255,255,${a * (1 - clamp(b / d))})`; x.fillRect(0, 0, W, H); } };
  // La tempête qui remplit l'image, dessinée par-dessus : force de 0 à 1.
  const tempete = (t, f) => { if (f <= 0) return; for (let i = 0; i < 190; i++) { const h = rng(i * 7 + 11), a = h(), r = 7 + 30 * h() ** 3 * (.6 + f), v = 900 + 1500 * h() + 900 * f; if (a > f * 1.15) { h(); h(); continue; } const X = ((h() * 1500 - t * v) % 1500 + 1500) % 1500 - 200, Y = ((h() * 2200 + t * v * .32) % 2200 + 2200) % 2200 - 140; x.fillStyle = '#ffffff'; x.beginPath(); x.ellipse(X, Y, r * (1.2 + 1.4 * f), r * .8, -.3, 0, TAU); x.fill(); } };

  /* ---------- la question du début, en énorme ---------- */
  // lignes : [mot, jaune ?, bord gauche, bord droit (en pixels), milieu en y, début dans la voix]. mini : resserrée pour la miniature (elle reste entière dans la grille du profil).
  const question = (g, lignes) => { const l = lignes.map(([s, j], i) => { const m = calme(relief(s, { teinte: j ? (j === true || j === 1 ? 'jaune' : j) : 'blanc', neige: true, graine: i + 2, fin: i ? 1.5 : 1.05 })); devant(m); g.add(m); return m; });
    return (t, D, { arrive = () => 1, mini = false } = {}) => { const km = mini ? .84 : 1; lignes.forEach(([, , x0, x1, Y, tm], n) => { const X = 540 + ((x0 + x1) / 2 - 540) * km, Y1 = mini ? 318 + (Y - 206) * km : Y, h = (x1 - x0) * km / l[n].larg, u = t - tm, b = u > 0 ? [.08, .12, .12, .2][Math.min(n, 3)] * Math.exp(-u * 7) * Math.cos(u * 15) : 0, a = arrive(n); l[n].visible = a > .6; surEcran(l[n], X, Y1, D, h * (1 + b) * a, { rz: .012 * Math.sin(t * 2.2 + n * 2), ry: .05 * Math.sin(t * 1.7 + n), rx: -.06 }); }); }; };

  /* ---------- la foule ---------- */
  const rangs = (n, large, z0, dz, dx) => Array.from({ length: n }, (_, i) => { const r = Math.floor(i / large), c = i % large, h = rng(i * 13 + 5); return { x: (c - (large - 1) / 2) * dx + (r % 2 ? dx * .5 : 0) + (h() - .5) * .7, z: z0 - r * dz + (h() - .5) * .6, k: h(), q: h() }; });

  /* ---------- le passage Stalak : trois vraies prises, un « clac », le vrai montage calé sur le rythme ---------- */
  const vues = {}, attente = []; const clip = i => { const n = String(Math.max(0, Math.min(449, Math.round(i)))).padStart(4, '0'), im = vues[n] ??= (() => { const o = new Image(); o.src = `${base}exemple/f${n}.jpg`; attente.push(o.decode()); return o; })(); return im.complete && im.naturalWidth ? im : null; };
  // La vidéo d'exemple du propriétaire (29/12/2026, à la place de Flexx) : /mnt/project-files/bandlab/exemple-stalak/stalak-v3-916.mp4, 450 images à 30 par seconde.
  // Trois passages sans coupe font les trois prises : le parking, la voiture, le parking de près.
  const PRISES = [[132, 47], [198, 63], [393, 22]], prise = (k, t) => { const [a, n] = PRISES[k], i = Math.floor(Math.max(0, t) * 30) % (2 * n - 2); return clip(a + (i < n ? i : 2 * n - 2 - i)); };
  const ecran = (w0 = 404, h0 = 720) => { const c = toile(w0, h0), tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4; const k = c.getContext('2d'); tx.peint = (im, plus) => { if (im) { const s = Math.max(w0 / im.width, h0 / im.height), a = w0 / s, b = h0 / s; k.drawImage(im, (im.width - a) / 2, (im.height - b) * .35, a, b, 0, 0, w0, h0); } plus?.(k); tx.needsUpdate = true; }; return tx; };
  const logo = new Image(); logo.src = base + 'marque/logo-mascotte-plat-S.png'; attente.push(logo.decode());
  const coeur = (r, i = 0) => { const s = new THREE.Shape(); s.moveTo(0, -.95 * r); s.bezierCurveTo(-1.5 * r, .1 * r, -.95 * r, 1.05 * r, 0, .42 * r); s.bezierCurveTo(.95 * r, 1.05 * r, 1.5 * r, .1 * r, 0, -.95 * r); const e = new THREE.ExtrudeGeometry(s, { depth: .3 * r, bevelEnabled: true, bevelSize: .1 * r, bevelThickness: .1 * r, bevelSegments: 3, curveSegments: 20 }), q = new THREE.Group(); O.net(put(q, e, toon(0xff3b5c, 0xff3b5c, .5), [0, 0, -.15 * r], { piece: 'coeur' + i }), 1); return calme(q); };
  const numero = (i, t) => k => { k.fillStyle = 'rgba(10,13,20,.8)'; k.beginPath(); k.roundRect(72, 598, 260, 82, 41); k.fill(); k.fillStyle = '#ff3b4a'; k.beginPath(); k.arc(116, 639, 18 * (Math.sin(t * 9) > -.3 ? 1 : .6), 0, 7); k.fill(); k.fillStyle = '#fff'; k.font = '400 52px "Lilita One"'; k.textBaseline = 'middle'; k.fillText(`TAKE ${i + 1}`, 150, 642); };
  // stalak.app et son logo, en haut de l'image. a : l'arrivée, b : le départ.
  const signature = (t, a, b, Y = 262) => { const u = elan(inv(t, a - .08, a + .14)) * (1 - inv(t, b - .1, b)); if (u <= 0) return; if (o.CADRE) { x.save(); x.translate(540, 290); x.scale(.8, .8); x.translate(-540, -262); } x.save(); x.translate(540, Y); x.scale(u, u); x.font = '400 118px "Lilita One"'; const L = x.measureText('stalak.app').width; if (logo.naturalWidth) x.drawImage(logo, -(L + 170) / 2, -78, 156, 156 * logo.naturalHeight / logo.naturalWidth); x.restore(); texte('stalak.app', 540 + 85 * u, Y + 4, 118, { ech: u }); if (o.CADRE) x.restore(); };
  /** Les trois téléphones, le grand téléphone et le montage. tF : arrivée des 3 prises ; CLAC : le moment du montage (sur un temps) ; tN : à chaque nouvelle version, un nouveau montage ; coeurs : quand ils s'envolent.
   *  Rend (t, { X, Y, ppu }) => pose tout à l'image ; montage(t) rend l'image du montage. */
  const passageStalak = (g, { tF, CLAC, tN = [], coeurs = Infinity, fin = Infinity }) => {
    const tx = [0, 1, 2].map(() => ecran()), tels = tx.map(e => calme(telephone(e, { w: 3.6, h: 6.07 }))), gx = ecran(648, 1152), grand = calme(telephone(gx, { w: 3.6, h: 6.07 })), ecl = Array.from({ length: 8 }, () => { const e = calme(O.eclat(1, 0xfff3b0)); e.children[0].userData.fin = .5; g.add(e); return e; }), co = coeurs < 1e6 ? Array.from({ length: 13 }, (_, i) => { const c = coeur(1, i); g.add(c); return c; }) : []; g.add(...tels, grand);
    const TX = o.CADRE ? [285, 540, 795] : [188, 540, 892], TY = o.CADRE ? [1335, 1325, 1335] : [664, 644, 664], KT = o.CADRE ? 66 : 92;
    // Ses mots du 29/12, 11 h 31 : « il y a trop d'effets sur l'extrait, choisis un moment plus chill ». Seulement des morceaux sans replay ni clignotement : [première image, nombre d'images].
    const CALMES = [[306, 32], [198, 63], [393, 22]];
    // Un plan calme par morceau, et la coupe tombe sur le temps de notre musique. Un morceau trop court repart en arrière au lieu de sauter.
    const montage = t => { const v = tN.filter(a => t >= a).length, t0 = v ? tN[v - 1] : CLAC, [a, n] = CALMES[v % 3], i = Math.floor(Math.max(0, t - t0) * 30 + .001) % (2 * n - 2); return clip(a + (i < n ? i : 2 * n - 2 - i)); };
    return Object.assign((t, { X = 620, Y = 850, ppu = 172, D = 11 } = {}) => { const c = entree(inv(t, CLAC - .2, CLAC)), apres = t >= CLAC;
      tels.forEach((o, i) => { const u = elan(inv(t, tF[i] - .1, tF[i] + .14)); o.visible = t > tF[i] - .1 && !apres; if (!o.visible) return; tx[i].peint(prise(i, t - tF[i]), numero(i, t)); surEcran(o, lerp(TX[i], X, c), lerp(TY[i], Y - 20, c), 12 - i * .3, lerp(KT, o.CADRE ? 126 : 150, c) * u * (1 + .1 * Math.exp(-Math.max(0, t - tF[i]) * 9)), { rz: [.05, 0, -.05][i] * (1 - c) + .015 * Math.sin(t * 3 + i), ry: [.16, 0, -.16][i] * (1 - c) }); });
      grand.visible = apres && t < fin; if (grand.visible) { gx.peint(montage(t)); const neuf = t >= CLAC ? .1 * Math.exp(-(t - CLAC) * 10) : 0; surEcran(grand, X, Y, D, ppu * (1 + .02 * pouls(t) + neuf), { ry: -.1 + .05 * Math.sin(t * 2.4), rz: .02 * (temps(t) % 2 ? 1 : -1) }); }
      ecl.forEach((e, i) => { const T0 = CLAC, a = i / 8 * TAU + .3, u = inv(t, T0, T0 + .4); e.visible = u > .06 && u < .88 && t < fin; surEcran(e, X + Math.cos(a) * (330 + 330 * sortie(u)), Y - 20 + Math.sin(a) * (480 + 260 * sortie(u)), D - 2, 90 * Math.sin(u * 3.14)); });
      co.forEach((q, i) => { const h = rng(i * 11 + 6), t0 = coeurs - .02 + i * .03, u = (t - t0) / .75, k = Math.min(1, u * 7) * (u > .75 ? (1 - u) * 4 : 1); q.visible = k > .35 && t < fin; if (!q.visible) return; const s = i % 2 ? 1 : -1; surEcran(q, X + s * (150 + 230 * h()) + 40 * Math.sin(u * 7 + i), Y + 300 - (500 + 600 * h()) * sortie(u), D - 2 - i * .1, (52 + 34 * h()) * k, { rz: .25 * Math.sin(u * 8 + i), ry: .3 * Math.sin(u * 6 + i) }); }); }, { montage, grand, tels, coeurs: co });
  };
  // Les images de la vidéo d'exemple se chargent à la demande : attend() rend vrai s'il faut redessiner.
  const attend = async () => { if (!attente.length) return false; await Promise.all(attente.splice(0)); return true; };
  return { LP, NEUF, joue, ouLP, poing, devant, etoiles, rayons, voile, bouffee, tape, nom, flash, tempete, question, rangs, clip, prise, ecran, logo, coeur, numero, signature, passageStalak, attend };
}
