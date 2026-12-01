CREATE TYPE "coop"."rdv_modele_supprime" AS ENUM ('rdv', 'usager');

ALTER TABLE "coop"."rdvs" ADD COLUMN "etat_lu_le" TIMESTAMP(3);

ALTER TABLE "coop"."rdv_users" ADD COLUMN "etat_lu_le" TIMESTAMP(3),
ADD COLUMN "city_code" TEXT,
ADD COLUMN "post_code" TEXT,
ADD COLUMN "city_name" TEXT;

ALTER TABLE "coop"."rdv_lieux" ADD COLUMN "etat_lu_le" TIMESTAMP(3);

ALTER TABLE "coop"."rdv_motifs" ADD COLUMN "etat_lu_le" TIMESTAMP(3);

ALTER TABLE "coop"."rdv_sync_logs" ADD COLUMN "rdvs_ignored" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN "users_ignored" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN "motifs_ignored" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN "lieux_ignored" INTEGER NOT NULL DEFAULT 0;

CREATE TABLE "coop"."rdv_suppressions" (
    "modele" "coop"."rdv_modele_supprime" NOT NULL,
    "id" INTEGER NOT NULL,
    "supprime_le" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "rdv_suppressions_pkey" PRIMARY KEY ("modele","id")
);

CREATE INDEX "rdv_suppressions_supprime_le_idx" ON "coop"."rdv_suppressions"("supprime_le");
