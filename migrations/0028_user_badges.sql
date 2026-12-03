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

-- Retours du propriétaire (2/12, 9 h 10, docs/handoff/chef-badges-retours-2-12.md) : un badge tombé chez un compte GRATUIT est
-- « en attente » 24 h. S'il prend Pro ou Creator Plus dans ce délai (pendant un essai : jusqu'à la fin de l'essai, puis au
-- premier paiement), le badge passe dans user_badges ; sinon il est effacé (tâches du jour). Une ligne par compte et par badge
-- (pas de doublon : un nouveau drop du même badge repousse l'échéance).
CREATE TABLE IF NOT EXISTS user_badge_pending (
  user_id    TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  badge_id   TEXT NOT NULL,
  dropped_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL,
  PRIMARY KEY (user_id, badge_id)
);
CREATE INDEX IF NOT EXISTS idx_badge_pending_expires ON user_badge_pending (expires_at);
