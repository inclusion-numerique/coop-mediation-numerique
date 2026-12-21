'use server'

import {
  withAuth,
  withMediateur,
} from '@/configuration/authentification/serveur'
import { actionBuilder } from '@/configuration/nextjs'
import { recalculerLesPremiersAccompagnements } from '@/features/activites/implementations/prisma/premier-accompagnement.mutation'
import { FusionnerBeneficiairesValidation } from '@/features/beneficiaire/abilities/fusionner-beneficiaires/action/fusionner-beneficiaires.validation'
import { fusionnerBeneficiaires } from '@/features/beneficiaire/abilities/fusionner-beneficiaires/domain/fusionner-beneficiaires'
import {
  enregistrerLaFusion,
  lireLesBeneficiairesAFusionner,
} from '@/features/beneficiaire/abilities/fusionner-beneficiaires/implementations/prisma/index'
import { MediateurId } from '@/features/beneficiaire/domain/mediateur-id'
import { withMaintenance } from '@/features/maintenance-mode/middlewares/with-maintenance'
import { ServerActionError, withInput } from '@/libraries/nextjs'

export const fusionnerBeneficiairesAction = actionBuilder(
  'beneficiaire:fusionner-beneficiaires',
)
  .use(withAuth())
  .use(withMaintenance())
  .use(withMediateur())
  .use(withInput(FusionnerBeneficiairesValidation))
  .execute(async ({ input: { fusions }, mediateur }) => {
    const mediateurId = MediateurId(mediateur.id)
    const maintenant = new Date()
    const fusionner = fusionnerBeneficiaires({
      lireLesBeneficiairesAFusionner,
      enregistrerLaFusion: enregistrerLaFusion(
        recalculerLesPremiersAccompagnements,
      ),
    })
    const results = await fusions.reduce<
      Promise<readonly Awaited<ReturnType<typeof fusionner>>[]>
    >(
      async (precedents, fusion) => [
        ...(await precedents),
        await fusionner({ ...fusion, mediateurId, maintenant }),
      ],
      Promise.resolve([]),
    )

    const firstError = results.find((result) => !result.success)

    return firstError && !firstError.success
      ? ServerActionError<typeof firstError.error._tag>(firstError.error._tag)
      : results.filter((r) => r.success).map((r) => r.data.destinationId)
  })
