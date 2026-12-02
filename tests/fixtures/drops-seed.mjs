// MADE-UP drops of badges, for the « Drops de badges » card (dashboard demo and tests). Needs users (trials-seed.mjs).
export function seedDrops(db, now = Date.now()) {
  const D = 864e5, day = (t) => new Date(t).toISOString().slice(0, 10);
  const c = db.prepare('INSERT INTO daily_counts (day, name, n) VALUES (?, ?, ?) ON CONFLICT(day, name) DO UPDATE SET n = n + excluded.n');
  [[1, 55, 13, 4, 1, 0, 9, 9, 6], [4, 93, 21, 6, 3, 1, 12, 19, 8], [12, 50, 11, 5, 1, 0, 6, 11, 4]]
    .forEach(([ago, roll, commun, rare, epique, leg, kept, lost, nw]) => {
      const d = day(now - ago * D);
      c.run(d, 'drop_roll', roll); c.run(d, 'drop_commun', commun); c.run(d, 'drop_rare', rare); c.run(d, 'drop_epique', epique);
      c.run(d, 'drop_legendaire', leg); c.run(d, 'drop_kept', kept); c.run(d, 'drop_lost', lost); c.run(d, 'drop_new', nw); c.run(d, 'drop_claimed', Math.round(lost / 6));
    });
  const users = db.prepare('SELECT id FROM users ORDER BY created_at LIMIT 6').all().map((u) => u.id);
  const b = db.prepare('INSERT OR IGNORE INTO user_badges (user_id, badge_id, first_at, last_at, n) VALUES (?, ?, ?, ?, 1)');
  const sets = [['lunettes', 'peace', 'grillz'], ['micro', 'choque'], ['lunettes', 'vener', 'chaine'], ['peace'], ['lunettes', 'micro', 'couronne'], ['choque']];
  users.forEach((u, i) => (sets[i] || []).forEach((id, j) => b.run(u, id, now - (10 - j) * D, now - j * D)));
  const pend = db.prepare('INSERT OR IGNORE INTO user_badge_pending (user_id, badge_id, dropped_at, expires_at) VALUES (?, ?, ?, ?)');
  users.slice(0, 2).forEach((u, i) => pend.run(u, i ? 'vener' : 'micro', now - (i + 2) * 3600e3, now + (22 - i) * 3600e3));
}
