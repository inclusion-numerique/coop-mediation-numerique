'use server'

import {
  withAuth,
  withMediateur,
} from '@/configuration/authentification/serveur'
import { actionBuilder } from '@/configuration/nextjs'
import { ModifierBeneficiaireValidation } from '@/features/beneficiaire/abilities/modifier-beneficiaire/action/modifier-beneficiaire.validation'
import { modifierBeneficiaire } from '@/features/beneficiaire/abilities/modifier-beneficiaire/domain/modifier-beneficiaire'
import { creationDuBeneficiaire } from '@/features/beneficiaire/abilities/modifier-beneficiaire/implementations/prisma/creation-du-beneficiaire.query'
import { enregistrerLaModification } from '@/features/beneficiaire/abilities/modifier-beneficiaire/implementations/prisma/enregistrer-la-modification.mutation'
import { MediateurId } from '@/features/beneficiaire/domain/mediateur-id'
import { withMaintenance } from '@/features/maintenance-mode/middlewares/with-maintenance'
import { fromResult, withInput } from '@/libraries/nextjs'

export const modifierBeneficiaireAction = actionBuilder(
  'beneficiaire:modifier-beneficiaire',
)
  .use(withAuth())
  .use(withMaintenance())
  .use(withMediateur())
  .use(withInput(ModifierBeneficiaireValidation))
  .execute(
    fromResult(async ({ input, mediateur }) =>
      modifierBeneficiaire({
        creationDuBeneficiaire,
        enregistrerLaModification,
      })({
        beneficiaire: input,
        mediateurId: MediateurId(mediateur.id),
        maintenant: new Date(),
      }),
    ),
  )
