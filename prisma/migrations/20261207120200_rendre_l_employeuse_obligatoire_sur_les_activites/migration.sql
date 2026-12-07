SET lock_timeout = '10s';

ALTER TABLE "coop"."activites" ALTER COLUMN "structure_employeuse_main_id" SET NOT NULL;

ALTER TABLE "coop"."activites" DROP CONSTRAINT "activites_structure_employeuse_main_id_not_null";

ALTER TABLE "coop"."activites" DROP CONSTRAINT "activites_structure_employeuse_main_id_fkey";

ALTER TABLE "coop"."activites" RENAME CONSTRAINT "activites_structure_employeuse_main_id_restrict_fkey" TO "activites_structure_employeuse_main_id_fkey";
