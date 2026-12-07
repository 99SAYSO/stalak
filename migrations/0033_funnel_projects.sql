-- 0033 : suivi par projet (Sprint conversion, demande d'App du 7/12). Comptes, 7/12.
-- N'efface rien, ne touche à aucune table existante. Voir docs/handoff/compte-suivi-projets.md.
--
-- Un « projet » = un numéro tiré au hasard sur le téléphone quand la personne commence une vidéo (pid).
-- Rien d'autre : pas de compte, pas d'e-mail, pas de nom de son, pas d'adresse IP. Gardé 90 jours.

-- 1. Chaque projet, une ligne : le jour où on l'a vu pour la première fois (le jour du projet), le type d'appareil
--    (ios / android / desktop) et la version de la page (av).
CREATE TABLE IF NOT EXISTS funnel_projects (
  pid  TEXT PRIMARY KEY,
  day  TEXT NOT NULL,        -- AAAA-MM-JJ (UTC), jour de la première étape reçue
  dev  TEXT,
  av   TEXT,
  at   INTEGER NOT NULL      -- heure de la première étape (ms)
) WITHOUT ROWID;
CREATE INDEX IF NOT EXISTS idx_funnel_projects_day ON funnel_projects (day);

-- 2. Les étapes de chaque projet, une seule fois chacune (la première heure est gardée).
--    song, part, take1, take2, sync_done, preview, export_start, export_ok
CREATE TABLE IF NOT EXISTS funnel_steps (
  pid   TEXT NOT NULL,
  step  TEXT NOT NULL,
  at    INTEGER NOT NULL,    -- heure de l'étape (ms)
  PRIMARY KEY (pid, step)
) WITHOUT ROWID;
