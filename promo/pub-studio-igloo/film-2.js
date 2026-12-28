// « Two rappers. Same song. » : l'écran coupé en deux. En haut A, en gris, qui poste sa pochette et attend. En bas B, en bleu, qui se sert de Stalak.
import { creerCommun, W, H, C, TEMPS, TAU, clamp, lerp, inv, doux, sortie, entree, surgit, claque, hasard } from './commun.js';
import { creerChambres } from './chambres.js';
import MOTS from './mots-2.json';

const HA = 872, BANDE = 176, FIN = 52 * TEMPS;
export async function creer({ base }) {
  const o = await creerCommun({ base, mots: MOTS }), { w, texte, cadre, etiquette, coche, telephone, montage, prise } = o, ch = await creerChambres({ base });
  const fin = document.createElement('canvas'); fin.width = W; fin.height = H; const X0 = fin.getContext('2d');
  const demi = () => { const c = document.createElement('canvas'); c.width = W; c.height = HA; return c; }, cA = demi(), cB = demi(), a = cA.getContext('2d'), b = cB.getContext('2d');
  const ligne = o.sousTitres('Two *rappers.|Same *song.|Rapper *A|posts his *cover art|and *prays|for *views.|Rapper *B|films *three takes|on his *phone,|drops them into *Stalak|to *sync his lips|and *cut every take|on the *beat,|then hits *shuffle|for a brand *new edit|of the *same song,|and *posts again|*tomorrow.|Comment *“SNIPPET”|to get the *website.');
  const T = { A: w('Rapper', 1), poste: w('posts', 1), pochette: w('cover'), prie: w('prays'), vues: w('views'), B: w('Rapper', 2), trois: w('three'), prises: w('takes'), tombe: w('drops'), stalak: w('Stalak'), sync: w('sync'), levres: w('lips'), coupe: w('cut'), chaque: w('every'), beat: w('beat'), clic: w('shuffle'), neuf: w('brand'), edit: w('edit'), meme: w('same', 2), encore: w('posts', 2), demain: w('tomorrow'), com: w('Comment'), snip: w('SNIPPET'), site: w('website') };
  const lettre = (x, s, vif, ech = 1) => { x.save(); if (vif) { const g = x.createRadialGradient(925, 150, 10, 925, 150, 190); g.addColorStop(0, 'rgba(120,180,255,.75)'); g.addColorStop(1, 'rgba(120,180,255,0)'); x.fillStyle = g; x.fillRect(700, 0, 380, 380); } x.restore(); texte(x, s, 925, 156, 220, { coul: s === 'B' ? C.glace : '#d9dce1', trait: .12, ombre: .04, ech }); };
  const fonduZoom = (t, t0, d = .5) => entree(inv(t, t0, t0 + d)) * .55 + doux(inv(t, t0, t0 + d)) * .45;

  /* ---------- A : le post qui ne bouge pas ---------- */
  function postA(x, t) {
    x.fillStyle = '#0c0e14'; x.fillRect(0, 0, W, HA); const jour = t < T.encore ? 1 : t < T.demain ? 1 : 2, s = t < T.B ? surgit(t, T.pochette - .1, .3) : 1;
    x.save(); x.translate(540, 225); x.rotate((1 - clamp(s)) * -.3); x.scale(Math.max(.01, s), Math.max(.01, s)); ch.pochette(x, -190, -190, 380); x.restore();
    texte(x, 'new song out now, link in bio', 70, 480, 54, { police: 'DM Sans', gras: 700, trait: 0, aligne: 'left', alpha: inv(t, T.pochette, T.pochette + .2) });
    const n = Math.round(97 * sortie(inv(t, T.pochette + .3, T.prie + .25))), v = inv(t, T.pochette + .1, T.pochette + .3), cad = surgit(t, T.vues - .05, .2);
    if (cad > 0) { x.save(); x.translate(272, 612); x.scale(cad, cad); x.shadowColor = '#3b8bff'; x.shadowBlur = 30; x.strokeStyle = '#3b8bff'; x.lineWidth = 9; x.beginPath(); x.roundRect(-220, -66, 440, 132, 26); x.stroke(); x.restore(); }
    texte(x, `${n} views`, 78, 612, 92, { police: 'DM Sans', gras: 800, trait: 0, aligne: 'left', alpha: v });
    texte(x, `${jour} day${jour > 1 ? 's' : ''} ago    0 comments`, 70, 740, 46, { police: 'DM Sans', gras: 500, trait: 0, aligne: 'left', coul: '#9aa1ad', alpha: v });
    x.globalAlpha = v; ch.coeur(x, 960, 610, 44 * (1 + .12 * Math.max(0, Math.sin(t * 9)) * (t < T.prie ? 1 : 0)), '#fff'); x.globalAlpha = 1; texte(x, String(Math.min(4, Math.floor(n / 22))), 960, 700, 44, { police: 'DM Sans', gras: 700, trait: 0, alpha: v });
    // il prie : la page se recharge, encore et encore, et rien ne change
    if (t > T.prie - .05 && t < T.B + .4) { const u = inv(t, T.prie, T.prie + .2), r = 40; x.save(); x.translate(960, 130); x.globalAlpha = u; cadre(x, -66, -66, 132, 132, 66, '#1f2430', 0); x.rotate(t * 9); x.strokeStyle = '#fff'; x.lineWidth = 11; x.lineCap = 'round'; x.beginPath(); x.arc(0, 0, r, .4, 5.4); x.stroke(); x.beginPath(); x.moveTo(r + 14, 14); x.lineTo(r - 9, -4); x.lineTo(r - 21, 22); x.stroke(); x.restore(); }
  }
  /* ---------- B : l'écran de Stalak ---------- */
  function fondB(x, t) { const g = x.createLinearGradient(0, 0, 0, HA); g.addColorStop(0, '#0e3f8f'); g.addColorStop(1, '#2b84ee'); x.fillStyle = g; x.fillRect(0, 0, W, HA); o.neige(x, t, 34, W, HA, .9, .7); }
  const LOGO = 'marque/photo-de-profil-reseaux-1080.png';
  const logo = (x, X, Y, d, ech = 1) => { const q = o.image(LOGO); if (!q.pret || ech <= 0) return; x.save(); x.translate(X, Y); x.scale(ech, ech); x.beginPath(); x.arc(0, 0, d / 2, 0, TAU); x.fillStyle = C.encre; x.fill(); x.beginPath(); x.arc(0, 0, d / 2 - 7, 0, TAU); x.clip(); x.drawImage(q, -d / 2, -d / 2, d, d); x.restore(); };
  const D1 = 30 * TEMPS, D2 = 34 * TEMPS;                              // départ des deux vrais montages, pile sur un temps
  function ecranB(x, t) {
    fondB(x, t); const bat = Math.exp(-(t % TEMPS) * 9);
    if (t < T.sync - .12) {                                            // les trois prises, puis elles tombent dans Stalak
      const xs = [190, 540, 890], ts = [T.trois - .06, T.trois + .12, T.prises + .02], g = i => entree(inv(t, T.tombe + .07 * i, T.stalak + .02 + .05 * i));
      const lg = surgit(t, T.tombe - .05, .25), av = [0, 1, 2].reduce((s, i) => s + (t > T.stalak + .02 + .05 * i ? .16 * Math.exp(-(t - T.stalak - .02 - .05 * i) * 12) : 0), 1); if (lg > 0) logo(x, 540, 420, 400, lg * av);
      [0, 1, 2].forEach(i => { const e = surgit(t, ts[i], .24), u = g(i); if (u >= 1) return; if (e < 1) { x.setLineDash([22, 16]); cadre(x, xs[i] - 150, 95, 300, 620, 32, 'rgba(255,255,255,.12)', 7, 0, 'rgba(255,255,255,.7)'); x.setLineDash([]); texte(x, String(i + 1), xs[i], 405, 170, { coul: C.glace }); } const X = lerp(xs[i], 540, u), Y = lerp(405, 420, u) - 130 * Math.sin(u * Math.PI); telephone(x, prise(i, t), X, Y, 318, 640, { ech: e * lerp(1, .12, u), rot: (i - 1) * .02 + (1 - clamp(e)) * .2 + u * (i - 1) * -.7, label: `TAKE ${i + 1}` }); if (u === 0 && e > .9 && Math.sin(t * 9) > -.3) { x.fillStyle = '#ff3b4a'; x.strokeStyle = C.encre; x.lineWidth = 5; x.beginPath(); x.arc(X - 118, 132, 16, 0, TAU); x.fill(); x.stroke(); } });
      if (t > T.stalak) texte(x, 'stalak.app', 540, 730, 116, { ech: claque(t, T.stalak + .14) }); return;
    }
    if (t < T.coupe - .1) {                                            // l'onde du morceau ; les trois prises glissent et se calent dessus
      const u = inv(t, T.sync - .12, T.sync + .1), cale = i => sortie(inv(t, T.sync + .02 + .1 * i, T.levres + .04 + .06 * i)); x.save(); x.globalAlpha = u; texte(x, 'YOUR SONG', 60, 74, 48, { aligne: 'left', coul: C.glace }); o.onde(x, 60, 170, 960, 110, { bat }); x.restore();
      [0, 1, 2].forEach(i => { const c = cale(i), dx = [150, -190, 230][i] * (1 - c), Y = 280 + i * 192; x.save(); x.globalAlpha = u; cadre(x, 60 + dx, Y, 960, 160, 24, C.nuit, 8, 8); x.beginPath(); x.roundRect(64 + dx, Y + 4, 952, 152, 20); x.save(); x.clip(); for (let k = 0; k < 6; k++) o.couvre(x, prise(i, t + k * .23), 64 + dx + k * 159, Y + 4, 156, 152, .16); x.restore(); x.restore(); etiquette(x, `TAKE ${i + 1}`, 190 + dx, Y + 26, 38, C.jaune, { rot: 0, ech: u }); coche(x, 976, Y + 80, 42, surgit(t, T.levres + .1 + .07 * i, .2)); });
      const v = t > T.levres ? .6 : .25; x.strokeStyle = C.jaune; x.lineWidth = 7; x.globalAlpha = u * v; for (const X of [300, 540, 780]) { x.beginPath(); x.moveTo(X, 110); x.lineTo(X, 830); x.stroke(); } x.globalAlpha = 1; if (t > T.levres) etiquette(x, 'LIPS SYNCED', 540, 226, 62, C.vert, { ech: claque(t, T.levres + .12), rot: -.03 }); return;
    }
    if (t < T.encore + .12) {                                          // à gauche le montage qui joue, à droite la bande et le bouton
      const e = surgit(t, T.coupe - .1, .28), ap = T.clic + .06, change = inv(t, ap + .04, T.neuf + .1), neuf = t > (ap + T.neuf) / 2 + .1, tour = change > 0 && change < 1 ? change * 2 : 0, joue = t < D1 ? prise(0, t) : t < D2 ? montage(0, t - D1) : montage(1, t - D2);
      const coup = 1 + .035 * bat * (t > T.beat - .1 ? 1 : .3), y = clamp(change) > 0 && change < 1 ? Math.abs(Math.cos(change * Math.PI)) : 1; x.save(); x.translate(255, 436); x.scale(e * coup * Math.max(.03, y), e * coup); telephone(x, joue, 0, 0, 424, 760, { trait: 13, voile: t < T.beat - .15 ? .28 : 0 }); x.restore();
      if (t > T.beat - .1 && t < ap) etiquette(x, 'ON THE BEAT', 255, 110, 56, C.jaune, { ech: claque(t, T.beat + .04), rot: -.05 }); if (t > T.neuf + .1) etiquette(x, 'NEW EDIT', 255, 110, 72, C.vert, { ech: claque(t, w('new') + .04), rot: -.05 });
      const u = inv(t, T.coupe - .1, T.coupe + .12); x.save(); x.globalAlpha = u; texte(x, t > T.meme - .1 ? 'SAME SONG' : 'YOUR SONG', 520, 88, 50, { aligne: 'left', coul: t > T.meme - .1 ? C.jaune : C.glace, ech: t > T.meme - .1 ? 1 + .15 * Math.exp(-(t - T.meme + .1) * 10) : 1 }); o.onde(x, 520, 190, 510, 120, { n: 26, bat, coul: t > T.meme - .1 ? C.jaune : C.glace }); x.restore();
      const t1 = T.coupe + .02, dt = (T.beat + .02 - t1) / 7; x.strokeStyle = 'rgba(255,210,63,.75)'; x.lineWidth = 5; for (let i = 0; i <= 6; i++) { x.beginPath(); x.moveTo(520 + i * 85, 262); x.lineTo(520 + i * 85, 288); x.stroke(); }
      o.bande(x, neuf ? 1 : 0, 520, 304, 510, 190, { pose: i => inv(t, t1 + i * dt - .1, t1 + i * dt + .02), tourne: tour / 2, lecture: t > T.beat ? ((t - (t < D2 ? D1 : D2)) / (TEMPS * 8)) : inv(t, t1, T.beat) * .999 });
      const b0 = surgit(t, T.beat + .02, .26), appui = t > ap - .08 && t < ap + .2 ? 1 - Math.abs(inv(t, ap - .08, ap + .2) * 2 - 1) : 0; if (b0 > 0) { x.save(); x.translate(775, 640); x.scale(b0, b0); o.bouton(x, 'Shuffle', 0, 0, 500, 168, { appui, fond: t > ap && t < ap + .25 ? '#4a98ff' : C.bleu }); x.restore(); }
      if (t > ap - .5 && t < ap + .6) { const q = doux(inv(t, ap - .5, ap - .08)), r = inv(t, ap + .25, ap + .6); o.doigt(x, lerp(1000, 850, q) + 120 * r, lerp(960, 660, q) + 260 * r, 1.1, inv(t, ap, ap + .3)); }
      const p = inv(t, T.encore - .3, T.encore + .12); if (p > 0) { x.fillStyle = `rgba(11,30,82,${p})`; x.fillRect(0, 0, W, HA); } return;
    }
    // la semaine : un nouveau montage chaque jour, du même morceau
    texte(x, 'SAME SONG, ALL WEEK', 540, 78, 66, { coul: C.glace, alpha: inv(t, T.encore + .1, T.encore + .3) });
    'MON TUE WED THU FRI SAT SUN'.split(' ').forEach((j, i) => { const X = 170 + (i % 4) * 247 + (i > 3 ? 123 : 0), Y = i > 3 ? 655 : 295, t0 = i === 0 ? T.encore + .12 : i === 1 ? T.demain + .02 : T.demain + .2 + (i - 2) * .075, c = surgit(t, T.encore + .08 + i * .025, .2); x.save(); x.translate(X, Y); x.scale(c, c); x.setLineDash([16, 12]); cadre(x, -98, -150, 196, 300, 24, 'rgba(255,255,255,.14)', 6, 0, 'rgba(255,255,255,.65)'); x.setLineDash([]); x.restore(); const e = surgit(t, t0, .22); telephone(x, i % 2 ? montage(1, .8 * i + t % 3) : montage(0, .77 * i + t % 3), X, Y, 200, 306, { ech: e, trait: 9 }); etiquette(x, j, X, Y - 150, 36, e > .5 ? C.jaune : '#fff', { rot: 0, ech: c }); coche(x, X + 84, Y + 134, 30, surgit(t, t0 + .1, .18)); });
  }
  const barre = (x, t) => { const e = surgit(t, T.com - .12, .26) * (1 - inv(t, FIN - .16, FIN - .02)); if (e <= .2) return; const s = 'SNIPPET', n = clamp(Math.floor((t - T.snip + .02) / .062), 0, 7), env = t > T.site - .05, ap = env ? Math.max(0, 1 - Math.abs(t - T.site - .05) / .14) : 0; x.save(); x.translate(540, 470); const bt = e * (1 + (t > T.site ? .035 * Math.exp(-(t % TEMPS) * 9) : 0)); x.scale(bt, bt); cadre(x, -480, -74, 960, 148, 74, C.encre, 6, 0, '#3b8bff'); logo(x, -400, 0, 104); if (n || Math.sin(t * 12) > 0) texte(x, s.slice(0, n) + (Math.sin(t * 12) > 0 && !env ? '|' : ''), -326, 3, 66, { police: 'DM Sans', gras: 800, trait: 0, aligne: 'left' }); else texte(x, '', 0, 0, 10); if (!n) texte(x, 'Add a comment…', -300, 3, 50, { police: 'DM Sans', gras: 500, trait: 0, aligne: 'left', coul: '#8b93a3' }); texte(x, 'Post', 392, 2, 56 * (1 + .25 * ap), { police: 'DM Sans', gras: 800, trait: 0, coul: env ? '#8cc0ff' : '#3b8bff' }); x.restore(); };

  let figeA = null, figeB = null;
  function dessine(t) {
    const retour = t > T.com - .2, zA = fonduZoom(t, T.A + .02, .62), zB = fonduZoom(t, T.B + .02, .62), pA = inv(t, T.A + .5, T.A + .64), pB = inv(t, T.B + .5, T.B + .64);
    // A
    if (pA < 1) { a.drawImage(ch.rend(0, t, Math.max(zA, .07 * doux(inv(t, 0, T.A)))), 0, 0); lettre(a, 'A', 0, 1 - zA); } if (pA > 0) { a.globalAlpha = pA; const c = demi(), y = c.getContext('2d'); postA(y, t); a.drawImage(c, 0, 0); a.globalAlpha = 1; }
    const boucle = inv(t, FIN - .14, FIN); if (boucle > 0) { figeA ??= ch.rend(0, 0, 0); a.globalAlpha = boucle; a.drawImage(figeA, 0, 0); lettre(a, 'A', 0); a.globalAlpha = 1; }
    let vA = t < T.B ? 0 : .64; vA = t < T.B ? 0 : lerp(0, .64, inv(t, T.B, T.B + .25)) * (1 - boucle); if (t < .3) vA = 0; a.fillStyle = `rgba(6,8,14,${vA})`; a.fillRect(0, 0, W, HA);
    // B
    const chB = t < T.A || (t > T.B - .3 && pB < 1) || retour; if (chB) { b.drawImage(ch.rend(1, t, retour ? 1 - sortie(inv(t, T.com - .2, T.com + .3)) : zB), 0, 0); lettre(b, 'B', 1, retour ? inv(t, T.com, T.com + .25) : 1 - zB); if (!retour && t < T.A) figeB = null; } else if (pB < 1) { if (!figeB) { figeB = demi(); const y = figeB.getContext('2d'); y.drawImage(ch.rend(1, T.A, 0), 0, 0); lettre(y, 'B', 1); } b.drawImage(figeB, 0, 0); }
    const eB = retour ? 1 - inv(t, T.com - .2, T.com - .06) : pB; if (eB > 0) { const c = demi(), y = c.getContext('2d'); ecranB(y, t); b.globalAlpha = eB; b.drawImage(c, 0, 0); b.globalAlpha = 1; } if (retour) barre(b, t);
    const vB = t < T.A ? 0 : .62 * inv(t, T.A, T.A + .25) * (1 - inv(t, T.B - .02, T.B + .16)); b.fillStyle = `rgba(4,8,22,${vB})`; b.fillRect(0, 0, W, HA);
    // la page
    const x = X0; x.drawImage(cA, 0, 0); x.drawImage(cB, 0, HA + BANDE); x.fillStyle = '#05070d'; x.fillRect(0, HA, W, BANDE); x.fillStyle = C.bleu; x.fillRect(0, HA + BANDE - 5, W, 5);
    const tl = t > FIN - .1 ? 0 : t, l = ligne(tl < MOTS[0][1] ? MOTS[0][1] : Math.max(MOTS[0][1], Math.min(t, MOTS.at(-1)[2] + .3))); if (l) { x.save(); let corps = 88; const e = () => corps * .36; x.font = `400 ${corps}px "Lilita One"`; let L = l.mots.map(m => x.measureText(m.mot).width), tot = L.reduce((p, q) => p + q, 0) + e() * (L.length - 1); if (tot > 960) { corps *= 960 / tot; x.font = `400 ${corps}px "Lilita One"`; L = l.mots.map(m => x.measureText(m.mot).width); tot = L.reduce((p, q) => p + q, 0) + e() * (L.length - 1); } let X = (W - tot) / 2; const Y = HA + BANDE / 2 - 2; const k = Math.max(0, l.mots.findLastIndex(m => tl >= m.a - .02));
      l.mots.forEach((m, i) => { const z = i === k ? 1 + .05 * Math.exp(-Math.max(0, tl - m.a) * 14) : 1; x.save(); x.translate(X + L[i] / 2, Y); x.scale(z, z); if (i === k) { x.fillStyle = '#fff'; x.beginPath(); x.roundRect(-L[i] / 2 - 16, -corps * .56, L[i] + 32, corps * 1.1, 18); x.fill(); } x.fillStyle = i === k ? C.bleu : '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(m.mot, 0, corps * .05); x.restore(); X += L[i] + e(); }); x.restore(); }
    return fin;
  }
  return { FIN, image: async t => { dessine(t); while (await o.charge()) dessine(t); return fin; } };
}
