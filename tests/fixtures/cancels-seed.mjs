// MADE-UP cancels and answers to « Pourquoi tu arrêtes ? », for the « Pourquoi ils annulent » card: the dashboard demo and the
// tests. Uses the trials of trials-seed.mjs (call seedTrials first) plus a few paid subscriptions of its own.
export function seedCancels(db, now = Date.now(), env = 'production') {
  const H = 3600e3, D = 24 * H, day = (t) => new Date(t).toISOString().slice(0, 10);
  // the cancelled trials of trials-seed.mjs: seen 40 min, 5 h, 3 days after their start
  const seen = db.prepare('UPDATE subscriptions SET cancel_seen_at = trial_started_at + ?2, cancel_asked_at = ?3, cancel_answered_at = ?4 WHERE id = ?1');
  seen.run('sub_trial_3', 40 * 60e3, null, now - 4 * D);
  seen.run('sub_trial_6', 5 * H, now - 9 * D, now - 9 * D);
  seen.run('sub_trial_9', 3 * D, now - 16 * D, null);
  const u = db.prepare("INSERT OR IGNORE INTO users (id, email, created_at, lang) VALUES (?, ?, ?, 'en')");
  const s = db.prepare(`INSERT INTO subscriptions (id, user_id, customer_id, status, price_id, current_period_end, cancel_at, last_event_at, updated_at, plan, env, started_at,
      cancel_seen_at, cancel_asked_at, cancel_answered_at) VALUES (?, ?, 'ctm_cx', 'active', 'pri_pro_m', ?, ?, ?, ?, 'pro', ?, ?, ?, ?, ?)`);
  [[1, 50], [3, 20], [6, 90], [12, 35], [22, 10]].forEach(([ago, age], i) => {
    const id = 'usr_cx_' + i, seenAt = now - ago * D, start = seenAt - age * D;
    u.run(id, 'cx' + i + '@demo.stalak', start - H);
    s.run('sub_cx_' + i, id, seenAt + 20 * D, seenAt + 20 * D, now, now, env, start, seenAt, i % 2 ? seenAt + 3 * H : null, i < 4 ? seenAt + 3 * H : null);
  });
  const r = db.prepare(`INSERT INTO cancel_reasons (day, reason, kind, delay, n) VALUES (?, ?, ?, ?, ?)
      ON CONFLICT(day, reason, kind, delay) DO UPDATE SET n = n + excluded.n`);
  [[1, 'too_expensive', 'paid', 'more', 1], [3, 'just_trying', 'trial', 'lt1h', 1], [4, 'phone_issue', 'paid', 'more', 1], [6, 'missing_feature', 'paid', 'more', 1],
    [9, 'just_trying', 'trial', 'lt24h', 1], [12, 'too_expensive', 'paid', 'more', 1], [2, 'skip', 'trial', 'lt1h', 1]]
    .forEach(([ago, reason, kind, delay, n]) => r.run(day(now - ago * D), reason, kind, delay, n));
  const t = db.prepare('INSERT INTO cancel_texts (day, reason, text, created_at) VALUES (?, ?, ?, ?)');
  t.run(day(now - 6 * D), 'missing_feature', 'transitions between takes, like a flash or a zoom', now - 6 * D);
  const c = db.prepare('INSERT INTO daily_counts (day, name, n) VALUES (?, ?, ?) ON CONFLICT(day, name) DO UPDATE SET n = n + excluded.n');
  c.run(day(now - 2 * D), 'trialmail_welcome', 4); c.run(day(now - 2 * D), 'trialmail_mid', 2); c.run(day(now - 2 * D), 'trialmail_why', 3);
}
