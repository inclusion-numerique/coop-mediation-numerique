ALTER TABLE "coop"."rdv_accounts" ADD COLUMN "lie_par_usurpateur_id" UUID;

CREATE INDEX "rdv_accounts_lie_par_usurpateur_id_idx" ON "coop"."rdv_accounts"("lie_par_usurpateur_id");

ALTER TABLE "coop"."rdv_accounts" ADD CONSTRAINT "rdv_accounts_lie_par_usurpateur_id_fkey" FOREIGN KEY ("lie_par_usurpateur_id") REFERENCES "coop"."users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
