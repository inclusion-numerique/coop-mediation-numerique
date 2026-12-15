SET lock_timeout = '10s';

ALTER TABLE "coop"."rdvs" ALTER COLUMN "raw_data" SET DEFAULT '{}';

UPDATE "coop"."rdvs" SET "raw_data" = '{}' WHERE "raw_data" <> '{}'::jsonb;
