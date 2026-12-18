'use server'

import { withAuth } from '@/configuration/authentification/serveur'
import { actionBuilder } from '@/configuration/nextjs'
import { AnnulerUneInvitationValidation } from '@/features/equipe/abilities/annuler-une-invitation/action/annuler-une-invitation.validation'
import { annulerUneInvitation } from '@/features/equipe/abilities/annuler-une-invitation/domain/annuler-une-invitation'
import { supprimerLInvitation } from '@/features/equipe/abilities/annuler-une-invitation/implementations/prisma/supprimer-l-invitation.mutation'
import {
  CoordinateurId,
  Courriel,
  ReferenceInvitation,
  UtilisateurId,
} from '@/features/equipe/domain'
import { lireUneInvitation } from '@/features/equipe/implementations/prisma/invitation.query'
import { gestionnaireDe } from '@/features/equipe/implementations/session'
import { withMaintenance } from '@/features/maintenance-mode/middlewares/with-maintenance'
import { fromResult, withInput } from '@/libraries/nextjs'
import { success } from '@/libraries/result'

export const annulerUneInvitationAction = actionBuilder(
  'equipe:annuler-une-invitation',
)
  .use(withAuth())
  .use(withMaintenance())
  .use(withInput(AnnulerUneInvitationValidation))
  .execute(
    fromResult(async ({ user, input }) => {
      const annulation = await annulerUneInvitation({
        lireUneInvitation,
        supprimerLInvitation,
      })({
        reference: ReferenceInvitation({
          email: Courriel(input.email),
          coordinateurId: CoordinateurId(input.coordinateurId),
        }),
        gestionnaire: gestionnaireDe(user),
        auteurId: UtilisateurId(user.id),
      })
      return annulation.success ? success(undefined) : annulation
    }),
  )
