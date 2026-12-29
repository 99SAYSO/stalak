// Fabrique les images fixes : node promo/questions-rap/rendu.mjs <dossier de sortie> [numéros] [--q 1.5] [--plus '{"1":{…}}']
// Aucun crédit : tout est calculé ici. Il faut les paquets de tools/mascotte3d (npm install) et Playwright avec Chromium.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const ici = import.meta.dirname, M3 = path.join(ici, '../../tools/mascotte3d'), req = createRequire(path.join(M3, 'package.json'));
const esbuild = req('esbuild'), { chromium } = createRequire(import.meta.url)('playwright');
const A = process.argv.slice(2), opt = n => { const i = A.indexOf(n); return i < 0 ? null : A.splice(i, 2)[1]; }, q = +(opt('--q') || 1.5), plus = JSON.parse(opt('--plus') || '{}'), sortie = path.resolve(A.shift() || 'images'), quoi = A.length ? A.map(Number) : [1, 2, 3];
fs.mkdirSync(sortie, { recursive: true });
const js = (await esbuild.build({ stdin: { contents: `import { creerPremieres, W, H } from './premieres.js'; window.W = W; window.H = H; window.creer = creerPremieres;`, resolveDir: ici }, bundle: true, write: false, format: 'iife', nodePaths: [path.join(M3, 'node_modules')], logLevel: 'error' })).outputFiles[0].text;
const html = `<!doctype html><meta charset="utf-8"><script>${js.replaceAll('</script', '<\\/script')}</script><script>creer({ base: '' }).then(f => { window.film = f; window.pret = true; });</script>`;
const T = { '.png': 'image/png', '.jpg': 'image/jpeg', '.json': 'application/json' };
const srv = http.createServer((r, s) => { const u = decodeURIComponent(r.url.split('?')[0]); if (u === '/') { s.writeHead(200, { 'content-type': 'text/html' }); return s.end(html); } const f = path.join(M3, path.normalize(u)); if (!f.startsWith(M3) || !fs.existsSync(f)) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'content-type': T[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(s); }).listen(0, '127.0.0.1');
await new Promise(ok => srv.once('listening', ok));
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage();
p.on('pageerror', e => { console.error(e.message); process.exitCode = 1; }); p.on('console', m => { if (['error', 'warning'].includes(m.type())) console.error(m.text().slice(0, 400)); });
await p.goto(`http://127.0.0.1:${srv.address().port}/`); await p.waitForFunction('window.pret', null, { timeout: 60000 });
for (const n of quoi) {
  const t0 = Date.now(), u = await p.evaluate(([n, q, plus]) => { film.taille(W * q, H * q); const c = film.image(n, plus), k = document.createElement('canvas'); k.width = W; k.height = H; const x = k.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(c, 0, 0, W, H); return k.toDataURL('image/png'); }, [n, q, plus[n] || {}]);
  fs.writeFileSync(path.join(sortie, `premiere-${n}.png`), Buffer.from(u.split(',')[1], 'base64')); console.log(`premiere-${n}.png`, Date.now() - t0, 'ms');
}
await b.close(); srv.close();
