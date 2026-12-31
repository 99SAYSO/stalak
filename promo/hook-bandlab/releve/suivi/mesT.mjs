import { chromium } from 'playwright'; import fs from 'fs';
const b = await chromium.launch(), p = await b.newPage(); const F = fs.readdirSync('assets').filter(f => /archivo/i.test(f)); console.log(F.join(' '));
await b.close();
