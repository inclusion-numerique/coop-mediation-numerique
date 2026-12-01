'use server'

import { actionBuilder } from '@/configuration/nextjs'
import { signaler } from '@/configuration/telemetry/serveur'
import { withAuth } from '@/features/authentification/middlewares/with-auth'
import { RETIRER_UN_MEMBRE_ERRORS } from '@/features/equipe/abilities/retirer-un-membre/action/retirer-un-membre.errors'
import { RetirerUnMembreValidation } from '@/features/equipe/abilities/retirer-un-membre/action/retirer-un-membre.validation'
import { retirerUnMembre } from '@/features/equipe/abilities/retirer-un-membre/domain/retirer-un-membre'
import { archiverLAdhesion } from '@/features/equipe/abilities/retirer-un-membre/implementations/prisma/archiver-l-adhesion.mutation'
import {
  CoordinateurId,
  type GarderLesTagsDeLEquipe,
  MediateurId,
  UtilisateurId,
} from '@/features/equipe/domain'
import { lireLesAdhesionsDeLaPaire } from '@/features/equipe/implementations/prisma/adhesion.query'
import { gestionnaireDe } from '@/features/equipe/implementations/session'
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

export const retirerUnMembreAction = actionBuilder()
  .use(withAuth())
  .use(withMaintenance())
  .use(withInput(RetirerUnMembreValidation))
  .execute(
    fromResult(
      async ({ user, input }) => {
        const retrait = await retirerUnMembre({
          lireLesAdhesionsDeLaPaire,
          archiverLAdhesion,
          garderLesTagsDeLEquipe,
        })({
          mediateurId: MediateurId(input.mediateurId),
          coordinateurId: CoordinateurId(input.coordinateurId),
          gestionnaire: gestionnaireDe(user),
          auteurId: UtilisateurId(user.id),
          maintenant: new Date(),
        })
        return retrait.success ? success(undefined) : retrait
      },
      { onError: RETIRER_UN_MEMBRE_ERRORS },
    ),
  )
