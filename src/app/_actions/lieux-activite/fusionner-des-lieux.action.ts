'use server'

import { withAdmin, withAuth } from '@/configuration/authentification/serveur'
import { actionBuilder } from '@/configuration/nextjs'
import { FusionnerDesLieuxValidation } from '@/features/lieux-activite/abilities/fusionner-des-lieux/action/fusionner-des-lieux.validation'
import { fusionnerDesLieux } from '@/features/lieux-activite/abilities/fusionner-des-lieux/domain'
import { fichesAFusionner } from '@/features/lieux-activite/abilities/fusionner-des-lieux/implementations/prisma/fiches-a-fusionner.query'
import { fusionnerLesLieux } from '@/features/lieux-activite/abilities/fusionner-des-lieux/implementations/prisma/fusionner-des-lieux.mutation'
import { mediateursDesLieux } from '@/features/lieux-activite/abilities/fusionner-des-lieux/implementations/prisma/mediateurs-des-lieux.query'
import { LieuId } from '@/features/lieux-activite/domain/identifiants/lieu-id'
import { fromResult, withInput } from '@/libraries/nextjs'
import { success } from '@/libraries/result'

export const fusionnerDesLieuxAction = actionBuilder(
  'lieux-activite:fusionner-des-lieux',
)
  .use(withAuth())
  .use(withAdmin())
  .use(withInput(FusionnerDesLieuxValidation))
  .execute(
    fromResult(async ({ input }) => {
      const fusion = await fusionnerDesLieux({
        fichesAFusionner,
        mediateursDesLieux,
        fusionner: fusionnerLesLieux,
      })({
        source: LieuId(input.sourceStructureId),
        cible: LieuId(input.targetStructureId),
        maintenant: new Date(),
      })

      return fusion.success ? success(undefined) : fusion
    }),
  )
