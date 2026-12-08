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

// ---- 4/12 (incident D1, 18 h 45): one summary per day (« cube »), computed once and kept in dash_days (migration 0031) ----
// Before: each opening re-read every visit since 31/10 about 15 times (≈ 25 000 rows read per opening; 4,7 M rows read on 4/12
// by 18 h, over the free limit of 5 M a day). Now: a day closed for more than 2 h (UTC) is summed up once, from its own rows
// only, and kept for good; today (and a day just closed) is summed up again at most once a minute. An opening reads about
// 120 summaries + this day's rows + the money (users, subscriptions, payments: small tables).
// A cube keeps only counts per cell (source, country, device, language, version), never a visit: the filters and the cuts are
// done on it, so the figures are the same as before.
export const CUBE_VER = 1;                 // +1 when the cube changes: every day is summed up again, once
const CUBE_TTL = 60e3, CLOSE_AFTER = 2 * 3600e3;   // today: summed up again at most once a minute
const COUNT_NAMES = "name IN ('ev_plans_open', 'ev_checkout_open', 'ev_export_start', 'ev_export_ok', 'ev_export_fail', 'ev_edit_fullscreen', 'ev_cut_take_pick') OR name LIKE 'av:%' OR name LIKE 'ab:%' OR name LIKE 'ev_xk_%' OR name LIKE 'ev_xo_ios_%' OR name LIKE 'ev_xo_android_%' OR name LIKE 'ev_xo_desktop_%'";
const CELL = "COALESCE(v.source, 'direct') AS s, COALESCE(v.country, 'XX') AS c, COALESCE(v.device, 'desktop') AS d, v.lang AS l";

async function cacheOn(env) {
  try { await env.DB.prepare('SELECT day FROM dash_days LIMIT 0').all(); return true; } catch { return false; }
}

// the summary of one day, from that day's rows only (arrays, short: [cell…, n])
export async function dayCube(env, day, av) {
  const a = av ? 'v.av' : 'NULL', q = (sql) => env.DB.prepare(sql).bind(day);
  const [vis, steps, stepsAll, vids, vidsAll, heat, counts, wow] = await env.DB.batch([
    q(`SELECT ${CELL}, ${a} AS a, COUNT(*) AS n, SUM(v.came_back = 1) AS b FROM visits v WHERE v.day = ?1 GROUP BY s, c, d, l, a`),
    q(`SELECT x.step AS t, ${CELL}, ${a} AS a, COUNT(*) AS n FROM step_visits x JOIN visits v ON v.day = x.day AND v.vid = x.vid WHERE x.day = ?1 GROUP BY t, s, c, d, l, a`),
    q('SELECT step AS t, COUNT(*) AS n FROM step_visits WHERE day = ?1 GROUP BY step'),
    q(`SELECT ${CELL}, ${a} AS a, SUM(k.n) AS n, COUNT(*) AS p FROM video_counts k JOIN visits v ON v.day = k.day AND v.vid = k.vid WHERE k.day = ?1 AND k.name = 'export_ok' GROUP BY s, c, d, l, a`),
    q("SELECT COALESCE(SUM(n), 0) AS n, COUNT(*) AS p FROM video_counts WHERE day = ?1 AND name = 'export_ok'"),
    q(`SELECT v.first_at / 3600000 AS h, ${CELL}, COUNT(*) AS n FROM visits v WHERE v.day = ?1 GROUP BY h, s, c, d, l`),
    q(`SELECT name, n FROM daily_counts WHERE day = ?1 AND (${COUNT_NAMES})`),
    q('SELECT device, secs FROM wow_times WHERE day = ?1'),
  ]);
  const R = (r) => r.results || [];
  const va = (x) => x.a || versionOf(day);
  return {
    vis: R(vis).map((x) => [x.s, x.c, x.d, x.l, va(x), x.n || 0, x.b || 0]),
    steps: R(steps).map((x) => [x.t, x.s, x.c, x.d, x.l, va(x), x.n || 0]),
    stepsAll: Object.fromEntries(R(stepsAll).map((x) => [x.t, x.n || 0])),
    vids: R(vids).map((x) => [x.s, x.c, x.d, x.l, va(x), x.n || 0, x.p || 0]),
    vidsAll: [(R(vidsAll)[0] || {}).n || 0, (R(vidsAll)[0] || {}).p || 0],
    heat: R(heat).map((x) => [x.h, x.s, x.c, x.d, x.l, x.n || 0]),
    counts: Object.fromEntries(R(counts).map((x) => [x.name, x.n || 0])),
    wow: R(wow).map((x) => [x.device, x.secs]),
  };
}

