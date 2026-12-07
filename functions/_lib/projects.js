// « Suivi par projet » (Sprint conversion, App 7/12, docs/handoff/app-sprint-conversion.md): each video started on the
// phone gets a random number (pid, drawn by the page, never tied to an account, an e-mail, a song or an IP). The page tells
// POST /api/project-step { pid, step } at each of 8 steps; each step is kept once per project (the first time).
// The owner's read: GET /api/admin/projects?days=14 → per day of the project, how many projects reached each step.
// Cheap on D1: 2 writes per step (no read), and the read only touches the projects of the days asked (index on day).
import { HttpError, json, readJson, clientIp } from './http.js';
import { limit } from './ratelimit.js';
import { sha256Hex } from './crypto.js';
import { cleanAv } from './releases.js';
import { today, deviceOf, VISITS_KEEP_DAYS } from './metrics.js';

// son choisi, passage choisi, prise 1, prise 2, synchro finie, aperçu vu, export lancé, export réussi
export const PROJECT_STEPS = ['song', 'part', 'take1', 'take2', 'sync_done', 'preview', 'export_start', 'export_ok'];
export const PROJECT_STEP_NAMES = {
  song: 'Son choisi', part: 'Passage choisi', take1: 'Prise 1', take2: 'Prise 2',
  sync_done: 'Synchro finie', preview: 'Aperçu vu', export_start: 'Export lancé', export_ok: 'Export réussi',
};
export const PID = /^[A-Za-z0-9_-]{16,40}$/;
export const PROJECT_STEPS_PER_IP_HOUR = 400;   // 8 steps × 50 projects an hour from one connection
export const PROJECTS_MAX_DAYS = 60;

export async function projectStep(request, env, now = Date.now()) {
  const body = await readJson(request, 512);
  const pid = typeof body.pid === 'string' && PID.test(body.pid) ? body.pid : null;
  if (!pid) throw new HttpError(400, 'invalid_pid', 'pid must be 16 to 40 letters, digits, - or _.');
  const step = typeof body.step === 'string' && PROJECT_STEPS.includes(body.step) ? body.step : null;
  if (!step) throw new HttpError(400, 'invalid_step', 'Unknown step.');
  const ipKey = (await sha256Hex('ip:' + clientIp(request))).slice(0, 32);
  await limit(env, `pstep:ip:${ipKey}`, PROJECT_STEPS_PER_IP_HOUR, 3600e3);
  const [p, s] = await env.DB.batch([
    env.DB.prepare('INSERT OR IGNORE INTO funnel_projects (pid, day, dev, av, at) VALUES (?1, ?2, ?3, ?4, ?5)')
      .bind(pid, today(now), deviceOf(request) || 'desktop', cleanAv(body.av) || null, now),
    env.DB.prepare('INSERT OR IGNORE INTO funnel_steps (pid, step, at) VALUES (?1, ?2, ?3)').bind(pid, step, now),
  ]);
  // old projects go now and then (through the day index, then the primary key: no full scan)
  if (Math.random() < 0.005) await purgeProjects(env, now).catch(() => {});
  const again = !(s && s.meta && s.meta.changes === 1);
  return json(again ? { ok: true, again: true } : { ok: true, new: !!(p && p.meta && p.meta.changes === 1) });
}

export async function purgeProjects(env, now = Date.now()) {
  const old = today(now - VISITS_KEEP_DAYS * 864e5);
  await env.DB.prepare('DELETE FROM funnel_steps WHERE pid IN (SELECT pid FROM funnel_projects WHERE day < ?1)').bind(old).run();
  await env.DB.prepare('DELETE FROM funnel_projects WHERE day < ?1').bind(old).run();
}

// Per day of the project (the day of its first step): how many projects, and how many reached each step.
// ?days=1..60 (default 14); ?dev=ios|android|desktop to keep one kind of device.
export async function projectsView(env, url, now = Date.now()) {
  const n = Math.min(PROJECTS_MAX_DAYS, Math.max(1, parseInt(url.searchParams.get('days'), 10) || 14));
  const devQ = url.searchParams.get('dev');
  const dev = ['ios', 'android', 'desktop'].includes(devQ) ? devQ : null;
  const first = today(now - (n - 1) * 864e5);
  const devSql = dev ? ' AND p.dev = ?2' : '';
  const binds = dev ? [first, dev] : [first];
  const [started, reached, devs] = await env.DB.batch([
    env.DB.prepare('SELECT p.day AS day, COUNT(*) AS n FROM funnel_projects p WHERE p.day >= ?1' + devSql + ' GROUP BY p.day').bind(...binds),
    env.DB.prepare('SELECT p.day AS day, s.step AS step, COUNT(*) AS n FROM funnel_projects p JOIN funnel_steps s ON s.pid = p.pid WHERE p.day >= ?1' + devSql + ' GROUP BY p.day, s.step').bind(...binds),
    env.DB.prepare('SELECT p.dev AS dev, COUNT(*) AS n FROM funnel_projects p WHERE p.day >= ?1 GROUP BY p.dev').bind(first),
  ]);
  const days = [];
  const byDay = {};
  for (let i = n - 1; i >= 0; i--) {
    const d = today(now - i * 864e5);
    byDay[d] = { day: d, projects: 0, steps: Object.fromEntries(PROJECT_STEPS.map((k) => [k, 0])) };
    days.push(byDay[d]);
  }
  for (const r of started.results || []) if (byDay[r.day]) byDay[r.day].projects = r.n;
  for (const r of reached.results || []) if (byDay[r.day] && PROJECT_STEPS.includes(r.step)) byDay[r.day].steps[r.step] = r.n;
  const total = { projects: 0, steps: Object.fromEntries(PROJECT_STEPS.map((k) => [k, 0])) };
  for (const d of days) { total.projects += d.projects; for (const k of PROJECT_STEPS) total.steps[k] += d.steps[k]; }
  const devices = {};
  for (const r of devs.results || []) devices[r.dev || 'desktop'] = r.n;
  return { steps: PROJECT_STEPS, names: PROJECT_STEP_NAMES, from: first, to: today(now), dev, total, devices, days: days.reverse() };
}
