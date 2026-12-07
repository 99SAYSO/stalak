// Badges à collectionner (drops) — Comptes, 2/12, docs/handoff/chef-badges-drops.md.
// The drop is drawn HERE, on the server, for a signed-in account, after each successful export (POST /api/badges/drop, called
// by the app): 1 chance in 3 that a badge drops; then the rarity (commun 65 %, rare 25 %, épique 8 %, légendaire 2 %), then one
// badge at random in it. A subscriber (Pro, Creator Plus) keeps it in his collection (user_badges); a free account sees it on
// that video, and the badge waits 24 h (user_badge_pending, owner 2/12 9 h 10): taken into the collection if he takes Pro or
// Creator Plus within 24 h (during a trial: until its end, then at the first payment), else erased. Same chances for everyone,
// never sold, never a paid chance.
// Abuse: one draw per export (its id, once), 1 draw per 15 s, 30 draws per account per day. An export happens on the phone:
// the server cannot prove it, these limits cap what someone could get (decorative badges only).
// Signed out: the app draws by itself (nothing kept). Counted for the dashboard without the person (daily_counts drop_*).
import { HttpError } from './http.js';
import { hit } from './ratelimit.js';
import { bump, today } from './metrics.js';
import { planFor } from './entitlements.js';
import { isOffer1 } from './trial.js';

// The same list as docs/marque/filigranes/badges.json (a test checks it). Adding a badge = a line, with its rarity; a badge for
// Creator Plus only gets plan: 'creator' (none yet).
export const DROP_CHANCE = 1 / 3;
export const RARITY_WEIGHTS = { commun: 0.65, rare: 0.25, epique: 0.08, legendaire: 0.02 };
export const BADGES = [
  { id: 'glace', rarity: 'depart' }, { id: 'gun', rarity: 'depart' }, { id: 'dollars', rarity: 'depart' }, { id: 'spirale', rarity: 'depart' },
  { id: 'lunettes', rarity: 'commun' }, { id: 'peace', rarity: 'commun' }, { id: 'choque', rarity: 'commun' }, { id: 'micro', rarity: 'commun' },
  { id: 'grillz', rarity: 'rare' }, { id: 'vener', rarity: 'rare' },
  { id: 'chaine', rarity: 'epique' },
  { id: 'couronne', rarity: 'legendaire' },
];
export const STARTER = BADGES.filter((b) => b.rarity === 'depart').map((b) => b.id);
export const DROP_DAY_MAX = 30, DROP_GAP_MS = 15e3, PENDING_MS = 24 * 3600e3;
const DAY = 864e5, RANKS = { free: 0, pro: 1, creator: 2 };
const paidPlan = (plan) => (RANKS[plan] || 0) >= 1;

// a number in [0, 1) from the crypto random source
export const rnd = () => crypto.getRandomValues(new Uint32Array(1))[0] / 2 ** 32;

// the draw itself (pure, rnd given for the tests): null, or { id, rarity }
export function rollDrop(plan, r = rnd) {
  if (r() >= DROP_CHANCE) return null;
  let x = r(), rarity = 'legendaire';
  for (const [k, w] of Object.entries(RARITY_WEIGHTS)) { if (x < w) { rarity = k; break; } x -= w; }
  const pool = BADGES.filter((b) => b.rarity === rarity && (!b.plan || b.plan === plan || (b.plan === 'pro' && plan === 'creator')));
  if (!pool.length) return null;
  const b = pool[Math.min(pool.length - 1, Math.floor(r() * pool.length))];
  return { id: b.id, rarity };
}

// /api/me: the collection. starter: the 4 badges given to subscribers; owned: those dropped (kept even if the plan stops,
// usable again when he comes back); keep: whether a drop would be kept now.
// pending: the badges dropped while free, waiting (until: ISO date) — taken here as soon as the plan is paid
export async function badgesFor(env, user, plan, now = Date.now()) {
  const paid = paidPlan(plan);
  if (paid) await claimPending(env, user, now).catch(() => null);
  const rows = await env.DB.prepare('SELECT badge_id FROM user_badges WHERE user_id = ?1 ORDER BY first_at').bind(user.id).all().catch(() => ({ results: [] }));
  const pend = await env.DB.prepare('SELECT badge_id, expires_at FROM user_badge_pending WHERE user_id = ?1 AND expires_at > ?2 ORDER BY dropped_at')
    .bind(user.id, now).all().catch(() => ({ results: [] }));
  const known = new Set(BADGES.map((b) => b.id));
  return { starter: paid ? STARTER : [], owned: rows.results.map((r) => r.badge_id).filter((id) => known.has(id)), keep: paid,
    pending: pend.results.filter((r) => known.has(r.badge_id)).map((r) => ({ id: r.badge_id, until: new Date(r.expires_at).toISOString() })) };
}

