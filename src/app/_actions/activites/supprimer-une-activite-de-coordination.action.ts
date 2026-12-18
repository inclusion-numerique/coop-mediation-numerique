'use server'

import { withAuth } from '@/configuration/authentification/serveur'
import { actionBuilder } from '@/configuration/nextjs'
import { SupprimerUneActiviteDeCoordinationValidation } from '@/features/activites/abilities/supprimer-une-activite-de-coordination/action/supprimer-une-activite-de-coordination.validation'
import { supprimerUneActiviteDeCoordination } from '@/features/activites/abilities/supprimer-une-activite-de-coordination/domain/supprimer-une-activite-de-coordination'
import { activiteDeCoordinationEnregistree } from '@/features/activites/abilities/supprimer-une-activite-de-coordination/implementations/prisma/activite-de-coordination-enregistree.query'
import { supprimerLActiviteDeCoordination } from '@/features/activites/abilities/supprimer-une-activite-de-coordination/implementations/prisma/supprimer-une-activite-de-coordination.mutation'
import {
  ActiviteDeCoordinationId,
  CoordinateurId,
  UtilisateurId,
} from '@/features/activites/domain'
import { withMaintenance } from '@/features/maintenance-mode/middlewares/with-maintenance'
import { fromResult, withInput } from '@/libraries/nextjs'
import { success } from '@/libraries/result'

export const supprimerUneActiviteDeCoordinationAction = actionBuilder(
  'activites:supprimer-une-activite-de-coordination',
)
  .use(withAuth())
  .use(withMaintenance())
  .use(withInput(SupprimerUneActiviteDeCoordinationValidation))
  .execute(
    fromResult(async ({ user, input }) => {
      const supprimee = await supprimerUneActiviteDeCoordination({
        activiteEnregistree: activiteDeCoordinationEnregistree,
        supprimer: supprimerLActiviteDeCoordination(UtilisateurId(user.id)),
      })({
        activiteId: ActiviteDeCoordinationId(input.activiteId),
        coordinateurId:
          user.coordinateur == null
            ? null
            : CoordinateurId(user.coordinateur.id),
        maintenant: new Date(),
      })
      return supprimee.success ? success(undefined) : supprimee
    }),
  )
