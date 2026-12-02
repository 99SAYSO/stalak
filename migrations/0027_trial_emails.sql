-- 0027 : e-mails de l'essai et raison de l'annulation (Comptes, 02/12, docs/handoff/chef-emails-essai.md).
-- Rien n'est effacé. Tout reste éteint tant que TRIAL_EMAILS ≠ "1" dans wrangler.toml.

-- 1. Sur chaque abonnement : quand chaque e-mail de l'essai est parti (une seule fois chacun), et la vie de l'annulation.
--    trial_welcomed_at  : l'e-mail de bienvenue dans l'essai est parti ;
--    trial_midmail_at   : l'e-mail du 3e jour (« Fais ta première vidéo sans filigrane ») est parti, ou n'a pas lieu d'être ;
--    cancel_seen_at     : le serveur a vu l'annulation (Paddle ou le lien de l'e-mail) ;
--    cancel_asked_at    : l'e-mail « Pourquoi tu arrêtes ? » est parti ;
--    cancel_answered_at : la question a eu sa réponse (ou a été passée) : on ne la repose plus.
ALTER TABLE subscriptions ADD COLUMN trial_welcomed_at INTEGER;
ALTER TABLE subscriptions ADD COLUMN trial_midmail_at INTEGER;
ALTER TABLE subscriptions ADD COLUMN cancel_seen_at INTEGER;
ALTER TABLE subscriptions ADD COLUMN cancel_asked_at INTEGER;
ALTER TABLE subscriptions ADD COLUMN cancel_answered_at INTEGER;

-- 2. Les réponses, comptées sans rien sur la personne : un compteur par jour, par raison, par sorte d'abonnement
--    (trial | offer1 | paid) et par délai entre le début et l'annulation (lt1h | lt24h | more). Ni compte, ni e-mail.
CREATE TABLE IF NOT EXISTS cancel_reasons (
  day    TEXT NOT NULL,          -- AAAA-MM-JJ (UTC)
  reason TEXT NOT NULL,          -- too_expensive | just_trying | phone_issue | missing_feature | found_other | other | skip
  kind   TEXT NOT NULL,
  delay  TEXT NOT NULL,
  n      INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (day, reason, kind, delay)
);

-- 3. Le petit texte libre facultatif (« Autre », « Il manque quelque chose »), à part et sans lien avec le compte.
--    Effacé au bout de 90 jours.
CREATE TABLE IF NOT EXISTS cancel_texts (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  day        TEXT NOT NULL,
  reason     TEXT NOT NULL,
  text       TEXT NOT NULL,
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_cancel_texts_created ON cancel_texts (created_at);
CREATE INDEX IF NOT EXISTS idx_subscriptions_cancel_seen ON subscriptions (cancel_seen_at);
