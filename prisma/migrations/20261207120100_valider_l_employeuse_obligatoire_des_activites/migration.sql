SET lock_timeout = '10s';

ALTER TABLE "coop"."activites" VALIDATE CONSTRAINT "activites_structure_employeuse_main_id_not_null";

ALTER TABLE "coop"."activites" VALIDATE CONSTRAINT "activites_structure_employeuse_main_id_restrict_fkey";
