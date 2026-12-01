CREATE UNIQUE INDEX "beneficiaires_mediateur_id_rdv_user_id_key" ON "coop"."beneficiaires"("mediateur_id", "rdv_user_id") WHERE suppression IS NULL AND rdv_user_id IS NOT NULL;
