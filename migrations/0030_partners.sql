-- 0030 : les partenaires (serveurs Discord, créateurs) et leurs codes (Comptes, 3/12 ; docs/handoff/compte-partenaires-discord.md).
-- N'efface rien. Ajouter un partenaire plus tard, sans redéployer : la carte « Partenaires » du tableau de bord, ou une ligne
--   INSERT INTO partners (ref, name, code, created_at) VALUES ('nom', 'Nom du serveur', 'NOM', unixepoch() * 1000);

-- 1. Un partenaire : son lien stalak.app/?ref=<ref>, son code (tapé sur Stalak), la réduction Paddle (dsc_…) du code,
--    sa commission (rate_pct fixe, ou NULL = paliers 30 % / 35 % dès 10 abonnés actifs / 40 % dès 25) pendant `months` mois
--    à partir du 1er paiement de chaque abonné.
CREATE TABLE IF NOT EXISTS partners (
  ref          TEXT PRIMARY KEY,           -- a-z 0-9 _ - (24 au plus), comme ?ref=
  name         TEXT NOT NULL,
  code         TEXT UNIQUE,                -- en majuscules, A-Z 0-9 (32 au plus) ; NULL = pas de code
  discount_id  TEXT,                       -- dsc_… (Paddle), NULL tant que la réduction n'est pas créée
  rate_pct     INTEGER,                    -- NULL = paliers Discord
  months       INTEGER NOT NULL DEFAULT 12,
  active       INTEGER NOT NULL DEFAULT 1,
  created_at   INTEGER NOT NULL
);
INSERT OR IGNORE INTO partners (ref, name, code, created_at) VALUES
  ('coa', 'COA Song Wars', 'COA', 1796256000000),
  ('umh', 'Underground Music Hub', 'UMH', 1796256000000),
  ('ug808', 'UNDERGROUND808', 'UG808', 1796256000000),
  ('nettspendhub', 'Nettspend Hub', 'NETTSPENDHUB', 1796256000000),
  ('prettifun', 'Prettifun', 'PRETTIFUN', 1796256000000);
-- 12Thousand (26/11) : 50 % pendant 12 mois, lien ?ref=12k (son code 12K et ses 14 jours d'essai ne sont pas encore faits)
INSERT OR IGNORE INTO partners (ref, name, rate_pct, created_at) VALUES ('12k', '12Thousand', 50, 1796256000000);

-- 2. La réduction utilisée par un paiement (le code d'un partenaire, Paddle discount_id), pour l'attribuer au bon partenaire
ALTER TABLE payments ADD COLUMN discount_id TEXT;

-- 3. Le partenaire d'un compte, fixé à son premier code utilisé (le code compte plus que le lien) ; une seule fois par compte
ALTER TABLE users ADD COLUMN partner_ref TEXT;
ALTER TABLE users ADD COLUMN partner_code_at INTEGER;
