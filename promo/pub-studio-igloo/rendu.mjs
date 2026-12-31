// Calcule les images des deux pubs : node promo/pub-studio-igloo/rendu.mjs <dossier> --film 1|2 [--t 0,3.2] [--de i --a j] [--liste i,j]
// Il faut : npm install dans tools/mascotte3d, Playwright, et un dossier de travail (--w, /tmp/w par défaut) avec av/ et ap/ (les deux montages
// tirés de /mnt/project-files/montage-qui-voit/avant-apres.mp4), et d/ (les fonds et personnages détourés, /mnt/project-files/pubs-adaptees/sources).
// Il faut aussi sa vidéo du 29/12 (/mnt/project-files/exemples-stalak/stalak-v3-916.mp4) découpée en images dans le même dossier :
//   nv/ : ffmpeg -i stalak-v3-916.mp4 -start_number 0 -q:v 2 nv/%04d.jpg   (450 images, 1080 x 1920)
//   np/ : ffmpeg -start_number 0 -i nv/%04d.jpg -vf "crop=864:1536:108:384,scale=720:1280:flags=lanczos" -start_number 0 -q:v 2 np/%04d.jpg   (les mêmes, recadrées sur lui)
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const ici = import.meta.dirname, R = path.join(ici, '../..'), M3 = path.join(R, 'tools/mascotte3d'), esbuild = createRequire(path.join(M3, 'package.json'))('esbuild'), { chromium } = createRequire(import.meta.url)('playwright');
const A = process.argv.slice(2), opt = (n, d) => { const i = A.indexOf(n); return i < 0 ? d : A.splice(i, 2)[1]; };
const film = opt('--film', '1'), ts = opt('--t', ''), liste = opt('--liste', ''), de = +opt('--de', 0), a = +opt('--a', 0), W = opt('--w', '/tmp/w'), sortie = path.resolve(A[0]); fs.mkdirSync(sortie, { recursive: true });
const js = (await esbuild.build({ stdin: { contents: `import { creer } from './film-${film}.js'; window.creer = creer;`, resolveDir: ici }, bundle: true, write: false, format: 'iife', nodePaths: [path.join(M3, 'node_modules')], logLevel: 'error' })).outputFiles[0].text;
const html = `<!doctype html><meta charset="utf-8"><script>${js.replaceAll('</script', '<\\/script')}</script>`, types = { '.png': 'image/png', '.jpg': 'image/jpeg', '.json': 'application/json', '.ttf': 'font/ttf', '.svg': 'image/svg+xml', '.webp': 'image/webp' };
const racines = { polices: path.join(R, 'public/fonts'), marque: path.join(R, 'docs/marque/logo'), assets: path.join(M3, 'assets'), w: W, ici };
const srv = http.createServer((r, s) => { const u = decodeURIComponent(r.url.split('?')[0]); if (u === '/') { s.writeHead(200, { 'content-type': 'text/html' }); return s.end(html); } const [, d, ...f] = u.split('/'), c = racines[d] && path.join(racines[d], path.normalize('/' + f.join('/'))); if (!c || !fs.existsSync(c)) { console.error('absent', u); s.writeHead(404); return s.end(); } s.writeHead(200, { 'content-type': types[path.extname(c)] || 'application/octet-stream' }); fs.createReadStream(c).pipe(s); }).listen(0, '127.0.0.1');
await new Promise(ok => srv.once('listening', ok));
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage();
p.on('pageerror', e => { console.error('ERREUR', e.message); process.exitCode = 1; }); p.on('console', m => { const t = m.text(); if (['error', 'log'].includes(m.type()) && !/GL Driver/.test(t)) console.error(t.slice(0, 500)); });
await p.goto(`http://127.0.0.1:${srv.address().port}/`); await p.evaluate(async () => { window.film = await creer({ base: '/' }); });
const une = async (t, nom) => { const u = await p.evaluate(async t => (await film.image(t)).toDataURL('image/jpeg', .94), t); fs.writeFileSync(path.join(sortie, nom), Buffer.from(u.split(',')[1], 'base64')); };
const t0 = Date.now(); let n = 0;
if (ts) for (const t of ts.split(',').map(Number)) { await une(t, `t${t.toFixed(2).padStart(5, '0')}.jpg`); n++; } else for (const i of liste ? liste.split(',').map(Number) : Array.from({ length: a - de }, (_, k) => de + k)) { await une(i / 30, `${String(i).padStart(4, '0')}.jpg`); n++; }
console.log(`${n} images, ${((Date.now() - t0) / n / 1000).toFixed(2)} s par image`); await b.close(); srv.close();