// the summaries of first … end: kept ones read in one query, the missing or stale ones made (and kept when the cache exists)
export async function cubes(env, first, end, av, now = Date.now()) {
  const on = await cacheOn(env), kept = {};
  if (on) {
    const r = await env.DB.prepare('SELECT day, data, at FROM dash_days WHERE day >= ?1 AND day <= ?2 AND ver = ?3').bind(first, end, CUBE_VER).all();
    for (const x of r.results || []) kept[x.day] = x;
  }
  const out = {}, todo = [];
  for (let t = Date.parse(first + 'T00:00:00Z'); t <= Date.parse(end + 'T00:00:00Z'); t += DAY) {
    const d = new Date(t).toISOString().slice(0, 10), closedAt = t + DAY + CLOSE_AFTER, k = kept[d];
    const fresh = k && (k.at >= closedAt || k.at > now - CUBE_TTL);
    if (fresh) { try { out[d] = JSON.parse(k.data); continue; } catch { /* made again */ } }
    todo.push([d, closedAt]);
  }
  for (const [d, closedAt] of todo) {
    out[d] = await dayCube(env, d, av);
    if (on) {
      await env.DB.prepare('INSERT INTO dash_days (day, ver, data, at) VALUES (?1, ?2, ?3, ?4) ON CONFLICT(day) DO UPDATE SET ver = ?2, data = ?3, at = ?4')
        .bind(d, CUBE_VER, JSON.stringify(out[d]), now).run().catch(() => {});
    }
  }
  return { cubes: out, made: todo.length, cached: on };
}

