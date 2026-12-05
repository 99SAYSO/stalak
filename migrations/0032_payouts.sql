-- 0032 : « Mes versements » (tableau de bord v2, Comptes, 5/12 ; docs/handoff/compte-versements.md). N'efface rien.
-- Que des totaux : aucune donnée de client (le rapport Paddle contient des e-mails, ils ne sont jamais gardés).

-- 1. Ce qui revient vraiment au propriétaire pour chaque paiement / remboursement, dans la monnaie de son solde Paddle
--    (Paddle « payout_totals » : après taxes et frais, converti par Paddle à son propre taux).
ALTER TABLE payments ADD COLUMN payout_earnings INTEGER;   -- en centimes, monnaie du solde
ALTER TABLE payments ADD COLUMN payout_currency TEXT;
ALTER TABLE refunds ADD COLUMN payout_earnings INTEGER;    -- ce que le remboursement retire, en centimes (positif)
ALTER TABLE refunds ADD COLUMN payout_currency TEXT;

-- 2. Les versements de Paddle sur le compte bancaire, lus dans le rapport « payout reconciliation » de Paddle (une ligne par
--    versement : sa référence, sa date de création, sa période, son montant).
CREATE TABLE IF NOT EXISTS payouts (
  ref           TEXT PRIMARY KEY,      -- remittance reference de Paddle
  env           TEXT NOT NULL,
  created_at    INTEGER,               -- quand Paddle a créé le versement (ms)
  period_start  INTEGER,
  period_end    INTEGER,
  currency      TEXT NOT NULL,
  amount        INTEGER NOT NULL,      -- en centimes, monnaie du solde
  movements     INTEGER NOT NULL DEFAULT 0,
  fetched_at    INTEGER NOT NULL
);

-- 3. Les rapports demandés à Paddle (ils se préparent en quelques minutes) et l'état de la dernière relecture.
CREATE TABLE IF NOT EXISTS paddle_reports (
  id          TEXT PRIMARY KEY,        -- rep_… de Paddle
  env         TEXT NOT NULL,
  status      TEXT NOT NULL,           -- pending | ready | done | failed
  created_at  INTEGER NOT NULL,
  done_at     INTEGER,
  error       TEXT
);
