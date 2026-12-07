// Builds functions/_lib/admin-demo-data.js: MADE-UP figures for the demo of the owner's dashboard shown on branch previews
// (https://<branch>.stalak-site.pages.dev/admin-demo/). The real dashboard code (admin.js) runs on a fake database filled by
// tests/fixtures/dashboard-seed.mjs, so the demo has exactly the shape of the real answers. No real data is ever involved.
// Run: node tools/admin_demo_data.mjs   (again only if the dashboard's data changes)
import { writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createD1 } from '../tests/backend/fake-d1.mjs';
import { seedDashboard } from '../tests/fixtures/dashboard-seed.mjs';
import { stats, home, signupList, hourly, videosPerPerson } from '../functions/_lib/admin.js';
import { paidTests } from '../functions/_lib/paidtest.js';
import { trialStats } from '../functions/_lib/trialstats.js';
import { seedTrials } from '../tests/fixtures/trials-seed.mjs';
import { seedActivation } from '../tests/fixtures/activation-seed.mjs';
import { stepsStats } from '../functions/_lib/activation.js';
import { heardStats } from '../functions/_lib/heard.js';
import { cancelStats } from '../functions/_lib/trialmail.js';
import { seedCancels } from '../tests/fixtures/cancels-seed.mjs';
import { dropStats } from '../functions/_lib/badges.js';
import { seedDrops } from '../tests/fixtures/drops-seed.mjs';
import { ga4Report, ga4Live } from '../functions/_lib/ga4.js';
import { clarityDaily, clarityView } from '../functions/_lib/clarity.js';
import { fakeAnalyticsFetch } from '../tests/fixtures/analytics-fake.mjs';
import { languages } from '../functions/_lib/admin.js';
import { abandoned } from '../functions/_lib/abandoned.js';
import { dash2, readFilters } from '../functions/_lib/dash2.js';
import { partnerStats } from '../functions/_lib/partners.js';
import { payoutsView } from '../functions/_lib/payouts.js';
import { projectsView } from '../functions/_lib/projects.js';
import { fakePaddleTransactions } from '../tests/fixtures/paddle-abandoned-fake.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const env = { DB: createD1(join(root, 'migrations')), PADDLE_ENV: 'production', APP_ORIGIN: 'https://stalak.app', EMAIL_DAILY_MAX: '1000',
  TELEGRAM_BOT_TOKEN: '12345:' + 'demo'.repeat(9) };
