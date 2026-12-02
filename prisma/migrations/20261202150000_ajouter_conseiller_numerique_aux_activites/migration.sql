-- Statut conseiller numérique du médiateur à la date de l'activité, figé à la saisie.
-- Ajout instantané (valeur par défaut constante). Jusqu'au premier passage du job de recalage,
-- livré ensuite, l'historique reste à false : aucun lecteur ne consulte encore la colonne.
ALTER TABLE "activites" ADD COLUMN "conseiller_numerique" BOOLEAN NOT NULL DEFAULT false;
