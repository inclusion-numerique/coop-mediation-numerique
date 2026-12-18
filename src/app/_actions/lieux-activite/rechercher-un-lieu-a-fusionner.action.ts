'use server'

import { withAdmin, withAuth } from '@/configuration/authentification/serveur'
import { actionBuilder } from '@/configuration/nextjs'
import { RechercherUnLieuAFusionnerValidation } from '@/features/lieux-activite/abilities/rechercher-un-lieu-a-fusionner/action/rechercher-un-lieu-a-fusionner.validation'
import { lieuxAFusionner } from '@/features/lieux-activite/abilities/rechercher-un-lieu-a-fusionner/implementations/prisma/lieux-a-fusionner.query'
import { lieuxAFusionnerAffiches } from '@/features/lieux-activite/abilities/rechercher-un-lieu-a-fusionner/ui/presenters/lieu-a-fusionner.presenter'
import { withInput } from '@/libraries/nextjs'

export const rechercherUnLieuAFusionnerAction = actionBuilder(
  'lieux-activite:rechercher-un-lieu-a-fusionner',
)
  .use(withAuth())
  .use(withAdmin())
  .use(withInput(RechercherUnLieuAFusionnerValidation))
  .execute(async ({ input }) =>
    lieuxAFusionnerAffiches(await lieuxAFusionner(input.recherche)),
  )
