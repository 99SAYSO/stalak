// Comptes (3/12, tableau de bord v2, docs/handoff/compte-dashboard-v2.md): the figures of the new dashboard, from our own
// tables only (« nos chiffres sont la seule source pour compter »). GET /api/admin/v2?from&to&country&device&lang&source&tz
//
// Every figure about visitors can be cut by the filters (country, device, language, source), because each visit row carries
// them (visits) and the steps, videos are joined to it by the visit number (day, vid). Accounts, trials and payments are not
// tied to a visit (nothing about the person is kept with the visit): with a filter they come back as null (« non filtrable »).
// The version of a visit: visits.av (migration 0029, the VERSION file sent by the page), else the version live that day.
import { RELEASES, versionOf } from './releases.js';
import { payEnv } from './entitlements.js';
import { today } from './metrics.js';
import { HttpError } from './http.js';

export const START = '2026-10-31';                 // the first day of Stalak (v1)
const DAY = 864e5, MAX_DAYS = 120;
const ISO = /^\d{4}-\d{2}-\d{2}$/;
const STEP_KEYS = { home_view: 'home', home_song: 'song', step_song: 'loaded', step_take1: 'ed', step_take3: 'take3', step_preview: 'wow',
  step_export_start: 'exl', step_export_ok: 'ok' };
const COUNT_KEYS = { ev_plans_open: 'plans', ev_checkout_open: 'checkout', ev_export_start: 'exStart', ev_export_ok: 'exOk', ev_export_fail: 'exFail',
  ev_edit_fullscreen: 'full', ev_cut_take_pick: 'takePick' };   // 3/12: the editing screen (App)
const COUNT_FILTERED = new Set(['plans', 'checkout', 'exStart', 'exOk', 'exFail', 'full', 'takePick']);   // counters without a visit: null with a filter

// the version of a day, in SQL (constants only, from RELEASES): for the visits without av
const VER_SQL = (col) => 'CASE ' + RELEASES.filter((x) => x.d).slice().reverse().map((x) => `WHEN ${col} >= '${x.d}' THEN '${x.v}'`).join(' ') + ` ELSE '${RELEASES[0].v}' END`;

export function readFilters(url, now = Date.now()) {
  const p = (k) => (url.searchParams.get(k) || '').trim();
  const end = today(now);
  let to = ISO.test(p('to')) ? p('to') : end, from = ISO.test(p('from')) ? p('from') : today(now - 6 * DAY);
  if (to > end) to = end;
  if (from < START) from = START;
  if (from > to) from = to;
  const country = /^[A-Z]{2}$/.test(p('country')) ? p('country') : '';
  const device = ['ios', 'android', 'desktop'].includes(p('device')) ? p('device') : '';
  const lang = ['en', 'fr'].includes(p('lang')) ? p('lang') : '';
  const source = /^[a-z0-9._:-]{1,48}$/.test(p('source')) ? p('source') : '';
  const tz = p('tz') === 'ny' ? 'ny' : 'paris';
  return { from, to, country, device, lang, source, tz, filtered: !!(country || device || lang || source) };
}

// WHERE … for the visit rows (alias v), with its bound values starting at ?<at>
function visitWhere(f, at) {
  const w = [], b = [];
  const add = (sql, val) => { b.push(val); w.push(sql.replace('?', '?' + (at + b.length - 1))); };
  if (f.country) add('v.country = ?', f.country);
  if (f.device) add("COALESCE(v.device, 'desktop') = ?", f.device);
  if (f.lang) add('v.lang = ?', f.lang);
  if (f.source === 'direct') w.push('v.source IS NULL');
  else if (f.source) add('v.source = ?', f.source);
  return { sql: w.length ? ' AND ' + w.join(' AND ') : '', b };
}

async function hasAv(env) {
  try { await env.DB.prepare('SELECT av FROM visits LIMIT 0').all(); return true; } catch { return false; }
}

// local weekday (0 = Monday) and hour of a time, in Paris or New York
const fmt = { paris: 'Europe/Paris', ny: 'America/New_York' };
const DOW = { Mon: 0, Tue: 1, Wed: 2, Thu: 3, Fri: 4, Sat: 5, Sun: 6 };
function localDH(t, tz) {
  const parts = new Intl.DateTimeFormat('en-US', { timeZone: fmt[tz], weekday: 'short', hour: 'numeric', hourCycle: 'h23' }).formatToParts(new Date(t));
  const g = (k) => (parts.find((x) => x.type === k) || {}).value;
  return [DOW[g('weekday')] ?? 0, Number(g('hour')) % 24];
}

