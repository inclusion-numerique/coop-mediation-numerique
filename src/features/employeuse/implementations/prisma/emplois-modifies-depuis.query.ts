import { prismaClient } from '@/configuration/prisma'
import { UtilisateurId } from '../../domain/utilisateur-id'

// Les personnes dont un contrat, une affectation ou le rattachement au compte
// coop a changé depuis l'instant donné. Une ligne sans date de modification
// est datée de sa création.
export const emploisModifiesDepuis = async (
  depuis: Date,
): Promise<readonly UtilisateurId[]> =>
  (
    await prismaClient.$queryRaw<{ coop_id: string }[]>`
      SELECT DISTINCT personne.coop_id
      FROM main.personne personne
      WHERE personne.coop_id IS NOT NULL
        AND (
          COALESCE(personne.updated_at, personne.created_at) > ${depuis}
          OR EXISTS (
            SELECT 1 FROM main.contrat contrat
            WHERE contrat.personne_id = personne.id
              AND COALESCE(contrat.updated_at, contrat.created_at) > ${depuis}
          )
          OR EXISTS (
            SELECT 1 FROM main.personne_affectations_emploi affectation
            WHERE affectation.personne_id = personne.id
              AND COALESCE(affectation.updated_at, affectation.created_at) > ${depuis}
          )
        )
      ORDER BY personne.coop_id`
  ).map(({ coop_id }) => UtilisateurId(coop_id))
