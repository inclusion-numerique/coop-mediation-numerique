ALTER TYPE "coop"."mutation_name" ADD VALUE IF NOT EXISTS 'confirmer_employeuse_apres_rupture';

ALTER TABLE "coop"."mediateurs" ADD COLUMN "employeuse_confirmee_le" TIMESTAMP(3);

UPDATE "coop"."mediateurs" AS mediateur
SET "employeuse_confirmee_le" = now()
FROM "coop"."users" AS utilisateur
JOIN "main"."personne" AS personne ON personne.coop_id = utilisateur.id
JOIN LATERAL (
  SELECT max(contrat.date_rupture) AS derniere
  FROM "main"."contrat" AS contrat
  WHERE contrat.personne_id = personne.id
    AND contrat.date_rupture <= (now() AT TIME ZONE 'Europe/Paris')::date
) AS rupture ON true
WHERE mediateur.user_id = utilisateur.id
  AND rupture.derniere < (now() AT TIME ZONE 'Europe/Paris')::date - INTERVAL '1 year';

CREATE OR REPLACE VIEW coop.employeuse_actuelle AS
SELECT DISTINCT ON (a.personne_id)
  a.personne_id,
  a.structure_administrative_id,
  a.source,
  COALESCE(
    NULLIF(TRIM(sa.denomination_antenne), ''),
    NULLIF(TRIM(sa.denomination_sirene), '')
  ) AS nom,
  CASE
    WHEN REGEXP_REPLACE(ad.code_postal, '\s', '', 'g') ~ '^\d{5}$'
      AND TRIM(ad.nom_commune) <> ''
      AND UPPER(TRIM(ad.code_insee)) ~ '^(\d{5}|2[AB]\d{3})$'
    THEN UPPER(TRIM(ad.code_insee))
  END AS code_insee
FROM main.personne_affectations_emploi a
JOIN main.structure_administrative sa ON sa.id = a.structure_administrative_id
LEFT JOIN main.adresse ad ON ad.id = sa.adresse_id
LEFT JOIN LATERAL (
  SELECT max(c.date_rupture) AS derniere
  FROM main.contrat c
  WHERE c.personne_id = a.personne_id
    AND c.date_rupture <= (now() AT TIME ZONE 'Europe/Paris')::date
    AND NOT EXISTS (
      SELECT 1 FROM main.contrat actif
      WHERE actif.personne_id = a.personne_id
        AND (actif.date_debut IS NULL OR actif.date_debut <= now())
        AND (actif.date_rupture IS NULL OR actif.date_rupture > (now() AT TIME ZONE 'Europe/Paris')::date)
    )
) rupture ON true
WHERE a.est_active
ORDER BY
  a.personne_id,
  CASE
    WHEN LOWER(TRIM(a.source)) = 'coop' AND a.created_at >= rupture.derniere THEN 0
    WHEN LOWER(TRIM(a.source)) = 'idposte' THEN 1
    WHEN LOWER(TRIM(a.source)) = 'coop' THEN 2
    ELSE 3
  END,
  a.created_at DESC NULLS LAST,
  a.id DESC;
