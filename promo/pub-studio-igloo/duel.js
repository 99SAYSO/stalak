// Le format « rappeur A contre rappeur B » de « 97 views » (film-2.js), réutilisable : une histoire par fichier film-4 à film-9.
// Ce qui ne change pas : les deux pièces, le zoom dans l'écran, les trois prises qui tombent dans Stalak, les lèvres calées, les coupes, Remix, « Comment SNIPPET ».
// Ce qui change (histoire) : l'objet du début, l'écran de A, ce qui se passe avant et après Stalak chez B.
import { creerCommun, W, H, C, TEMPS, TAU, clamp, lerp, inv, doux, sortie, entree, surgit, claque, hasard } from './commun.js';
import { creerChambres } from './chambres.js';
export const HA = 955, BANDE = 150, HB = H - HA - BANDE;
export * from './commun.js';
const demi = h => { const c = document.createElement('canvas'); c.width = W; c.height = h; return c; };
const DM = { police: 'DM Sans', gras: 700, trait: 0 };

export async function creerDuel({ base, MOTS, TEMPSFILM, SOUS, histoire }) {
  const o = await creerCommun({ base, mots: MOTS }), { w, texte, cadre, etiquette, coche, telephone, jour, prise } = o, ch = await creerChambres({ base }), FIN = TEMPSFILM * TEMPS;
  const fin = demi(H), X0 = fin.getContext('2d'), cA = demi(HA), cB = demi(HB), a = cA.getContext('2d'), b = cB.getContext('2d'), ligne = o.sousTitres(SOUS);
  const nv = f => o.image(`w/nv/${String(clamp(Math.round(f), 0, 449)).padStart(4, '0')}.jpg`), BATTE = .3626 * 30;

  /* ---------- les objets des histoires ---------- */
  const k = { ...o, ch, FIN, DM, HA, HB };
  // un billet de dessin animé
  k.billet = (x, X, Y, L, { ech = 1, rot = 0, alpha = 1 } = {}) => { if (ech <= 0 || alpha <= 0) return; const h = L * .46; x.save(); x.globalAlpha *= alpha; x.translate(X, Y); x.rotate(rot); x.scale(ech, ech); cadre(x, -L / 2, -h / 2, L, h, L * .05, '#4fd67e', L * .022, L * .03); x.strokeStyle = '#1f8f4c'; x.lineWidth = L * .014; x.beginPath(); x.roundRect(-L * .455, -h * .39, L * .91, h * .78, L * .03); x.stroke(); x.fillStyle = '#c9f7d8'; x.beginPath(); x.ellipse(0, 0, L * .2, h * .36, 0, 0, TAU); x.fill(); x.stroke(); texte(x, '$100', 0, 2, L * .15, { coul: C.encre, trait: 0 }); for (const s of [-1, 1]) texte(x, '100', s * L * .34, s * h * .22, L * .075, { coul: '#0f5a2d', trait: 0 }); x.restore(); };
  // une feuille de calendrier
  k.feuille = (x, haut, gros, X, Y, L, { ech = 1, rot = 0, coul = C.rouge, bas = '' } = {}) => { if (ech <= 0) return; const h = L * 1.04; x.save(); x.translate(X, Y); x.rotate(rot); x.scale(ech, ech); cadre(x, -L / 2, -h / 2, L, h, L * .09, '#fff', L * .03, L * .045); x.save(); x.beginPath(); x.roundRect(-L / 2 + L * .015, -h / 2 + L * .015, L * .97, h * .28, [L * .075, L * .075, 0, 0]); x.fillStyle = coul; x.fill(); x.restore(); texte(x, haut, 0, -h * .345, L * .155, { trait: 0 }); let c = L * .42; x.font = `400 ${c}px "Lilita One"`; c = Math.min(c, c * L * .84 / x.measureText(gros).width); texte(x, gros, 0, bas ? h * .08 : h * .15, c, { coul: C.encre, trait: 0 }); if (bas) texte(x, bas, 0, h * .37, L * .13, { coul: '#667', trait: 0 }); x.restore(); };
  // un commentaire
  k.commentaire = (x, s, Y, { ech = 1, n = 0, h = 112, L = 780 } = {}) => { if (ech <= 0) return; x.save(); x.translate(540, Y); x.scale(ech, ech); cadre(x, -L / 2, -h / 2, L, h, h * .36, '#fff', 7, 9); x.fillStyle = ['#ff8fc4', '#ffd23f', '#4fd67e', '#8cc0ff'][n % 4]; x.strokeStyle = C.encre; x.lineWidth = 5; x.beginPath(); x.arc(-L / 2 + h * .56, 0, h * .3, 0, TAU); x.fill(); x.stroke(); x.fillStyle = C.encre; for (const d of [-1, 1]) { x.beginPath(); x.arc(-L / 2 + h * .56 + d * 11, -4, 5, 0, TAU); x.fill(); } let c = 50; x.font = `800 ${c}px "DM Sans"`; const lx = L - h * 1.95; c = Math.min(c, c * lx / x.measureText(s).width); texte(x, s, -L / 2 + h * 1.08, 2, c, { ...DM, gras: 800, coul: C.encre, aligne: 'left' }); ch.coeur(x, L / 2 - h * .4, 0, 17, C.rouge); x.restore(); };
  // la semaine, un montage par jour ; pose(i) : l'heure où le jour i se remplit
  k.semaine = (x, t, t0, pose, titre) => { texte(x, titre, 540, 36, 56, { coul: C.glace, alpha: inv(t, t0, t0 + .2) }); 'MON TUE WED THU FRI SAT SUN'.split(' ').forEach((j, i) => { const X = 246 + (i % 4) * 196 + (i > 3 ? 98 : 0), Y = i > 3 ? 396 : 186, c = surgit(t, t0 + i * .025, .2), e = surgit(t, pose(i), .22); x.save(); x.translate(X, Y); x.scale(c, c); x.setLineDash([16, 12]); cadre(x, -78, -86, 156, 172, 20, 'rgba(255,255,255,.14)', 6, 0, 'rgba(255,255,255,.65)'); x.setLineDash([]); x.restore(); telephone(x, jour(i, Math.max(0, t - t0)), X, Y, 160, 178, { ech: e, trait: 8 }); etiquette(x, j, X, Y - 88, 30, e > .5 ? C.jaune : '#fff', { rot: 0, ech: c }); coche(x, X + 66, Y + 74, 22, surgit(t, pose(i) + .1, .18)); }); };
  // une grille de petits montages, col par ligne
  k.grille = (x, t, n, col, Y0, l, h, pose, apres = () => {}) => { const g = 780 / col; for (let i = 0; i < n; i++) { const X = 150 + (i % col + .5) * g, Y = Y0 + Math.floor(i / col) * h, e = surgit(t, pose(i), .2); x.fillStyle = 'rgba(255,255,255,.16)'; x.beginPath(); x.roundRect(X - l / 2, Y, l, h - 18, 10); x.fill(); if (e > 0) { x.save(); x.translate(X, Y + (h - 18) / 2); x.scale(e, e); cadre(x, -l / 2, -(h - 18) / 2, l, h - 18, 10, '#1b2233', 5); x.beginPath(); x.roundRect(-l / 2 + 2, -(h - 18) / 2 + 2, l - 4, h - 22, 8); x.clip(); o.couvre(x, jour(i % 7, Math.floor(i / 7) * .31), -l / 2, -(h - 18) / 2, l, h - 18, .2); x.restore(); } apres(X, Y, i); } };
  // la flèche qui recharge la page
  k.recharge = (x, X, Y, t, u) => { if (u <= 0) return; const r = 40; x.save(); x.translate(X, Y); x.globalAlpha *= u; cadre(x, -66, -66, 132, 132, 66, '#1f2430', 0); x.rotate(t * 9); x.strokeStyle = '#fff'; x.lineWidth = 11; x.lineCap = 'round'; x.beginPath(); x.arc(0, 0, r, .4, 5.4); x.stroke(); x.beginPath(); x.moveTo(r + 14, 14); x.lineTo(r - 9, -4); x.lineTo(r - 21, 22); x.stroke(); x.restore(); };
  k.noirA = x => { x.fillStyle = '#0c0e14'; x.fillRect(0, 0, W, HA); };
  k.pochette = (x, X, Y, c, { ech = 1, rot = 0, gris = 0 } = {}) => { if (ech <= 0) return; x.save(); x.translate(X, Y); x.rotate(rot); x.scale(ech, ech); if (gris) x.filter = `grayscale(${gris}) brightness(${1 - .45 * gris})`; ch.pochette(x, -c / 2, -c / 2, c); x.restore(); };
  // le post de A : pochette, légende, vues
  k.post = (x, t, t0, { vues = '97 views', sous = '1 day ago    0 comments', gris = 0, cadreVues = 0, leg = 'new song out now, link in bio' } = {}) => { const s = surgit(t, t0, .3), v = inv(t, t0 + .12, t0 + .32); k.pochette(x, 540, 385, 340, { ech: Math.max(.01, s), rot: (1 - clamp(s)) * -.3, gris }); texte(x, leg, 160, 612, 54, { ...DM, aligne: 'left', alpha: v }); if (cadreVues > 0) { x.save(); x.translate(374, 734); x.scale(cadreVues, cadreVues); x.shadowColor = '#3b8bff'; x.shadowBlur = 30; x.strokeStyle = '#3b8bff'; x.lineWidth = 9; x.beginPath(); x.roundRect(-220, -66, 440, 132, 26); x.stroke(); x.restore(); } texte(x, vues, 180, 734, 92, { ...DM, gras: 800, aligne: 'left', alpha: v }); texte(x, sous, 160, 858, 46, { ...DM, gras: 500, aligne: 'left', coul: '#9aa1ad', alpha: v }); x.save(); x.globalAlpha = v; ch.coeur(x, 872, 732, 44, '#fff'); x.restore(); texte(x, '4', 872, 822, 44, { ...DM, alpha: v }); };

  k.fondB = (x, t) => fondB(x, t);
  const h = histoire(k), T = h.T;                                          // T : A, B, prises[3], tombe, stalak, sync, levres, coupe, beat, clic, fin, com, snip, site
  const D1 = Math.round(T.beat / TEMPS) * TEMPS, NEUF = T.clic + .3;
  // Le nouveau montage : son passage qui clignote (temps 32,5 à 34 de sa vidéo) finit pile quand une mesure du beat repart. Avant et après, des coupes normales.
  const M4 = 4 * Math.ceil((NEUF / TEMPS + 1.9) / 4);
  k.neuf = t => { let s = 34 + t / TEMPS - M4; if (s > 40) s = 2 + (s - 40) % 14; return nv(s * BATTE); };
  const lettre = (x, s, vif, ech = 1) => { if (vif > 0) { const g = x.createRadialGradient(862, 120, 10, 862, 120, 170); g.addColorStop(0, 'rgba(120,180,255,.75)'); g.addColorStop(1, 'rgba(120,180,255,0)'); x.fillStyle = g; x.fillRect(690, 0, 390, 300); } texte(x, s, 862, s === 'B' ? 120 : 330, 180, { coul: s === 'B' ? C.glace : '#d9dce1', trait: .055, ombre: .02, ech }); };
  const zoom = (t, t0, d = .62) => entree(inv(t, t0, t0 + d)) * .55 + doux(inv(t, t0, t0 + d)) * .45;
  const LOGO = 'marque/photo-de-profil-reseaux-1080.png';
  const logo = (x, X, Y, d, ech = 1) => { const q = o.image(LOGO); if (!q.pret || ech <= 0) return; x.save(); x.translate(X, Y); x.scale(ech, ech); x.beginPath(); x.arc(0, 0, d / 2, 0, TAU); x.fillStyle = C.encre; x.fill(); x.beginPath(); x.arc(0, 0, d / 2 - 7, 0, TAU); x.clip(); x.drawImage(q, -d / 2, -d / 2, d, d); x.restore(); };
  function fondB(x, t) { const g = x.createLinearGradient(0, 0, 0, HB); g.addColorStop(0, '#0e3f8f'); g.addColorStop(1, '#2b84ee'); x.fillStyle = g; x.fillRect(0, 0, W, HB); o.neige(x, t, 34, W, HB, .9, .7); }

  /* ---------- B : l'écran de Stalak, le même dans tous les reels ---------- */
  function ecranB(x, t) {
    fondB(x, t); const bat = Math.exp(-(t % TEMPS) * 9);
    if (h.avant && t < h.ecran) { h.avant(x, t); const p = inv(t, h.ecran - .14, h.ecran); if (p > 0) { x.save(); x.globalAlpha = p; fondB(x, t); x.restore(); } return; }
    if (t < T.sync - .12) {                                            // les trois prises, puis elles tombent dans Stalak
      const xs = [275, 540, 805], ts = T.prises, g = i => entree(inv(t, T.tombe + .07 * i, T.stalak + .02 + .05 * i));
      const lg = surgit(t, T.tombe - .05, .25), av = [0, 1, 2].reduce((s, i) => s + (t > T.stalak + .02 + .05 * i ? .16 * Math.exp(-(t - T.stalak - .02 - .05 * i) * 12) : 0), 1); if (lg > 0) logo(x, 540, 195, 320, lg * av);
      [0, 1, 2].forEach(i => { const e = surgit(t, ts[i], .24), u = g(i); if (u >= 1) return; if (e < 1) { x.setLineDash([22, 16]); cadre(x, xs[i] - 118, 34, 236, 424, 26, 'rgba(255,255,255,.12)', 7, 0, 'rgba(255,255,255,.7)'); x.setLineDash([]); texte(x, String(i + 1), xs[i], 246, 140, { coul: C.glace }); } const X = lerp(xs[i], 540, u), Y = lerp(246, 195, u) - 60 * Math.sin(u * Math.PI); telephone(x, prise(i, t), X, Y, 244, 432, { ech: e * lerp(1, .12, u), rot: (i - 1) * .02 + (1 - clamp(e)) * .2 + u * (i - 1) * -.7, label: `TAKE ${i + 1}` }); if (u === 0 && e > .9 && Math.sin(t * 9) > -.3) { x.fillStyle = '#ff3b4a'; x.strokeStyle = C.encre; x.lineWidth = 5; x.beginPath(); x.arc(X - 88, 64, 13, 0, TAU); x.fill(); x.stroke(); } });
      if (t > T.stalak) texte(x, 'stalak.app', 540, 424, 108, { ech: claque(t, T.stalak + .14) }); return;
    }
    if (t < T.coupe - .1) {                                            // l'onde du morceau ; les trois prises glissent et se calent dessus
      const u = inv(t, T.sync - .12, T.sync + .1), cale = i => sortie(inv(t, T.sync + .02 + .1 * i, T.levres + .04 + .06 * i)); x.save(); x.globalAlpha = u; texte(x, 'YOUR SONG', 160, 40, 42, { aligne: 'left', coul: C.glace }); o.onde(x, 160, 106, 760, 74, { bat }); x.restore();
      [0, 1, 2].forEach(i => { const c = cale(i), dx = [150, -190, 230][i] * (1 - c), Y = 164 + i * 110; x.save(); x.globalAlpha = u; cadre(x, 160 + dx, Y, 760, 94, 18, C.nuit, 7, 6); x.beginPath(); x.roundRect(163 + dx, Y + 3, 754, 88, 15); x.save(); x.clip(); for (let q = 0; q < 6; q++) o.couvre(x, prise(i, t + q * .23), 163 + dx + q * 126, Y + 3, 124, 88, .2); x.restore(); x.restore(); etiquette(x, `TAKE ${i + 1}`, 240 + dx, Y + 14, 30, C.jaune, { rot: 0, ech: u }); coche(x, 884, Y + 47, 30, surgit(t, T.levres + .1 + .07 * i, .2)); });
      const v = t > T.levres ? .6 : .25; x.strokeStyle = C.jaune; x.lineWidth = 7; x.globalAlpha = u * v; for (const X of [350, 540, 730]) { x.beginPath(); x.moveTo(X, 66); x.lineTo(X, 484); x.stroke(); } x.globalAlpha = 1; if (t > T.levres) etiquette(x, 'LIPS SYNCED', 540, 130, 56, C.vert, { ech: claque(t, T.levres + .12), rot: -.03 }); return;
    }
    if (t < T.fin) {                                                   // à gauche le montage qui joue, à droite la bande et le bouton Remix
      const e = surgit(t, T.coupe - .1, .28), ap = T.clic + .04, change = inv(t, ap + .04, NEUF + .06), neuf = change > .5, joue = t < D1 ? prise(0, t) : !neuf ? o.cale(0, t, D1) : k.neuf(t);
      const coup = 1 + .035 * bat * (t > T.beat - .1 ? 1 : .3), y = change > 0 && change < 1 ? Math.abs(Math.cos(change * Math.PI)) : 1; x.save(); x.translate(282, 252); x.scale(e * coup * Math.max(.03, y), e * coup); telephone(x, joue, 0, 0, 256, 440, { trait: 10, voile: t < T.beat - .15 ? .28 : 0 }); x.restore();
      if (t > T.beat - .1 && t < ap) etiquette(x, 'ON THE BEAT', 282, 66, 40, C.jaune, { ech: claque(t, T.beat + .04), rot: -.05 }); if (t > NEUF) etiquette(x, 'NEW EDIT', 282, 66, 48, C.vert, { ech: claque(t, NEUF + .1), rot: -.05 });
      const u = inv(t, T.coupe - .1, T.coupe + .12); x.save(); x.globalAlpha = u; texte(x, 'YOUR SONG', 446, 52, 46, { aligne: 'left', coul: C.glace }); o.onde(x, 446, 122, 476, 84, { n: 26, bat }); x.restore();
      const t1 = T.coupe + .02, dt = (T.beat + .02 - t1) / 7; x.strokeStyle = 'rgba(255,210,63,.75)'; x.lineWidth = 5; for (let i = 0; i <= 6; i++) { x.beginPath(); x.moveTo(446 + i * 79.3, 172); x.lineTo(446 + i * 79.3, 192); x.stroke(); }
      o.bande(x, neuf ? 1 : 0, 446, 206, 476, 124, { pose: i => inv(t, t1 + i * dt - .1, t1 + i * dt + .02), tourne: change > 0 && change < 1 ? change : 0, lecture: t > T.beat ? ((t - (neuf ? NEUF : Math.min(D1, T.beat))) / (TEMPS * 8)) : inv(t, t1, T.beat) * .999 });
      const b0 = surgit(t, T.beat - .06, .24), appui = t > ap - .08 && t < ap + .2 ? 1 - Math.abs(inv(t, ap - .08, ap + .2) * 2 - 1) : 0; if (b0 > 0) { x.save(); x.translate(684, 414); x.scale(b0, b0); o.bouton(x, 'Remix', 0, 0, 460, 118, { appui, fond: t > ap && t < ap + .25 ? '#4a98ff' : C.bleu }); x.restore(); }
      if (t > ap - .45 && t < ap + .5) { const q = doux(inv(t, ap - .45, ap - .06)), r = inv(t, ap + .2, ap + .5); o.doigt(x, lerp(900, 770, q) + 120 * r, lerp(700, 426, q) + 260 * r, .9, inv(t, ap, ap + .3)); }
      const p = inv(t, T.fin - .12, T.fin); if (p > 0) { x.save(); x.globalAlpha = p; fondB(x, t); x.restore(); } return;
    }
    h.apres(x, t);
  }
  const barre = (x, t) => { const e = surgit(t, T.com - .12, .26) * (1 - inv(t, FIN - .16, FIN - .02)); if (e <= .2) return; const s = 'SNIPPET', n = clamp(Math.floor((t - T.snip + .02) / .055), 0, 7), env = t > T.site - .05, ap = env ? Math.max(0, 1 - Math.abs(t - T.site - .05) / .14) : 0; x.save(); x.translate(540, 408); const bt = .8 * e * (1 + (t > T.site ? .035 * Math.exp(-(t % TEMPS) * 9) : 0)); x.scale(bt, bt); cadre(x, -480, -74, 960, 148, 74, C.encre, 6, 0, '#3b8bff'); logo(x, -400, 0, 104); if (n) texte(x, s.slice(0, n) + (Math.sin(t * 12) > 0 && !env ? '|' : ''), -326, 3, 66, { police: 'DM Sans', gras: 800, trait: 0, aligne: 'left' }); else texte(x, 'Add a comment…', -300, 3, 50, { police: 'DM Sans', gras: 500, trait: 0, aligne: 'left', coul: '#8b93a3' }); texte(x, 'Post', 392, 2, 56 * (1 + .25 * ap), { police: 'DM Sans', gras: 800, trait: 0, coul: env ? '#8cc0ff' : '#3b8bff' }); x.restore(); };

  // Qui est éclairé : A pendant ses phrases (h.retourA = [début, fin] quand la voix revient à lui), B le reste du temps.
  const RA = h.retourA || [1e9, 1e9], versA = t => inv(t, RA[0] - .08, RA[0] + .14) * (1 - inv(t, RA[1] - .08, RA[1] + .14));
  let figeA = null, figeB = null;
  function dessine(t) {
    const retour = t > T.com - .13, zA = zoom(t, T.A + .02), zB = zoom(t, T.B + .02), pA = inv(t, T.A + .5, T.A + .64), pB = inv(t, T.B + .5, T.B + .64), ra = versA(t);
    // A
    if (pA < 1) { a.drawImage(ch.rend(0, t, Math.max(zA, .07 * doux(inv(t, 0, T.A)))), 0, 0); lettre(a, 'A', 0, 1 - zA); h.objet(a, t, 0, 1 - inv(zA, 0, .5)); }
    if (pA > 0) { const c = demi(HA), y = c.getContext('2d'); h.ecranA(y, t); a.save(); a.globalAlpha = pA; a.drawImage(c, 0, 0); a.restore(); }
    const boucle = inv(t, FIN - .14, FIN); if (boucle > 0) { figeA ??= ch.rend(0, 0, 0); a.save(); a.globalAlpha = boucle; a.drawImage(figeA, 0, 0); lettre(a, 'A', 0); a.restore(); }
    a.fillStyle = `rgba(6,8,14,${lerp(0, .64, inv(t, T.B, T.B + .25)) * (1 - boucle) * (1 - ra)})`; a.fillRect(0, 0, W, HA);
    // B
    const chB = t < T.A || (t > T.B - .3 && pB < 1) || retour, objB = q => h.objet(b, q, 1, retour ? 0 : 1 - inv(zB, 0, .5));
    if (chB) { b.drawImage(ch.rend(1, t, retour ? 1 - sortie(inv(t, T.com - .13, T.com + .34)) : zB), 0, 0); lettre(b, 'B', 1, retour ? inv(t, T.com, T.com + .25) : 1 - zB); objB(t); }
    else if (pB < 1) { if (!figeB) { figeB = demi(HB); const y = figeB.getContext('2d'); y.drawImage(ch.rend(1, T.A, 0), 0, 0); lettre(y, 'B', 1); } b.drawImage(figeB, 0, 0); objB(t); }
    const eB = retour ? 1 - inv(t, T.com - .13, T.com - .02) : pB; if (eB > 0) { const c = demi(HB), y = c.getContext('2d'); ecranB(y, t); b.save(); b.globalAlpha = eB; b.drawImage(c, 0, 0); b.restore(); } if (retour) barre(b, t);
    b.fillStyle = `rgba(4,8,22,${Math.max(.62 * inv(t, T.A, T.A + .25) * (1 - inv(t, T.B - .02, T.B + .16)), .6 * ra)})`; b.fillRect(0, 0, W, HB);
    // la page, et les sous-titres dans la bande du milieu
    const x = X0; x.drawImage(cA, 0, 0); x.drawImage(cB, 0, HA + BANDE); x.fillStyle = '#05070d'; x.fillRect(0, HA, W, BANDE); x.fillStyle = C.bleu; x.fillRect(0, HA + BANDE - 5, W, 5);
    const tl = t > FIN - .1 ? 0 : t, l = ligne(Math.max(MOTS[0][1], Math.min(tl, MOTS.at(-1)[2] + .3))); if (l) { x.save(); let corps = 88; const e = () => corps * .36, mes = () => { x.font = `400 ${corps}px "Lilita One"`; const L = l.mots.map(m => x.measureText(m.mot).width); return [L, L.reduce((p, q) => p + q, 0) + e() * (L.length - 1)]; }; let [L, tot] = mes(); if (tot > 748) { corps *= 748 / tot; [L, tot] = mes(); } let X = (W - tot) / 2; const Y = HA + BANDE / 2 - 2, act = Math.max(0, l.mots.findLastIndex(m => tl >= m.a - .02));
      l.mots.forEach((m, i) => { const z = i === act ? 1 + .05 * Math.exp(-Math.max(0, tl - m.a) * 14) : 1; x.save(); x.translate(X + L[i] / 2, Y); x.scale(z, z); if (i === act) { x.fillStyle = '#fff'; x.beginPath(); x.roundRect(-L[i] / 2 - 16, -corps * .56, L[i] + 32, corps * 1.1, 18); x.fill(); } x.fillStyle = i === act ? C.bleu : '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(m.mot, 0, corps * .05); x.restore(); X += L[i] + e(); }); x.restore(); }
    return fin;
  }
  return { FIN, image: async t => { dessine(t); while (await o.charge()) dessine(t); return fin; } };
}
// Les temps que tous les scripts ont en commun.
export const tempsCommuns = w => ({ A: w('Rapper', 1), B: w('Rapper', 2), stalak: w('Stalak'), sync: w('sync'), levres: w('lips'), coupe: w('cut'), beat: w('beat'), clic: w('remix'), com: w('Comment'), snip: w('SNIPPET'), site: w('website') });