export async function dash2(env, f, now = Date.now()) {
  if (!env.DB) throw new HttpError(503, 'no_db', 'No database.');
  const end = today(now), first = (() => { const s = today(now - (MAX_DAYS - 1) * DAY); return s > START ? s : START; })();
  const av = await hasAv(env);
  const pe = payEnv(env), firstMs = Date.parse(first + 'T00:00:00Z');
  const q = (sql, ...b) => env.DB.prepare(sql).bind(...b);
  const { cubes: C } = await cubes(env, first, end, av, now);
  const [signups, trials, pays] = await env.DB.batch([
    q("SELECT date(created_at / 1000, 'unixepoch') AS d, COUNT(*) AS n FROM users WHERE created_at >= ?1 GROUP BY d", firstMs),
    q("SELECT date(trial_started_at / 1000, 'unixepoch') AS d, COUNT(*) AS n FROM subscriptions WHERE env = ?1 AND trial_started_at >= ?2 AND COALESCE(trial_result, '') <> 'refused' GROUP BY d", pe, firstMs),
    q(`SELECT date(billed_at / 1000, 'unixepoch') AS d, SUM(origin <> 'subscription_recurring' AND total > 0) AS first, SUM(CASE WHEN currency = 'USD' THEN total ELSE 0 END) AS usd
         FROM payments WHERE env = ?1 AND billed_at >= ?2 GROUP BY d`, pe, firstMs),
  ]);
  const R = (r) => r.results || [];
  // a cell passes the filters (source 'direct' = no source; country, device, language exact)
  const pass = (s, c, d, l) => (!f.source || s === f.source) && (!f.country || c === f.country) && (!f.device || d === f.device) && (!f.lang || l === f.lang);
  const inRange = (d) => d >= f.from && d <= f.to;

  // one row per day, from the first day to today
  const days = [], at = {};
  const cut = () => ({});
  const cutsM = { source: cut(), country: cut(), device: cut(), lang: cut(), version: cut() };
  const addCut = (name, key, field, n) => { const m = cutsM[name], o = m[key] || (m[key] = { k: String(key), vis: 0, ed: 0, exl: 0, ok: 0 }); o[field] += n; };
  const SK = { step_take1: 'ed', step_export_start: 'exl', step_export_ok: 'ok' };
  const ab = {}, avEv = {}, heat = Array.from({ length: 7 }, () => Array(24).fill(0)), secs = [], crash = { dev: {}, dims: {} };
  for (let t = Date.parse(first + 'T00:00:00Z'); t <= Date.parse(end + 'T00:00:00Z'); t += DAY) {
    const d = new Date(t).toISOString().slice(0, 10), K = C[d] || { vis: [], steps: [], stepsAll: {}, vids: [], vidsAll: [0, 0], heat: [], counts: {}, wow: [] };
    const row = { d, v: versionOf(d), vis: 0, back: 0, home: 0, song: 0, loaded: 0, ed: 0, take3: 0, wow: 0, exl: 0, ok: 0, videos: 0, makers: 0,
      plans: 0, checkout: 0, exStart: 0, exOk: 0, exFail: 0, full: 0, takePick: 0, acc: 0, tr: 0, pay: 0, rev: 0 };
    days.push(row); at[d] = row;
    const r = inRange(d);
    for (const [s, c, dv, l, ver, n, b] of K.vis) {
      if (!pass(s, c, dv, l)) continue;
      row.vis += n; row.back += b;
      addCut('version', ver, 'vis', n);
      if (r) { addCut('source', s, 'vis', n); addCut('country', c, 'vis', n); addCut('device', dv, 'vis', n); addCut('lang', l, 'vis', n); }
    }
    if (f.filtered) { for (const [st, s, c, dv, l, , n] of K.steps) if (STEP_KEYS[st] && pass(s, c, dv, l)) row[STEP_KEYS[st]] += n; }
    else for (const st in K.stepsAll) if (STEP_KEYS[st]) row[STEP_KEYS[st]] = K.stepsAll[st];
    for (const [st, s, c, dv, l, ver, n] of K.steps) {
      if (!SK[st] || !pass(s, c, dv, l)) continue;
      addCut('version', ver, SK[st], n);
      if (r) { addCut('source', s, SK[st], n); addCut('country', c, SK[st], n); addCut('device', dv, SK[st], n); addCut('lang', l, SK[st], n); }
    }
    if (f.filtered) { for (const [s, c, dv, l, , n, p] of K.vids) if (pass(s, c, dv, l)) { row.videos += n; row.makers += p; } }
    else { row.videos = K.vidsAll[0]; row.makers = K.vidsAll[1]; }
    for (const name in K.counts) {
      const n = K.counts[name];
      if (COUNT_KEYS[name]) row[COUNT_KEYS[name]] = n;
      let m;
      if ((m = /^ab:(.+):([ab])$/.exec(name)) && r) { (ab[m[2]] = ab[m[2]] || {})[m[1]] = (ab[m[2]][m[1]] || 0) + n; }
      if ((m = /^av:(v\d{1,3}):(.+)$/.exec(name))) { (avEv[m[1]] = avEv[m[1]] || {})[m[2]] = (avEv[m[1]][m[2]] || 0) + n; }
      // « Exports qui plantent »: crashed (ev_xk_) and made (ev_xo_) per device and detail, in the period (device filter only)
      if (r && (m = /^ev_x([ko])_(ios|android|desktop)_(all|([a-z]+)_([a-z0-9]+))$/.exec(name)) && !(f.device && m[2] !== f.device)) {
        const cell = (o, key) => (o[key] = o[key] || { k: 0, o: 0 });
        if (m[3] === 'all') cell(crash.dev, m[2])[m[1]] += n;
        else cell(crash.dims[m[4]] = crash.dims[m[4]] || {}, m[5])[m[1]] += n;
      }
    }
    if (r) {
      for (const [h, s, c, dv, l, n] of K.heat) if (pass(s, c, dv, l)) { const [dw, hh] = localDH(h * 3600e3, f.tz); heat[dw][hh] += n; }
      for (const [dv, sec] of K.wow) if (!f.device || dv === f.device) secs.push(sec);
    }
  }
  for (const r of R(signups)) if (at[r.d]) at[r.d].acc = r.n || 0;
  for (const r of R(trials)) if (at[r.d]) at[r.d].tr = r.n || 0;
  for (const r of R(pays)) if (at[r.d]) { at[r.d].pay = r.first || 0; at[r.d].rev = (r.usd || 0) / 100; }
  if (f.filtered) for (const row of days) { for (const k of ['acc', 'tr', 'pay', 'rev']) row[k] = null; for (const k of COUNT_FILTERED) row[k] = null; }
  const sorted = (m, limit) => Object.values(m).sort((a, b) => b.vis - a.vis || (a.k < b.k ? -1 : 1)).slice(0, limit || 1e9);
  const cuts = { source: sorted(cutsM.source, 30), country: sorted(cutsM.country, 30), device: sorted(cutsM.device), lang: sorted(cutsM.lang), version: sorted(cutsM.version) };

  // per version: the money of its days (not filtrable), and the steps counted with the page's version (av:<v>:<step>)
  const byVer = {};
  for (const row of days) {
    const b = byVer[row.v] || (byVer[row.v] = { days: 0, acc: 0, tr: 0, pay: 0, rev: 0 });
    b.days++; for (const k of ['acc', 'tr', 'pay', 'rev']) b[k] += row[k] || 0;
  }
  const versions = RELEASES.map((x) => ({ v: x.v, name: x.name || x.v, d: x.d, title: x.title, notes: x.notes,
    ...(cuts.version.find((c) => c.k === x.v) || { vis: 0, ed: 0, exl: 0, ok: 0 }), k: undefined,
    days: (byVer[x.v] || {}).days || 0, acc: f.filtered ? null : (byVer[x.v] || {}).acc || 0, tr: f.filtered ? null : (byVer[x.v] || {}).tr || 0,
    pay: f.filtered ? null : (byVer[x.v] || {}).pay || 0, rev: f.filtered ? null : Math.round(((byVer[x.v] || {}).rev || 0) * 100) / 100,
    events: avEv[x.v] || {} }));

  // time to the « wow » (first preview of the edit), per bucket
  const WB = [30, 60, 120, 300], wow = { n: 0, buckets: [0, 0, 0, 0, 0], median: null };
  secs.sort((a, b) => a - b);
  for (const sec of secs) { let i = WB.findIndex((x) => sec < x); if (i < 0) i = 4; wow.buckets[i]++; }
  wow.n = secs.length; wow.median = secs.length ? secs[Math.floor(secs.length / 2)] : null;

  return { now: new Date(now).toISOString(), today: end, first, start: START, range: { from: f.from, to: f.to },
    filters: { country: f.country, device: f.device, lang: f.lang, source: f.source, tz: f.tz }, filtered: f.filtered, hasAv: av,
    days, cuts, versions, ab, heat, wow, crash };
}
