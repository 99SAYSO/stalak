-- 0028 : la collection de badges (drops) — Comptes, 2/12, docs/handoff/chef-badges-drops.md. Rien n'est effacé.
-- Un badge gagné par un abonné (Pro ou Creator Plus) à l'export : une ligne par compte et par badge, avec la date du premier
-- drop et le nombre de fois où il est tombé. Les 4 badges de départ ne sont pas écrits (donnés d'office aux abonnés).
-- Effacée avec le compte (suppression explicite dans router.js, plus ON DELETE CASCADE).
CREATE TABLE IF NOT EXISTS user_badges (
  user_id  TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  badge_id TEXT NOT NULL,
  first_at INTEGER NOT NULL,
  last_at  INTEGER NOT NULL,
  n        INTEGER NOT NULL DEFAULT 1,
  PRIMARY KEY (user_id, badge_id)
);
