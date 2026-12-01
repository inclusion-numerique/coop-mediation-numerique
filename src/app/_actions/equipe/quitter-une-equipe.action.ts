'use server'

import { actionBuilder } from '@/configuration/nextjs'
import { signaler } from '@/configuration/telemetry/serveur'
import { withAuth } from '@/features/authentification/middlewares/with-auth'
import { withMediateur } from '@/features/authentification/middlewares/with-mediateur'
import { QUITTER_UNE_EQUIPE_ERRORS } from '@/features/equipe/abilities/quitter-une-equipe/action/quitter-une-equipe.errors'
import { QuitterUneEquipeValidation } from '@/features/equipe/abilities/quitter-une-equipe/action/quitter-une-equipe.validation'
import { quitterUneEquipe } from '@/features/equipe/abilities/quitter-une-equipe/domain/quitter-une-equipe'
import { prevenirDuDepart } from '@/features/equipe/abilities/quitter-une-equipe/implementations/email'
import { enregistrerLeDepart } from '@/features/equipe/abilities/quitter-une-equipe/implementations/prisma/enregistrer-le-depart.mutation'
import { lireLePartant } from '@/features/equipe/abilities/quitter-une-equipe/implementations/prisma/partant.query'
import {
  CoordinateurId,
  type GarderLesTagsDeLEquipe,
  MediateurId,
  UtilisateurId,
} from '@/features/equipe/domain'
import { lireLesAdhesionsDeLaPaire } from '@/features/equipe/implementations/prisma/adhesion.query'
import { lireLeCoordinateur } from '@/features/equipe/implementations/prisma/coordinateur.query'
import { withMaintenance } from '@/features/maintenance-mode/middlewares/with-maintenance'
import { garderLesTagsDUneEquipeQuittee } from '@/features/tags/abilities/garder-les-tags-d-une-equipe-quittee/domain/garder-les-tags-d-une-equipe-quittee'
import { appliquerLEssaimage } from '@/features/tags/abilities/garder-les-tags-d-une-equipe-quittee/implementations/prisma/appliquer-l-essaimage.mutation'
import { lireLEquipeQuittee } from '@/features/tags/abilities/garder-les-tags-d-une-equipe-quittee/implementations/prisma/equipe-quittee.query'
import { lireLesTagsDetenus } from '@/features/tags/implementations/prisma/tags-detenus.query'
import { fromResult, withInput } from '@/libraries/nextjs'
import { success } from '@/libraries/result'

const garderLesTagsDeLEquipe: GarderLesTagsDeLEquipe = async (paire) => {
  try {
    await garderLesTagsDUneEquipeQuittee({
      lireLEquipeQuittee,
      lireLesTagsDetenus,
      appliquerLEssaimage,
    })(paire)
  } catch (erreur) {
    signaler(erreur)
  }
}

export const quitterUneEquipeAction = actionBuilder()
  .use(withAuth())
  .use(withMaintenance())
  .use(withMediateur())
  .use(withInput(QuitterUneEquipeValidation))
  .execute(
    fromResult(
      async ({ user, mediateur, input }) => {
        const depart = await quitterUneEquipe({
          lireLesAdhesionsDeLaPaire,
          enregistrerLeDepart,
          garderLesTagsDeLEquipe,
          lireLeCoordinateur,
          lireLePartant,
          prevenirDuDepart,
        })({
          mediateurId: MediateurId(mediateur.id),
          coordinateurId: CoordinateurId(input.coordinateurId),
          auteurId: UtilisateurId(user.id),
          maintenant: new Date(),
        })
        return depart.success ? success(undefined) : depart
      },
      { onError: QUITTER_UNE_EQUIPE_ERRORS },
    ),
  )
