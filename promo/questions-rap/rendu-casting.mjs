// Fabrique les images de présentation des personnages : node promo/questions-rap/rendu-casting.mjs <dossier> [noms…] (sans nom : toutes).
// Aucun crédit : tout est calculé ici. Il faut les paquets de tools/mascotte3d (npm install) et Playwright avec Chromium.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const ici = import.meta.dirname, R = path.join(ici, '../..'), M3 = path.join(R, 'tools/mascotte3d'), esbuild = createRequire(path.join(M3, 'package.json'))('esbuild'), { chromium } = createRequire(import.meta.url)('playwright');
const args = process.argv.slice(2), iC = args.indexOf('--casting'), quel = iC < 0 ? '' : '-' + args.splice(iC, 2)[1], [sortie = 'images', ...quoi] = args; // --casting bandlab : casting-bandlab.js
 fs.mkdirSync(sortie, { recursive: true });
const js = (await esbuild.build({ stdin: { contents: `import { creer } from './casting${quel}.js'; window.creer = creer;`, resolveDir: ici }, bundle: true, write: false, format: 'iife', nodePaths: [path.join(M3, 'node_modules')], logLevel: 'error' })).outputFiles[0].text;
const types = { '.png': 'image/png', '.jpg': 'image/jpeg', '.json': 'application/json', '.ttf': 'font/ttf' }, racines = { assets: path.join(M3, 'assets'), polices: path.join(R, 'public/fonts'), sources: process.env.SOURCES || '/mnt/project-files/reel-fflex/sources' };
const srv = http.createServer((q, s) => { const u = decodeURIComponent(q.url.split('?')[0]); if (u === '/') { s.writeHead(200, { 'content-type': 'text/html' }); return s.end(`<!doctype html><meta charset="utf-8"><script>${js.replaceAll('</script', '<\\/script')}</script>`); } const [, d, ...f] = u.split('/'), c = racines[d] && path.join(racines[d], path.normalize('/' + f.join('/'))); if (!c || !fs.existsSync(c)) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'content-type': types[path.extname(c)] || 'application/octet-stream' }); fs.createReadStream(c).pipe(s); }).listen(0, '127.0.0.1');
await new Promise(ok => srv.once('listening', ok));
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage();
p.on('pageerror', e => { console.error('ERREUR', e.message); process.exitCode = 1; }); p.on('console', m => { const t = m.text(); if (!/GPU stall|GL Driver/.test(t)) console.error(t.slice(0, 500)); });
await p.goto(`http://127.0.0.1:${srv.address().port}/`); const noms = await p.evaluate(async () => { window.film = await creer({ base: '/' }); return Object.keys(film.images); });
for (const n of noms) { if (quoi.length && !quoi.some(q => n.startsWith(q))) continue; const u = await p.evaluate(async n => (await film.dessine(n)).toDataURL('image/png'), n); fs.writeFileSync(path.join(sortie, n + '.png'), Buffer.from(u.split(',')[1], 'base64')); console.log(n); }
await b.close(); srv.close();
