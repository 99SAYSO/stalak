-- 0034 : deux essais marqués « devenu payant » sans aucun prélèvement (relevé du Chef, 7/12). Comptes, 8/12.
-- N'efface rien. Voir docs/handoff/compte-essais-faux-payes.md.
--
-- En production, au 8/12, cela touche exactement 2 abonnements, passés en fin d'essai AVANT le correctif du 6/12 (18 h 12) :
--   sub_01m8az5eddp2br3zms8nv38bma (past_due, essai fini le 3/12) et sub_01m8m1strrhd840kfsp47brfby (canceled, fini le 6/12).
-- Paddle a dit « active » puis « past_due » une à trois secondes après (carte refusée) ; aucun paiement reçu depuis.
-- Règle : celle du correctif (trial.js paidSinceTrialEnd) — « paid » sans paiement de plus de 0 depuis la fin de l'essai
-- (1 h de marge) devient « failed ». Effet : le premier n'a plus Pro tant que Paddle n'a pas réussi à prélever.
UPDATE subscriptions SET trial_result = 'failed'
WHERE trial_result = 'paid' AND trial_ends_at IS NOT NULL
  AND NOT EXISTS (SELECT 1 FROM payments p WHERE p.subscription_id = subscriptions.id AND p.total > 0
                  AND p.billed_at >= subscriptions.trial_ends_at - 3600000);

-- 10/12 (branche compte/fin-essai) : les compteurs du tableau comptés deux fois (Paddle envoie deux messages pour un même
-- changement, lus en même temps ; corrigé dans trial.js). Valeurs lues en production le 10/12 ; chaque ligne ne change que si
-- elle a encore la valeur doublée (relancer la migration ne fait rien de plus).
UPDATE daily_counts SET n = 1 WHERE name = 'trial_failed' AND day = '2026-12-08' AND n = 2;
UPDATE daily_counts SET n = 1 WHERE name = 'trial_failed' AND day = '2026-12-09' AND n = 2;
UPDATE daily_counts SET n = 1 WHERE name = 'trial_paid' AND day = '2026-12-03' AND n = 2;
UPDATE daily_counts SET n = 2 WHERE name = 'trial_paid' AND day = '2026-12-06' AND n = 4;
UPDATE daily_counts SET n = 1 WHERE name = 'trial_paid' AND day = '2026-12-08' AND n = 2;
UPDATE daily_counts SET n = 2 WHERE name = 'trial_paid' AND day = '2026-12-09' AND n = 3;