export async function dash2(env, f, now = Date.now()) {
  if (!env.DB) throw new HttpError(503, 'no_db', 'No database.');
  const end = today(now), first = (() => { const s = today(now - (MAX_DAYS - 1) * DAY); return s > START ? s : START; })();
  const av = await hasAv(env), verCol = av ? `COALESCE(v.av, ${VER_SQL('v.day')})` : VER_SQL('v.day');
  const W = visitWhere(f, 2), WR = visitWhere(f, 3);
  const q = (sql, ...b) => env.DB.prepare(sql).bind(...b);
  const pe = payEnv(env), firstMs = Date.parse(first + 'T00:00:00Z'), fromMs = Date.parse(f.from + 'T00:00:00Z'), toMs = Date.parse(f.to + 'T00:00:00Z') + DAY;
  const join = f.filtered ? 'JOIN visits v ON v.day = s.day AND v.vid = s.vid' : '';
  const joinC = f.filtered ? 'JOIN visits v ON v.day = c.day AND v.vid = c.vid' : '';
  const [visits, steps, videos, counts, signups, trials, pays, srcR, ctyR, devR, langR, verR, segSteps, heatR, crashR, wowR] = await env.DB.batch([
    q(`SELECT v.day AS d, COUNT(*) AS vis, SUM(v.came_back = 1) AS back FROM visits v WHERE v.day >= ?1${W.sql} GROUP BY v.day`, first, ...W.b),
    q(`SELECT s.day AS d, s.step, COUNT(*) AS n FROM step_visits s ${join} WHERE s.day >= ?1${W.sql} GROUP BY s.day, s.step`, first, ...W.b),
    q(`SELECT c.day AS d, SUM(c.n) AS n, COUNT(*) AS people FROM video_counts c ${joinC} WHERE c.day >= ?1 AND c.name = 'export_ok'${W.sql} GROUP BY c.day`, first, ...W.b),
    q(`SELECT day AS d, name, n FROM daily_counts WHERE day >= ?1 AND (name IN ('ev_plans_open', 'ev_checkout_open', 'ev_export_start', 'ev_export_ok', 'ev_export_fail', 'ev_edit_fullscreen', 'ev_cut_take_pick')
         OR name LIKE 'av:%' OR name LIKE 'ab:%')`, first),
    q("SELECT date(created_at / 1000, 'unixepoch') AS d, COUNT(*) AS n FROM users WHERE created_at >= ?1 GROUP BY d", firstMs),
    q("SELECT date(trial_started_at / 1000, 'unixepoch') AS d, COUNT(*) AS n FROM subscriptions WHERE env = ?1 AND trial_started_at >= ?2 AND COALESCE(trial_result, '') <> 'refused' GROUP BY d", pe, firstMs),
    q(`SELECT date(billed_at / 1000, 'unixepoch') AS d, SUM(origin <> 'subscription_recurring' AND total > 0) AS first, SUM(CASE WHEN currency = 'USD' THEN total ELSE 0 END) AS usd
         FROM payments WHERE env = ?1 AND billed_at >= ?2 GROUP BY d`, pe, firstMs),
    // the cuts of the chosen period (from … to): visitors per source, country, device, language, version
    q(`SELECT COALESCE(v.source, 'direct') AS k, COUNT(*) AS vis FROM visits v WHERE v.day >= ?1 AND v.day <= ?2${WR.sql} GROUP BY k ORDER BY vis DESC LIMIT 30`, f.from, f.to, ...WR.b),
    q(`SELECT COALESCE(v.country, 'XX') AS k, COUNT(*) AS vis FROM visits v WHERE v.day >= ?1 AND v.day <= ?2${WR.sql} GROUP BY k ORDER BY vis DESC LIMIT 30`, f.from, f.to, ...WR.b),
    q(`SELECT COALESCE(v.device, 'desktop') AS k, COUNT(*) AS vis FROM visits v WHERE v.day >= ?1 AND v.day <= ?2${WR.sql} GROUP BY k`, f.from, f.to, ...WR.b),
    q(`SELECT v.lang AS k, COUNT(*) AS vis FROM visits v WHERE v.day >= ?1 AND v.day <= ?2${WR.sql} GROUP BY k`, f.from, f.to, ...WR.b),
    q(`SELECT ${verCol} AS k, COUNT(*) AS vis FROM visits v WHERE v.day >= ?1${W.sql} GROUP BY k`, first, ...W.b),
    // the editor opened and the video made, per cut (the rates of « Parcours » and « Versions »)
    q(`SELECT s.step, COALESCE(v.source, 'direct') AS src, COALESCE(v.country, 'XX') AS cty, COALESCE(v.device, 'desktop') AS dev, v.lang AS lang,
         ${verCol} AS ver, (v.day >= ?2 AND v.day <= ?3) AS inr, COUNT(*) AS n
       FROM step_visits s JOIN visits v ON v.day = s.day AND v.vid = s.vid
       WHERE s.day >= ?1 AND s.step IN ('step_take1', 'step_export_start', 'step_export_ok')${visitWhere(f, 4).sql}
       GROUP BY s.step, src, cty, dev, lang, ver, inr`, first, f.from, f.to, ...visitWhere(f, 4).b),
    q(`SELECT v.first_at / 3600000 AS h, COUNT(*) AS n FROM visits v WHERE v.day >= ?1 AND v.day <= ?2${WR.sql} GROUP BY h`, f.from, f.to, ...WR.b),
    // 3/12: « Exports qui plantent »: crashed (ev_xk_) and made (ev_xo_) per device and detail, in the period
    q(`SELECT name, SUM(n) AS n FROM daily_counts WHERE day >= ?1 AND day <= ?2 AND (name LIKE 'ev_xk_%' OR name LIKE 'ev_xo_ios_%' OR name LIKE 'ev_xo_android_%' OR name LIKE 'ev_xo_desktop_%') GROUP BY name`, f.from, f.to),
    q(`SELECT device, secs FROM wow_times WHERE day >= ?1 AND day <= ?2${f.device ? ' AND device = ?3' : ''}`, ...[f.from, f.to].concat(f.device ? [f.device] : [])),
  ]);
  const R = (r) => r.results || [];

  // one row per day, from the first day to today
  const days = [], at = {};
  for (let t = Date.parse(first + 'T00:00:00Z'); t <= Date.parse(end + 'T00:00:00Z'); t += DAY) {
    const d = new Date(t).toISOString().slice(0, 10);
    const row = { d, v: versionOf(d), vis: 0, back: 0, home: 0, song: 0, loaded: 0, ed: 0, take3: 0, wow: 0, exl: 0, ok: 0, videos: 0, makers: 0,
      plans: 0, checkout: 0, exStart: 0, exOk: 0, exFail: 0, full: 0, takePick: 0, acc: 0, tr: 0, pay: 0, rev: 0 };
    days.push(row); at[d] = row;
  }
  for (const r of R(visits)) if (at[r.d]) { at[r.d].vis = r.vis || 0; at[r.d].back = r.back || 0; }
  for (const r of R(steps)) if (at[r.d] && STEP_KEYS[r.step]) at[r.d][STEP_KEYS[r.step]] = r.n || 0;
  for (const r of R(videos)) if (at[r.d]) { at[r.d].videos = r.n || 0; at[r.d].makers = r.people || 0; }
  const ab = {}, avEv = {};
  for (const r of R(counts)) {
    if (COUNT_KEYS[r.name] && at[r.d]) at[r.d][COUNT_KEYS[r.name]] = r.n || 0;
    let m;
    if ((m = /^ab:(.+):([ab])$/.exec(r.name)) && r.d >= f.from && r.d <= f.to) { (ab[m[2]] = ab[m[2]] || {})[m[1]] = (ab[m[2]][m[1]] || 0) + r.n; }
    if ((m = /^av:(v\d{1,3}):(.+)$/.exec(r.name))) { (avEv[m[1]] = avEv[m[1]] || {})[m[2]] = (avEv[m[1]][m[2]] || 0) + r.n; }
  }
  for (const r of R(signups)) if (at[r.d]) at[r.d].acc = r.n || 0;
  for (const r of R(trials)) if (at[r.d]) at[r.d].tr = r.n || 0;
  for (const r of R(pays)) if (at[r.d]) { at[r.d].pay = r.first || 0; at[r.d].rev = (r.usd || 0) / 100; }
  if (f.filtered) for (const row of days) { for (const k of ['acc', 'tr', 'pay', 'rev']) row[k] = null; for (const k of COUNT_FILTERED) row[k] = null; }

  // the cuts: visitors + editor opened + export started + video made, in the period (versions: since the first day)
  const cut = (rows) => rows.map((r) => ({ k: String(r.k), vis: r.vis || 0, ed: 0, exl: 0, ok: 0 }));
  const cuts = { source: cut(R(srcR)), country: cut(R(ctyR)), device: cut(R(devR)), lang: cut(R(langR)), version: cut(R(verR)) };
  const SK = { step_take1: 'ed', step_export_start: 'exl', step_export_ok: 'ok' };
  for (const r of R(segSteps)) {
    const key = SK[r.step];
    for (const [name, val, inRange] of [['source', r.src, r.inr], ['country', r.cty, r.inr], ['device', r.dev, r.inr], ['lang', r.lang, r.inr], ['version', r.ver, 1]]) {
      if (!inRange) continue;
      const c = cuts[name].find((x) => x.k === String(val));
      if (c) c[key] += r.n || 0;
    }
  }
  // per version: the money of its days (not filtrable), and the steps counted with the page's version (av:<v>:<step>)
  const byVer = {};
  for (const row of days) {
    const b = byVer[row.v] || (byVer[row.v] = { days: 0, acc: 0, tr: 0, pay: 0, rev: 0 });
    b.days++; for (const k of ['acc', 'tr', 'pay', 'rev']) b[k] += row[k] || 0;
  }
  const versions = RELEASES.map((x) => ({ v: x.v, d: x.d, title: x.title, notes: x.notes,
    ...(cuts.version.find((c) => c.k === x.v) || { vis: 0, ed: 0, exl: 0, ok: 0 }), k: undefined,
    days: (byVer[x.v] || {}).days || 0, acc: f.filtered ? null : (byVer[x.v] || {}).acc || 0, tr: f.filtered ? null : (byVer[x.v] || {}).tr || 0,
    pay: f.filtered ? null : (byVer[x.v] || {}).pay || 0, rev: f.filtered ? null : Math.round(((byVer[x.v] || {}).rev || 0) * 100) / 100,
    events: avEv[x.v] || {} }));

  // when they come: new visits per local weekday (Monday first) × hour
  const heat = Array.from({ length: 7 }, () => Array(24).fill(0));
  for (const r of R(heatR)) { const [dw, h] = localDH(r.h * 3600e3, f.tz); heat[dw][h] += r.n || 0; }
  // time to the « wow » (first preview of the edit), per bucket
  const WB = [30, 60, 120, 300], wow = { n: 0, buckets: [0, 0, 0, 0, 0], median: null };
  const secs = R(wowR).map((r) => r.secs).sort((a, b) => a - b);
  for (const s of secs) { let i = WB.findIndex((x) => s < x); if (i < 0) i = 4; wow.buckets[i]++; }
  wow.n = secs.length; wow.median = secs.length ? secs[Math.floor(secs.length / 2)] : null;

  // crash rate per bucket: { dev: { ios: { k, o } }, dims: { dur: { d60: { k, o } } } } (the device filter applies; not the others)
  const crash = { dev: {}, dims: {} };
  for (const r of R(crashR)) {
    const m = /^ev_x([ko])_(ios|android|desktop)_(all|([a-z]+)_([a-z0-9]+))$/.exec(r.name);
    if (!m || (f.device && m[2] !== f.device)) continue;
    const cell = (o, key) => (o[key] = o[key] || { k: 0, o: 0 });
    if (m[3] === 'all') cell(crash.dev, m[2])[m[1]] += r.n || 0;
    else cell(crash.dims[m[4]] = crash.dims[m[4]] || {}, m[5])[m[1]] += r.n || 0;
  }

  return { now: new Date(now).toISOString(), today: end, first, start: START, range: { from: f.from, to: f.to },
    filters: { country: f.country, device: f.device, lang: f.lang, source: f.source, tz: f.tz }, filtered: f.filtered, hasAv: av,
    days, cuts, versions, ab, heat, wow, crash };
}
