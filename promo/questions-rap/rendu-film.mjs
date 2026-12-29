// Fabrique les images d'une vidéo : node promo/questions-rap/rendu-film.mjs <dossier> [--film a|b] [--t 0,3.2,…] [--de i --a j] [--liste i,j,…] [--q 1] [--w 1080] [--nu] [--mini] [--camera] [--place 3]
//   --film : la vidéo (a par défaut ; film-b.js avec temps-b.json pour b) ; --t : des images fixes, une par temps (en secondes) ; --de / --a : une suite d'images numérotées (30 par seconde) ; --liste 12,13,40 : seulement ces images-là ; --mini : la miniature.
//   --place n : ne dessine rien, relève toutes les n images où tombent à l'écran les yeux des personnages et chaque texte, dans place.json, pour verifs/place.py (avec --t ou --de / --a : seulement ces moments-là).
//   --camera : ne dessine rien, relève la place de la caméra à chaque image dans camera.json (10 s), pour verifs/camera.py.
// Aucun crédit : tout est calculé ici. Il faut les paquets de tools/mascotte3d (npm install), Playwright avec Chromium,
// et les images du snippet montré dans le passage Stalak, dans /tmp/film/snippet (f0000.jpg à f0449.jpg) :
//   ffmpeg -i /mnt/project-files/exemples-stalak/stalak-v3-916.mp4 -vf scale=608:1080 -start_number 0 -q:v 2 /tmp/film/snippet/f%04d.jpg
// Les films a et b, déjà postés, gardent celui de fflex (/tmp/film/flexx, 381 images en 404 x 720).
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const ici = import.meta.dirname, R = path.join(ici, '../..'), M3 = path.join(R, 'tools/mascotte3d'), req = createRequire(path.join(M3, 'package.json'));
const esbuild = req('esbuild'), { chromium } = createRequire(import.meta.url)('playwright');
const A = process.argv.slice(2), opt = (n, d) => { const i = A.indexOf(n); return i < 0 ? d : A.splice(i, 2)[1]; }, drap = n => { const i = A.indexOf(n); if (i < 0) return false; A.splice(i, 1); return true; };
const q = +opt('--q', 1), w = +opt('--w', 1080), ts = opt('--t', ''), liste = opt('--liste', ''), de = +opt('--de', 0), a = +opt('--a', 0), film = opt('--film', 'a'), mini = drap('--mini'), relever = drap('--camera'), place = +opt('--place', 0), nu = drap('--nu') || mini, png = drap('--png'), sortie = path.resolve(A[0] || 'images'); fs.mkdirSync(sortie, { recursive: true });
const js = (await esbuild.build({ stdin: { contents: `import { creerFilm } from './film-${film}.js'; window.creer = creerFilm;`, resolveDir: ici }, bundle: true, write: false, format: 'iife', nodePaths: [path.join(M3, 'node_modules')], logLevel: 'error' })).outputFiles[0].text;
const html = `<!doctype html><meta charset="utf-8"><script>${js.replaceAll('</script', '<\\/script')}</script>`, T = fs.readFileSync(path.join(ici, `temps-${film}.json`), 'utf8');
const types = { '.png': 'image/png', '.jpg': 'image/jpeg', '.json': 'application/json', '.ttf': 'font/ttf' }, racines = { polices: path.join(R, 'public/fonts'), flexx: '/tmp/film/flexx', snippet: '/tmp/film/snippet', marque: path.join(R, 'docs/marque/logo'), assets: path.join(M3, 'assets') };
const srv = http.createServer((r, s) => { const u = decodeURIComponent(r.url.split('?')[0]); if (u === '/') { s.writeHead(200, { 'content-type': 'text/html' }); return s.end(html); } const [, d, ...f] = u.split('/'), c = racines[d] && path.join(racines[d], path.normalize('/' + f.join('/'))); if (!c || !fs.existsSync(c)) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'content-type': types[path.extname(c)] || 'application/octet-stream' }); fs.createReadStream(c).pipe(s); }).listen(0, '127.0.0.1');
await new Promise(ok => srv.once('listening', ok));
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage();
p.on('pageerror', e => { console.error('ERREUR', e.message); process.exitCode = 1; }); p.on('console', m => { const t = m.text(); if (['error', 'warning', 'log'].includes(m.type()) && !/GPU stall|GL Driver/.test(t)) console.error(t.slice(0, 600)); });
await p.goto(`http://127.0.0.1:${srv.address().port}/`); await p.evaluate(async ([T, q]) => { window.film = await creer({ base: '/', T, q }); }, [JSON.parse(T), q]);
const une = async (t, nom) => { const u = await p.evaluate(async ([t, w, nu, png, mini]) => { let c = await film.image(t, { nu, miniature: mini }); if (film.attend) { while (await film.attend()) c = await film.image(t, { nu, miniature: mini }); } if (w !== 1080) { const k = document.createElement('canvas'); k.width = w; k.height = Math.round(w * 16 / 9); const x = k.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(c, 0, 0, k.width, k.height); c = k; } return png ? c.toDataURL('image/png') : c.toDataURL('image/jpeg', .94); }, [t, w, nu, png, mini]); fs.writeFileSync(path.join(sortie, nom), Buffer.from(u.split(',')[1], 'base64')); };
if (relever) {
  const r = await p.evaluate(() => { let c; film.sc.plan = o => { c = o.cam; }; const cameras = Array.from({ length: Math.round(film.duree * 30) }, (_, i) => { const t = i / 30, u = (t % film.duree + film.duree) % film.duree; /* le même arrondi que image() */ film.image(t, { nu: true }); const { pos, vise, fov, roulis = 0, decale } = c; return { k: film.plans.findIndex(p => u >= p.de && u < p.a), pos, vise, fov, roulis, decale }; }); return { plans: film.plans.map(p => [p.lieu, p.de, p.a]), cameras }; });
  fs.writeFileSync(path.join(sortie, 'camera.json'), JSON.stringify(r)); console.log(`${r.cameras.length} places de caméra relevées`); await b.close(); srv.close(); process.exit();
}
if (place) {
  const n = +(await p.evaluate(() => film.duree * 30)).toFixed(0), l = ts ? ts.split(',').map(Number) : Array.from({ length: Math.ceil(((a || n) - de) / place) }, (_, k) => (de + k * place) / 30);
  const r = await p.evaluate(l => {
    const sc = film.sc, cam = sc.cam, V3 = cam.position.constructor, QUI = { 1.94: 'mascotte', 1.65: 'artiste', .24: 'Puddle', 1.78: 'Twenty', 2.35: 'label' }, vu = o => { for (let q = o; q; q = q.parent) if (!q.visible) return false; return true; }, ecran = v => { const q = v.clone().project(cam); return [(q.x + 1) * 540, (1 - q.y) * 960]; }, coins = new WeakMap();
    let plat = null; const F = CanvasRenderingContext2D.prototype.fillText; CanvasRenderingContext2D.prototype.fillText = function (s, X, Y, ...z) { if (plat && this.canvas.width === 1080 && this.canvas.height === 1920 && this.globalAlpha > .5) { const m = this.getTransform(), L = this.measureText(s).width, h = +(/([\d.]+)px/.exec(this.font)?.[1] ?? 0) * .72, g = this.textAlign === 'center' ? -L / 2 : this.textAlign === 'right' ? -L : 0; plat.push([s, m.a * (X + g) + m.e, m.a * (X + g + L) + m.e, m.d * (Y - h / 2) + m.f, m.d * (Y + h / 2) + m.f]); } return F.call(this, s, X, Y, ...z); };
    sc.encre.render = () => {};
    return { plans: film.plans.map(p => [p.lieu, p.de, p.a]), images: l.map(t => {
      plat = []; film.image(t); const k = film.plans.findIndex(p => t >= p.de - 1e-6 && t < p.a - 1e-6), S = sc.lieu(film.plans[Math.max(0, k)].lieu).S, yeux = [], mots = []; S.updateMatrixWorld(true);
      S.traverse(o => {
        const y = o.userData.yeux; if (y && vu(o)) { const P = o.localToWorld(new V3(...y)), e = ecran(P), f = ecran(o.localToWorld(new V3(y[0], y[1] + 1, y[2]))); yeux.push([QUI[y[1]] ?? '?', ...e, Math.hypot(f[0] - e[0], f[1] - e[1]), ...P.toArray()]); }
        if (o.userData.mot && vu(o)) { let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; o.traverse(m => { if (!m.isMesh || !m.visible) return; let c = coins.get(m.geometry); if (!c) { m.geometry.computeBoundingBox(); const { min: a, max: b } = m.geometry.boundingBox; coins.set(m.geometry, c = [a.x, b.x].flatMap(x => [a.y, b.y].flatMap(y => [a.z, b.z].map(z => new V3(x, y, z))))); } for (const v of c) { const [x, y] = ecran(v.clone().applyMatrix4(m.matrixWorld)); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } }); if (x1 > 0 && x0 < 1080 && y1 > 0 && y0 < 1920) mots.push([o.userData.mot, x0, x1, y0, y1]); }
      });
      return { t, k, yeux, mots, plat };
    }) };
  }, l);
  fs.writeFileSync(path.join(sortie, 'place.json'), JSON.stringify(r)); console.log(`${r.images.length} moments relevés`); await b.close(); srv.close(); process.exit();
}
const t0 = Date.now(), ext = png ? 'png' : 'jpg'; let n = 0;
if (ts) for (const t of ts.split(',').map(Number)) { await une(t, `t${t.toFixed(2).padStart(5, '0')}.${ext}`); n++; } else for (const i of liste ? liste.split(',').map(Number) : Array.from({ length: a - de }, (_, k) => de + k)) { await une(i / 30, `${String(i).padStart(4, '0')}.${ext}`); n++; }
console.log(`${n} images, ${((Date.now() - t0) / n / 1000).toFixed(2)} s par image`); await b.close(); srv.close();
