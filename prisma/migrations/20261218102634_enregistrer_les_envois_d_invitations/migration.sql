CREATE TABLE "coop"."envois_invitations_equipes" (
    "id" UUID NOT NULL,
    "coordinateur_id" UUID NOT NULL,
    "email" TEXT NOT NULL,
    "envoye_le" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "envois_invitations_equipes_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "envois_invitations_equipes_coordinateur_id_envoye_le_idx" ON "coop"."envois_invitations_equipes"("coordinateur_id", "envoye_le");

ALTER TABLE "coop"."envois_invitations_equipes" ADD CONSTRAINT "envois_invitations_equipes_coordinateur_id_fkey" FOREIGN KEY ("coordinateur_id") REFERENCES "coop"."coordinateurs"("id") ON DELETE CASCADE ON UPDATE CASCADE;