const now = Date.now();
seedDashboard(env, { now });
env.DB.raw.prepare("INSERT INTO admin_state (key, value, updated_at) VALUES ('telegram_chat', '1', 0), ('telegram_name', 'Démo', 0)").run();
const scrub = (o) => JSON.parse(JSON.stringify(o).replace(/fan\d+_\d+@example\.com/g, (m) => m.replace('@example.com', '@demo.stalak')));
const out = { generatedAt: new Date(now).toISOString(), stats: {}, home: scrub(await home(env, now)), signups: [] };
for (const [k, d] of [['7', 7], ['30', 30], ['90', 90], ['all', 45]]) out.stats[k] = scrub(await stats(env, d, now));
out.videos = { 7: await videosPerPerson(env, '7', now), 30: await videosPerPerson(env, '30', now) };
out.hours = {};
for (const per of ['today', '7', '30']) for (const tz of ['paris', 'ny']) out.hours[per + '_' + tz] = await hourly(env, per, tz, now);
let before = null;
for (let i = 0; i < 3; i++) { const p = await signupList(env, before, 40, now); out.signups.push(scrub(p)); before = p.more; if (!before) break; }
// « Clarity et Google Analytics » (24/11): the real code (ga4.js, clarity.js) on made-up answers (tests/fixtures/analytics-fake.mjs)
{
  const kp = await crypto.subtle.generateKey({ name: 'RSASSA-PKCS1-v1_5', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' }, true, ['sign']);
  const pemKey = '-----BEGIN PRIVATE KEY-----\n' + Buffer.from(await crypto.subtle.exportKey('pkcs8', kp.privateKey)).toString('base64') + '\n-----END PRIVATE KEY-----\n';
  const aenv = { ...env, GA4_PROPERTY_ID: '565628578', CLARITY_PROJECT_ID: 'zic7crm0mc', CLARITY_API_TOKEN: 'demo-token-not-real',
    GA4_SA_KEY: JSON.stringify({ client_email: 'demo@demo.iam.gserviceaccount.com', private_key: pemKey }) };
  const realFetch = globalThis.fetch, fake = fakeAnalyticsFetch();
  globalThis.fetch = async (u, i) => (await fake(u, i)) || new Response('', { status: 599 });
  for (let k = 13; k >= 0; k--) {
    if (k) { await clarityDaily(aenv, now - k * 864e5); continue; }
    await clarityDaily(aenv, now);
  }
  const visits = { 1: 260, 7: 1720, 30: 7020 };
  out.analytics = {};
  for (const d of [1, 7, 30]) out.analytics[d] = { days: d, ga4: await ga4Report(aenv, d, now), clarity: await clarityView(aenv, now), visits: visits[d] };
  out.analyticsLive = await ga4Live(aenv, now);
  globalThis.fetch = realFetch;
}
// « Langue des visiteurs et des abonnés » and « Paiements abandonnés » (25/11): the real code, made-up Paddle answers
out.languages = await languages(env, now);
{
  const penv = { ...env, PADDLE_API_KEY: 'demo_not_real', PADDLE_PRICE_PRO_MONTH: 'pri_pro_m', PADDLE_PRICE_PRO_YEAR: 'pri_pro_y', PADDLE_PRICE_PRO_MONTH_TRIAL: 'pri_pro_m_t', PADDLE_PRICE_PRO_OFFER1: 'pri_of1', PADDLE_PRICE_CREATOR_MONTH: 'pri_cr_m' };
  const realFetch = globalThis.fetch, fake = fakePaddleTransactions(now);
  globalThis.fetch = async (u, i) => (await fake(u, i)) || new Response('{}', { status: 599 });
  out.abandoned = { 7: await abandoned(penv, 7, now), 30: await abandoned(penv, 30, now) };
  globalThis.fetch = realFetch;
}
// « Test payant » (25/11): 2 made-up links, their funnel counters and payments
{
  const db = env.DB.raw, d0 = new Date(now - 6 * 864e5).toISOString().slice(0, 10);
  db.prepare("INSERT INTO paid_tests (ref, label, spent_cents, started_on, updated_at) VALUES ('ttads', 'Publicités TikTok US', 4200, ?, ?), ('inf-demo', '@influenceur_demo', 3000, ?, ?)").run(d0, now, d0, now);
  const b = db.prepare('INSERT INTO daily_counts (day, name, n) VALUES (?, ?, ?) ON CONFLICT(day, name) DO UPDATE SET n = n + excluded.n');
  for (let k = 0; k < 6; k++) {
    const d = new Date(now - k * 864e5).toISOString().slice(0, 10);
    for (const [step, a, c] of [['visit', 61, 17], ['export_ok', 14, 5], ['plans_open', 6, 2], ['checkout_open', 2, 1]]) { b.run(d, 'fs:' + step + ':ref:ttads', Math.max(0, a - k * (step === 'visit' ? 6 : 1))); b.run(d, 'fs:' + step + ':ref:inf-demo', c); }
  }
  const pay = db.prepare("INSERT INTO payments (id, env, user_id, origin, currency, total, tax, billed_at, created_at, source, subscription_id) VALUES (?, 'production', NULL, 'web', 'USD', ?, 0, ?, ?, ?, ?)");
  pay.run('txn_demo_pt1', 799, now - 2 * 864e5, now, 'ref:ttads', 'sub_demo_1'); pay.run('txn_demo_pt2', 0, now - 864e5, now, 'ref:ttads', 'sub_demo_2');
  out.paidTests = await paidTests(env, now);
}
// « Essais Pro » (26/11): made-up trials (tests/fixtures/trials-seed.mjs), the real code
seedTrials(env.DB.raw, now, 'production');
out.trials = await trialStats({ ...env, PADDLE_ENV: 'production' }, now);
// « Pourquoi ils annulent » (2/12): made-up cancels and answers (tests/fixtures/cancels-seed.mjs), the real code, shown « on »
seedCancels(env.DB.raw, now, 'production');
out.cancels = await cancelStats({ ...env, PADDLE_ENV: 'production', TRIAL_EMAILS: '1' }, now);
// « Drops de badges » (2/12): made-up drops (tests/fixtures/drops-seed.mjs), the real code
seedDrops(env.DB.raw, now);
out.drops = await dropStats(env, now);
// « Du son au wow » and « Comment ils nous ont connus » (26/11): made-up steps and answers, the real code
seedActivation(env.DB.raw, now);
out.steps = {};
for (const d of [7, 30]) for (const dev of ['all', 'ios', 'android', 'desktop']) out.steps[d + ':' + dev] = await stepsStats(env, d, dev, now);
out.heard = await heardStats(env, now);
for (const [k, d] of [['7', 7], ['30', 30], ['90', 90], ['all', 45]]) out.stats[k] = scrub(await stats(env, d, now));
// « Exports qui plantent » (3/12): made and crashed exports per device and detail (made-up rates: long passages, big takes
// and iPhones crash more)
{
  const b = env.DB.raw.prepare('INSERT INTO daily_counts (day, name, n) VALUES (?, ?, ?) ON CONFLICT(day, name) DO UPDATE SET n = n + excluded.n');
  const P = { ios: [14, 0.16], android: [5, 0.12], desktop: [2, 0.05] };
  const D = { dur: [['d15', 0.6], ['d30', 0.9], ['d60', 1.2], ['dlong', 2]], res: [['r720', 0.5], ['r1080', 1], ['r4k', 2.4]], takes: [['k2', 0.8], ['k3', 1], ['k4p', 1.7]],
    mem: [['m2', 1.8], ['m4', 1.1], ['m8', 0.6], ['unk', 1.2]], path: [['wc', 0.8], ['wr', 1.1], ['rt', 1.6]], took: [['t10', 0.7], ['t30', 1], ['t60', 1.3], ['t180', 1.8]], fmt: [['916', 1], ['169', 1.3]] };
  for (let k = 0; k < 9; k++) {
    const d = new Date(now - k * 864e5).toISOString().slice(0, 10);
    for (const dev in P) {
      const [n, rate] = P[dev], ok = Math.round(n * (1 + (k % 3) / 3)), ko = Math.max(0, Math.round(ok * rate + ((k + dev.length) % 2)));
      b.run(d, 'ev_xo_' + dev + '_all', ok); b.run(d, 'ev_xk_' + dev + '_all', ko);
      for (const key in D) D[key].forEach(([v, w], i) => {
        if (dev !== 'ios' && v === 'unk') return;
        const share = 1 / D[key].length, o = Math.round(ok * share * (1 + ((i + k) % 2) * 0.3)), c = Math.round(ok * share * rate * w);
        b.run(d, 'ev_xo_' + dev + '_' + key + '_' + v, o); b.run(d, 'ev_xk_' + dev + '_' + key + '_' + v, c);
      });
    }
  }
}
// « Écran de montage » (3/12): plein écran et prises changées, depuis 2 jours
{
  const b = env.DB.raw.prepare('INSERT INTO daily_counts (day, name, n) VALUES (?, ?, ?) ON CONFLICT(day, name) DO UPDATE SET n = n + excluded.n');
  for (let k = 0; k < 2; k++) { const d = new Date(now - k * 864e5).toISOString().slice(0, 10); b.run(d, 'ev_edit_fullscreen', 31 - k * 9); b.run(d, 'ev_cut_take_pick', 17 - k * 5); }
}
// « Tableau de bord v2 » (3/12): the steps of the made-up visits (each visit goes a bit further or stops, the same at each run),
// the page versions and the A/B counters, then the real code (dash2.js) for each period of the page
{
  const db = env.DB.raw, ins = db.prepare('INSERT OR IGNORE INTO step_visits (day, vid, step) VALUES (?, ?, ?)');
  const b = db.prepare('INSERT INTO daily_counts (day, name, n) VALUES (?, ?, ?) ON CONFLICT(day, name) DO UPDATE SET n = n + excluded.n');
  const CHAIN = [['home_view', 1], ['home_song', 0.34], ['step_song', 0.7], ['step_take1', 0.62], ['step_take3', 0.7], ['step_preview', 0.85], ['step_export_start', 0.75], ['step_export_ok', 0.88]];
  const vs = db.prepare("SELECT day, vid, device FROM visits WHERE vid LIKE 'seed_%'").all();
  let h = 11;
  for (const v of vs) {
    for (const [step, p] of CHAIN) {
      h = (h * 1103515245 + 12345) % 2147483648;
      const q = v.device === 'android' && step === 'step_export_ok' && v.day < '2026-12-02' ? p * 0.7 : p;
      if (h / 2147483648 > q) break;
      ins.run(v.day, v.vid, step);
      if (v.day >= '2026-12-02') b.run(v.day, 'ab:' + step + ':' + (Number(v.vid.split('_')[2]) % 2 ? 'a' : 'b'), 1);
    }
  }
  db.prepare("UPDATE visits SET av = CASE WHEN day >= '2026-12-02' THEN 'v6' ELSE NULL END WHERE vid LIKE 'seed_%'").run();
  out.v2 = {};
  for (const [k, n] of [['1', 1], ['7', 7], ['30', 30], ['all', 120]]) {
    const u = new URL('https://admin.stalak.app/api/admin/v2?from=' + new Date(now - (n - 1) * 864e5).toISOString().slice(0, 10));
    out.v2[k] = await dash2(env, readFilters(u, now), now);
  }
}
// « Partenaires » (3/12): some made-up accounts came by a Discord server's link or code, their payments with Paddle's earnings
{
  const db = env.DB.raw;
  db.prepare("UPDATE partners SET discount_id = 'dsc_01demo' || ref WHERE ref IN ('coa', 'ug808', 'umh')").run();
  const us = db.prepare('SELECT id FROM users ORDER BY created_at').all();
  const refs = ['coa', 'coa', 'umh', 'ug808', 'coa', 'nettspendhub', 'umh', 'coa', '12k'];
  us.forEach((x, i) => { if (i % 4 === 1) db.prepare('UPDATE users SET signup_source = ? WHERE id = ?').run('ref:' + refs[(i >> 2) % refs.length], x.id); });
  us.forEach((x, i) => { if (i % 11 === 3) db.prepare("UPDATE users SET partner_ref = 'coa', partner_code_at = 1 WHERE id = ?").run(x.id); });
  db.prepare('UPDATE payments SET earnings = CAST(total * 0.82 AS INTEGER) WHERE earnings IS NULL AND total > 0').run();
  const b = db.prepare('INSERT INTO daily_counts (day, name, n) VALUES (?, ?, ?) ON CONFLICT(day, name) DO UPDATE SET n = n + excluded.n');
  for (let k = 0; k < 5; k++) { const d = new Date(now - k * 864e5).toISOString().slice(0, 10);
    for (const [ref, v, e] of [['coa', 48, 9], ['umh', 21, 4], ['ug808', 13, 2], ['nettspendhub', 6, 1], ['12k', 30, 6]]) { b.run(d, 'fs:visit:ref:' + ref, Math.max(1, v - k * 3)); b.run(d, 'fs:export_ok:ref:' + ref, e); } }
  out.partners = scrub(await partnerStats({ ...env, PADDLE_ENV: 'production' }, now));
}
// « Mes versements » (5/12): what comes back (Paddle payout_totals, made up: the USD earnings, EUR × 1.08) and the payouts
// Paddle made on the 1st for each month over 100 $ (as its report would give them)
{
  const db = env.DB.raw, penv = { ...env, PADDLE_ENV: 'production' };
  db.prepare("UPDATE payments SET payout_earnings = CASE WHEN currency = 'USD' THEN earnings ELSE CAST(earnings * 1.08 AS INTEGER) END, payout_currency = 'USD' WHERE earnings IS NOT NULL").run();
  const v0 = await payoutsView(penv, now);
  for (const m of v0.months) {
    const p = m.payout;
    if (!p || !p.estimated || (p.status !== 'unconfirmed' && p.status !== 'planned') || p.created > now) continue;
    db.prepare("INSERT OR REPLACE INTO payouts (ref, env, created_at, period_start, period_end, currency, amount, movements, fetched_at) VALUES (?, 'production', ?, ?, ?, 'USD', ?, 3, ?)")
      .run('RA-' + m.month.replace('-', ''), p.created + 6 * 3600e3, Date.parse(m.month + '-01T00:00:00Z'), p.created, Math.round(p.amount * 100), now);
  }
  db.prepare("INSERT OR REPLACE INTO paddle_reports (id, env, status, created_at, done_at) VALUES ('sync:production', 'production', 'done', ?, ?)").run(now - 3600e3, now - 3600e3);
  db.prepare("INSERT OR REPLACE INTO paddle_reports (id, env, status, created_at, done_at) VALUES ('rep_demo', 'production', 'done', ?, ?)").run(now - 3600e3, now - 3600e3);
  out.payouts = scrub(await payoutsView(penv, now));
}
// « Suivi par projet » (7/12): made-up projects over 30 days, each going a bit less far (the real query on a fake base)
{
  const db = env.DB.raw, S = ['song', 'part', 'take1', 'take2', 'sync_done', 'preview', 'export_start', 'export_ok'], keep = [1, 0.78, 0.62, 0.5, 0.46, 0.41, 0.3, 0.26];
  const ip = db.prepare('INSERT INTO funnel_projects (pid, day, dev, av, at) VALUES (?, ?, ?, NULL, ?)'), is = db.prepare('INSERT INTO funnel_steps (pid, step, at) VALUES (?, ?, ?)');
  for (let k = 0; k < 30; k++) { const d = new Date(now - k * 864e5).toISOString().slice(0, 10), n = 18 + ((k * 7) % 11);
    for (let i = 0; i < n; i++) { const pid = `p_demo_${k}_${i}_000000000`, t = Date.parse(d + 'T12:00:00Z') + i * 60e3, r = ((i * 37 + k * 13) % 100) / 100;
      ip.run(pid, d, ['ios', 'android', 'desktop'][i % 3], t);
      S.forEach((s, j) => { if (r < keep[j]) is.run(pid, s, t + j * 30e3); }); } }
  out.projects = scrub(await projectsView(env, new URL('https://x/?days=30'), now));
}
const js = `// MADE-UP figures for the dashboard demo on previews (tools/admin_demo_data.mjs, ${out.generatedAt.slice(0, 10)}). Not real data.\nexport const DEMO_DATA = ${JSON.stringify(out)};\n`;
writeFileSync(join(root, 'functions/_lib/admin-demo-data.js'), js);
console.log('demo data', js.length, 'bytes');
