-- Un CRA v1 a été saisi par un conseiller numérique : il compte pour le
-- dispositif. Le figer ici retire ces activités du premier passage du job de
-- recalage, qui les garderait sinon toutes en mémoire.
UPDATE "activites" SET "conseiller_numerique" = true
WHERE "v1_cra_id" IS NOT NULL AND "conseiller_numerique" = false;
