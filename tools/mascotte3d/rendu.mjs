// Fabrique les images fixes (planche de la mascotte, décors) dans images/. Usage : npm install && npm run build && npm run images
// Il faut Playwright avec Chromium. Aucun crédit : tout est calculé ici.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const ici = import.meta.dirname, sortie = path.join(ici, 'images'); fs.mkdirSync(sortie, { recursive: true });
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.jpg': 'image/jpeg' };
const srv = http.createServer((q, r) => { const f = path.join(ici, path.normalize(decodeURIComponent(q.url.split('?')[0]))); if (!f.startsWith(ici) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(0, '127.0.0.1');
await new Promise(ok => srv.once('listening', ok));

const D = { w: 1080, h: 1920, t: 3 }, P = { w: 520, h: 760, vise: [0, 5.9, 0], zoom: 1.13 }, E = { w: 520, h: 520, zoom: 2.35, vise: [0, 7.75, 0] };
const LISTE = {
  'decor-1-igloo-studio': { ...D, lieu: 'iglooStudio', pose: 'explique', visage: 'crie' },
  'decor-2-banquise': { ...D, lieu: 'banquise', pose: 'fete', visage: 'parle' },
  'decor-3-montagne': { ...D, lieu: 'montagne', pose: 'coucou', visage: 'rire' },
};
['face:0', 'trois-quarts:.7', 'profil:1.571', 'dos:3.1416'].forEach(v => { const [n, a] = v.split(':'); LISTE['vue-' + n] = { ...P, tourne: +a, visage: 'malicieux' }; });
for (const n of ['malicieux', 'fier', 'neutre', 'parle', 'crie', 'rire', 'surpris', 'colere', 'triste', 'clin']) LISTE['visage-' + n] = { ...E, visage: n };
const HUMEUR = { debout: 'fier', coucou: 'malicieux', pointe: 'parle', fete: 'rire', croise: 'neutre', explique: 'parle' };
for (const n in HUMEUR) LISTE['pose-' + n] = { ...P, pose: n, visage: HUMEUR[n], zoom: 1.12 };
LISTE['style-dessin'] = { ...P, w: 760, h: 1000, tourne: .35, visage: 'malicieux', pose: 'coucou', zoom: 1.12 };
LISTE['style-figurine'] = { ...LISTE['style-dessin'], style: 'figurine' };

for (const [n, trait] of [['avant', .072], ['b', .108]]) { LISTE['trait-' + n] = { ...P, w: 760, h: 1000, tourne: .35, visage: 'malicieux', pose: 'coucou', zoom: 1.12, trait }; LISTE['decortrait-' + n] = { ...D, w: 760, h: 1350, lieu: 'iglooStudio', pose: 'explique', visage: 'crie', trait }; }

const seul = process.argv.slice(2), b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await b.newPage(); p.on('pageerror', e => { console.error(e.message); process.exitCode = 1; });
await p.goto(`http://127.0.0.1:${srv.address().port}/rendu.html`); await p.waitForFunction('window.pret', null, { timeout: 60000 });
for (const [n, o] of Object.entries(LISTE)) { if (seul.length && !seul.some(s => n.startsWith(s))) continue; const u = await p.evaluate(o => window.rendu(o), o); fs.writeFileSync(path.join(sortie, n + '.png'), Buffer.from(u.split(',')[1], 'base64')); console.log(n); }
await b.close(); srv.close();
