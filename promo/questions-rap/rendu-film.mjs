// Fabrique les images d'une vidéo : node promo/questions-rap/rendu-film.mjs <dossier> [--film a|b] [--t 0,3.2,…] [--de i --a j] [--liste i,j,…] [--q 1] [--w 1080] [--nu] [--mini] [--camera]
//   --film : la vidéo (a par défaut ; film-b.js avec temps-b.json pour b) ; --t : des images fixes, une par temps (en secondes) ; --de / --a : une suite d'images numérotées (30 par seconde) ; --liste 12,13,40 : seulement ces images-là ; --mini : la miniature.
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
const q = +opt('--q', 1), w = +opt('--w', 1080), ts = opt('--t', ''), liste = opt('--liste', ''), de = +opt('--de', 0), a = +opt('--a', 0), film = opt('--film', 'a'), mini = drap('--mini'), relever = drap('--camera'), nu = drap('--nu') || mini, png = drap('--png'), sortie = path.resolve(A[0] || 'images'); fs.mkdirSync(sortie, { recursive: true });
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
  const r = await p.evaluate(() => { let c; film.sc.plan = o => { c = o.cam; }; const cameras = Array.from({ length: Math.round(film.duree * 30) }, (_, i) => { const t = i / 30; film.image(t, { nu: true }); const { pos, vise, fov, roulis = 0, decale } = c; return { k: film.plans.findIndex(p => t >= p.de && t < p.a), pos, vise, fov, roulis, decale }; }); return { plans: film.plans.map(p => [p.lieu, p.de, p.a]), cameras }; });
  fs.writeFileSync(path.join(sortie, 'camera.json'), JSON.stringify(r)); console.log(`${r.cameras.length} places de caméra relevées`); await b.close(); srv.close(); process.exit();
}
const t0 = Date.now(), ext = png ? 'png' : 'jpg'; let n = 0;
if (ts) for (const t of ts.split(',').map(Number)) { await une(t, `t${t.toFixed(2).padStart(5, '0')}.${ext}`); n++; } else for (const i of liste ? liste.split(',').map(Number) : Array.from({ length: a - de }, (_, k) => de + k)) { await une(i / 30, `${String(i).padStart(4, '0')}.${ext}`); n++; }
console.log(`${n} images, ${((Date.now() - t0) / n / 1000).toFixed(2)} s par image`); await b.close(); srv.close();
