// The mock-up, from site_src/maquette/ to public/maquette/: node tools/publier-maquette.mjs
// Its styles and its programs are put inside the page. 29/12, 17 h 42, the owner: « j'appuie tout en bas sur terminer, ça fait rien. Ça freeze ». His browser had the new page with the
// program of the version before (the files have no version in their names, and Cloudflare serves both for a few minutes): the old button looked for a block that is no longer there.
// In one file, a page and its program are always of the same version. The separate files are still copied: a page opened before this change asks for them.
import { readFileSync, writeFileSync, cpSync, readdirSync, statSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), src = path.join(root, 'site_src/maquette'), out = path.join(root, 'public/maquette');
const read = f => readFileSync(path.join(src, f), 'utf8'), stop = why => { console.error('NOT PUBLISHED: ' + why); process.exit(1); };
let html = read('index.html'); const inside = [];
// a file of the mock-up itself has no slash at its start; /fonts and /vendor are the site's
html = html.replace(/<link rel="preload" as="script" href="(?!\/)[^"]+">/g, '');
html = html.replace(/<link rel="stylesheet" href="(?!\/)([^"]+)">/g, (_, f) => { const c = read(f); if (/<\/style/i.test(c)) stop(f + ' holds </style'); inside.push(f); return `<style>/* ${f} */\n${c.trim()}\n</style>`; });
html = html.replace(/<script src="(?!\/)([^"]+)"><\/script>/g, (_, f) => { const c = read(f), r = spawnSync(process.execPath, ['--check', path.join(src, f)], { encoding: 'utf8' }); if (r.status) stop(f + '\n' + r.stderr); if (/<\/script|<!--/i.test(c)) stop(f + ' holds </script or <!--'); inside.push(f); return `<script>${c.trim()}\n//# sourceURL=${f}\n</script>`; });
const left = html.match(/(?:src|href)="(?!\/|data:|a\/|#|https?:)[^"]+\.(?:js|css)"/g); if (left) stop('still outside the page: ' + left.join(', '));
const files = readdirSync(src, { recursive: true }).filter(f => statSync(path.join(src, f)).isFile()), own = files.filter(f => /^[^/]+\.(js|css)$/.test(f)), missing = own.filter(f => !inside.includes(f)); if (missing.length) stop('not in the page: ' + missing.join(', '));
cpSync(src, out, { recursive: true }); writeFileSync(path.join(out, 'index.html'), html);
const other = files.filter(f => f !== 'index.html' && !readFileSync(path.join(src, f)).equals(readFileSync(path.join(out, f)))); if (other.length) stop('copy differs: ' + other.join(', '));
console.log(`ok, ${inside.length} files inside the page (${inside.join(', ')}), ${Math.round(Buffer.byteLength(html) / 1024)} KB, ${files.length} files copied`);
