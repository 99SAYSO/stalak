-- 0029 : la version de Stalak de chaque visite (Comptes, 3/12, tableau de bord v2 ; docs/handoff/compte-dashboard-v2.md).
-- Le site envoie la version (fichier VERSION, ex. v6) avec chaque visite ; avant cette migration, ou sans version, le tableau
-- range la visite dans la version en ligne ce jour-là. N'efface rien.
ALTER TABLE visits ADD COLUMN av TEXT;
