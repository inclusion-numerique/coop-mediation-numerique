'use server'

import { withAuth } from '@/configuration/authentification/serveur'
import { actionBuilder } from '@/configuration/nextjs'
import { SupprimerUnAncienMembreValidation } from '@/features/equipe/abilities/supprimer-un-ancien-membre/action/supprimer-un-ancien-membre.validation'
import { supprimerUnAncienMembre } from '@/features/equipe/abilities/supprimer-un-ancien-membre/domain/supprimer-un-ancien-membre'
import { supprimerLesAdhesionsArchivees } from '@/features/equipe/abilities/supprimer-un-ancien-membre/implementations/prisma/supprimer-les-adhesions-archivees.mutation'
import {
  CoordinateurId,
  MediateurId,
  UtilisateurId,
} from '@/features/equipe/domain'
import { lireLesAdhesionsDeLaPaire } from '@/features/equipe/implementations/prisma/adhesion.query'
import { gestionnaireDe } from '@/features/equipe/implementations/session'
import { withMaintenance } from '@/features/maintenance-mode/middlewares/with-maintenance'
import { fromResult, withInput } from '@/libraries/nextjs'
import { success } from '@/libraries/result'

export const supprimerUnAncienMembreAction = actionBuilder(
  'equipe:supprimer-un-ancien-membre',
)
  .use(withAuth())
  .use(withMaintenance())
  .use(withInput(SupprimerUnAncienMembreValidation))
  .execute(
    fromResult(async ({ user, input }) => {
      const suppression = await supprimerUnAncienMembre({
        lireLesAdhesionsDeLaPaire,
        supprimerLesAdhesionsArchivees,
      })({
        mediateurId: MediateurId(input.mediateurId),
        coordinateurId: CoordinateurId(input.coordinateurId),
        gestionnaire: gestionnaireDe(user),
        auteurId: UtilisateurId(user.id),
      })
      return suppression.success ? success(undefined) : suppression
    }),
  )