// The badges waiting for this account go into its collection once it really pays (a paid subscription, the 1 € offer included,
// or « Pro offert »). During a free trial they wait until the end of the trial (+1 h for Paddle's message), and are taken at
// the first payment. Called by /api/me and by the Paddle webhook. Returns the number taken.
export async function claimPending(env, user, now = Date.now()) {
  if (!user || !user.id) return 0;
  const { plan, sub, comp } = await planFor(env, user);
  if (!paidPlan(plan)) return 0;
  if (!comp && sub && sub.status === 'trialing' && sub.trial_ends_at && !isOffer1(env, sub.price_id)) {
    await env.DB.prepare('UPDATE user_badge_pending SET expires_at = MAX(expires_at, ?3) WHERE user_id = ?1 AND expires_at > ?2')
      .bind(user.id, now, sub.trial_ends_at + 3600e3).run();
    return 0;
  }
  const r = await env.DB.batch([
    env.DB.prepare(`INSERT INTO user_badges (user_id, badge_id, first_at, last_at, n)
        SELECT user_id, badge_id, dropped_at, dropped_at, 1 FROM user_badge_pending WHERE user_id = ?1 AND expires_at > ?2
        ON CONFLICT(user_id, badge_id) DO UPDATE SET n = n + 1, last_at = excluded.last_at`).bind(user.id, now),
    env.DB.prepare('DELETE FROM user_badge_pending WHERE user_id = ?1').bind(user.id),
  ]);
  const n = (r[0].meta && r[0].meta.changes) || 0;
  if (n) await bump(env, 'drop_claimed', n).catch(() => {});
  return n;
}

// the daily jobs (retention.js): the badges no longer waiting
export async function purgePending(env, now = Date.now()) {
  const r = await env.DB.prepare('DELETE FROM user_badge_pending WHERE expires_at <= ?1').bind(now).run();
  return r.meta ? r.meta.changes || 0 : 0;
}

// POST /api/badges/drop {exportId}: one draw for this export. preview: a branch preview (shared database): drawn, nothing written.
export async function dropBadge(env, user, body, { now = Date.now(), preview = false, r = rnd } = {}) {
  const exportId = body && body.exportId;
  if (typeof exportId !== 'string' || !/^[A-Za-z0-9_-]{8,64}$/.test(exportId)) throw new HttpError(400, 'bad_export', 'exportId: 8 to 64 letters, digits, - or _.');
  const { plan } = await planFor(env, user);
  const keep = paidPlan(plan);
  if (!preview) {
    if ((await hit(env, `drop:x:${user.id}:${exportId}`, DAY, now)).count > 1) return { drop: null, repeat: true, keep };
    if ((await hit(env, `drop:gap:${user.id}`, DROP_GAP_MS, now)).count > 1) return { drop: null, limited: true, keep };
    if ((await hit(env, `drop:day:${user.id}`, DAY, now)).count > DROP_DAY_MAX) return { drop: null, limited: true, keep };
  }
  const d = rollDrop(plan, r);
  const until = new Date(now + PENDING_MS).toISOString();
  if (preview) return { drop: d ? { ...d, isNew: keep, kept: keep, ...(keep ? {} : { pendingUntil: until }) } : null, keep, preview: true };
  await bump(env, 'drop_roll').catch(() => {});
  if (!d) return { drop: null, keep };
  let isNew = false;
  if (keep) {
    const row = await env.DB.prepare(`INSERT INTO user_badges (user_id, badge_id, first_at, last_at, n) VALUES (?1, ?2, ?3, ?3, 1)
        ON CONFLICT(user_id, badge_id) DO UPDATE SET n = n + 1, last_at = ?3 RETURNING n`).bind(user.id, d.id, now).first();
    isNew = !!row && row.n === 1;
  }
  else {
    // free: waits 24 h (a new drop of the same badge pushes the end back; one line per badge)
    await env.DB.prepare(`INSERT INTO user_badge_pending (user_id, badge_id, dropped_at, expires_at) VALUES (?1, ?2, ?3, ?4)
        ON CONFLICT(user_id, badge_id) DO UPDATE SET dropped_at = ?3, expires_at = MAX(expires_at, ?4)`).bind(user.id, d.id, now, now + PENDING_MS).run();
  }
  await Promise.all([bump(env, 'drop_' + d.rarity), bump(env, keep ? 'drop_kept' : 'drop_lost'), isNew ? bump(env, 'drop_new') : null].map((p) => p && p.catch(() => {})));
  return { drop: { ...d, isNew, kept: keep, ...(keep ? {} : { pendingUntil: until }) }, keep };
}

// the dashboard: draws, drops by rarity, kept (subscribers) or lost (free), new badges, accounts with a collection
export async function dropStats(env, now = Date.now()) {
  const names = ['drop_roll', 'drop_commun', 'drop_rare', 'drop_epique', 'drop_legendaire', 'drop_kept', 'drop_lost', 'drop_new', 'drop_claimed'];
  const rows = (await env.DB.prepare(`SELECT day, name, n FROM daily_counts WHERE day >= ?1 AND name IN (${names.map(() => '?').join(', ')})`)
    .bind(today(now - 29 * DAY), ...names).all()).results;
  const period = (d) => {
    const from = today(now - (d - 1) * DAY), o = Object.fromEntries(names.map((n) => [n.slice(5), 0]));
    for (const r of rows) if (r.day >= from) o[r.name.slice(5)] += r.n;
    o.drops = o.commun + o.rare + o.epique + o.legendaire;
    return { days: d, ...o };
  };
  const c = await env.DB.prepare('SELECT COUNT(DISTINCT user_id) AS users, COUNT(*) AS badges FROM user_badges').first();
  const top = (await env.DB.prepare('SELECT badge_id AS id, COUNT(*) AS owners FROM user_badges GROUP BY badge_id ORDER BY owners DESC').all()).results;
  const w = await env.DB.prepare('SELECT COUNT(*) AS n FROM user_badge_pending WHERE expires_at > ?1').bind(now).first();
  return { d7: period(7), d30: period(30), collectors: c.users, owned: c.badges, waiting: w.n, byBadge: top, chance: DROP_CHANCE, weights: RARITY_WEIGHTS };
}
