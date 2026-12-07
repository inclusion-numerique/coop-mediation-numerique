SET lock_timeout = '10s';

ALTER TABLE "coop"."activites" ADD CONSTRAINT "activites_structure_employeuse_main_id_not_null" CHECK ("structure_employeuse_main_id" IS NOT NULL) NOT VALID;

ALTER TABLE "coop"."activites" ADD CONSTRAINT "activites_structure_employeuse_main_id_restrict_fkey" FOREIGN KEY ("structure_employeuse_main_id") REFERENCES "main"."structure_administrative"("id") ON DELETE RESTRICT ON UPDATE CASCADE NOT VALID;
