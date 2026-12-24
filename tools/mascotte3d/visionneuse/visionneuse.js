// La page interactive : on tourne la mascotte au doigt, on change son visage, sa pose, l'épaisseur du trait et le lieu.
import { creerScene, POSES } from '../scene.js';
{
  const $ = s => document.querySelector(s), cadre = $('#vue'), canvas = $('#toile'), calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const HUMEUR = { debout: 'fier', coucou: 'malicieux', pointe: 'parle', fete: 'rire', croise: 'neutre', explique: 'parle' };
  const e = { lieu: 'fond', trait: '0.108', pose: 'coucou', visage: 'malicieux', parler: false, tourne: 0, haut: 0, zoom: 1 };
  const ZERO = { y: 0, bend: 0, twist: 0, lean: 0, squash: 0, nod: 0, turn: 0, tilt: 0, right: [.52, .05, .12, 0, .2, 0, 0], left: [.52, .05, .12, 0, .2, 0, 0], legL: [0, 0, 0, 0], legR: [0, 0, 0, 0] };
  const complet = p => Object.fromEntries(Object.entries(ZERO).map(([k, z]) => [k, Array.isArray(z) ? z.map((v, i) => p[k]?.[i] ?? v) : p[k] ?? z]));
  let cour = complet(POSES[e.pose]), vit = 0, saut = 0, vSaut = 0, echelle = 1, dernier = 0, debut = 0, visible = true, lent = 0, n = 0, s;
  const mix = (a, b, k) => Array.isArray(a) ? a.map((v, i) => v + (b[i] - v) * k) : a + (b - a) * k;

  document.querySelectorAll('[data-k]').forEach(b => b.addEventListener('click', () => {
    const { k, v } = b.dataset; e[k] = v; if (k === 'pose') { e.visage = HUMEUR[v]; if (!calme) vSaut = 7; } if (k === 'visage') e.parler = false; if (k === 'lieu') { e.zoom = 1; e.haut = 0; }
    marque(); if (calme) demande();
  }));
  $('#parler').addEventListener('click', () => { e.parler = !e.parler; if (e.parler) e.visage = 'parle'; marque(); demande(); });
  $('#face').addEventListener('click', () => { e.tourne = Math.round(e.tourne / 6.28318) * 6.28318; vit = 0; e.haut = 0; e.zoom = 1; e.recentre = 1; demande(); });
  function marque() { document.querySelectorAll('[data-k]').forEach(b => b.setAttribute('aria-pressed', String(e[b.dataset.k] === b.dataset.v))); $('#parler').setAttribute('aria-pressed', String(e.parler)); }

  // Tourner (un doigt, gauche-droite), monter la caméra (haut-bas à la souris), zoomer (deux doigts ou Ctrl + molette)
  const doigts = new Map(); let ecart = 0;
  canvas.addEventListener('pointerdown', ev => { canvas.setPointerCapture(ev.pointerId); doigts.set(ev.pointerId, [ev.clientX, ev.clientY]); vit = 0; $('#aide').hidden = true; });
  canvas.addEventListener('pointermove', ev => {
    const a = doigts.get(ev.pointerId); if (!a) return; const dx = ev.clientX - a[0], dy = ev.clientY - a[1]; doigts.set(ev.pointerId, [ev.clientX, ev.clientY]);
    if (doigts.size === 2) { const [p, q] = [...doigts.values()], d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (ecart) e.zoom = Math.max(.8, Math.min(2.4, e.zoom * d / ecart)); ecart = d; } else { e.tourne += dx * .011; vit = Math.max(-.12, Math.min(.12, dx * .011)); if (ev.pointerType === 'mouse') e.haut = Math.max(-.1, Math.min(.7, e.haut + dy * .004)); }
    demande();
  });
  const fin = ev => { doigts.delete(ev.pointerId); ecart = 0; }; canvas.addEventListener('pointerup', fin); canvas.addEventListener('pointercancel', fin);
  canvas.addEventListener('wheel', ev => { if (!ev.ctrlKey) return; ev.preventDefault(); e.zoom = Math.max(.8, Math.min(2.4, e.zoom * Math.exp(-ev.deltaY * .01))); demande(); }, { passive: false });
  canvas.addEventListener('keydown', ev => { const d = { ArrowLeft: -.2, ArrowRight: .2 }[ev.key]; if (d) { e.tourne += d; ev.preventDefault(); demande(); } });

  let prevu = 0; const demande = () => { if (!prevu && s) prevu = requestAnimationFrame(dessine); };
  function dessine(ms) {
    prevu = 0; if (!visible || document.hidden) return; const dt = Math.min(.05, (ms - dernier) / 1000 || .016); dernier = ms; const t = calme ? 0 : (ms - debut) / 1000;
    const r = cadre.getBoundingClientRect(), px = Math.min(devicePixelRatio || 1, 2, 1500 / r.height) * echelle; s.taille(Math.max(2, Math.round(r.width * px)), Math.max(2, Math.round(r.height * px)));
    const but = complet(POSES[e.pose]), k = calme ? 1 : 1 - Math.exp(-dt * 11); for (const c in cour) cour[c] = mix(cour[c], but[c], k);
    if (!doigts.size) { e.tourne += vit; vit *= Math.exp(-dt * 8); }
    vSaut -= 34 * dt; saut += vSaut * dt; if (saut < 0) { saut = 0; vSaut = 0; }
    const p = structuredClone(cour), son = e.parler ? Math.abs(Math.sin(t * 9.5) * Math.sin(t * 3.7 + 1)) : 0;
    if (!calme) { p.squash += .012 * Math.sin(t * 2.4) - Math.min(.05, saut * .05); p.tilt += .03 * Math.sin(t * 1.3); p.nod += .02 * Math.sin(t * 2.4 + 1) - son * .05; if (e.pose === 'coucou') p.right[2] += .28 * Math.sin(t * 7); if (e.pose === 'fete') { p.right[0] += .12 * Math.sin(t * 8); p.left[0] += .12 * Math.sin(t * 8); } if (e.parler) { p.right[1] += .2 * Math.sin(t * 4); p.left[1] += .2 * Math.sin(t * 4 + 1.5); } }
    const c = t % 3.7; s.image({ lieu: e.lieu, trait: +e.trait, pose: p, visage: e.visage, parle: e.parler ? .15 + son * .95 : .75, cligne: c < .14 ? Math.sin(c / .14 * Math.PI) : 0, t, tourne: e.tourne, haut: e.haut, zoom: e.zoom, saut, meches: calme ? 0 : 1 });
    // Sur un appareil lent, on baisse la finesse pour garder le mouvement fluide.
    if (++n > 20) { lent = lent * .92 + (dt > .028 ? .08 : 0); if (lent > .6 && echelle > .45) { echelle *= .82; lent = 0; n = 0; } }
    if (!calme || doigts.size || Math.abs(vit) > .001) demande();
  }
  marque();
  creerScene(canvas, { base: './' }).then(x => { s = x; debut = performance.now(); $('#attente').hidden = true; new IntersectionObserver(l => { visible = l[0].isIntersecting; demande(); }).observe(cadre); new ResizeObserver(demande).observe(cadre); document.addEventListener('visibilitychange', demande); demande(); })
    .catch(() => { $('#attente').textContent = "La 3D ne démarre pas sur cet appareil. Les images fixes sont juste en dessous."; });
}
