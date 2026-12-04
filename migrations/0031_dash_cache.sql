-- 0031 : incident D1 du 4/12 (limite de 5 M de lignes lues par jour dépassée par le tableau de bord). Comptes, 4/12.
-- N'efface rien. Voir docs/handoff/compte-d1-lectures.md.

-- 1. Le résumé de chaque jour du tableau de bord v2 (dash2.js) : calculé une fois à partir des lignes de ce jour, puis gardé.
--    Seulement des totaux par (source, pays, appareil, langue, version) : rien sur une visite ni sur une personne.
CREATE TABLE IF NOT EXISTS dash_days (
  day   TEXT PRIMARY KEY,
  ver   INTEGER NOT NULL,      -- version du calcul (CUBE_VER) : tout est refait une fois quand elle change
  data  TEXT NOT NULL,
  at    INTEGER NOT NULL       -- quand il a été calculé (ms)
);

-- 2. « Qui est là en ce moment » (ancien tableau, toutes les 10 s) : ne lire que les visites des 2 dernières minutes,
--    pas toutes celles d'aujourd'hui et d'hier.
CREATE INDEX IF NOT EXISTS idx_visits_day_last ON visits (day, last_at);

-- 3. Les étapes d'un jour, par étape (le résumé du jour).
CREATE INDEX IF NOT EXISTS idx_step_visits_day_step ON step_visits (day, step);
