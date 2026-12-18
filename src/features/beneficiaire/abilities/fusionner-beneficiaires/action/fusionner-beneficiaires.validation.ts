import { z } from 'zod'
import { BeneficiaireId } from '@/features/beneficiaire/domain/beneficiaire-id'

const NOMBRE_MAXIMAL_DE_BENEFICIAIRES_FUSIONNES = 10_000

export const FusionnerBeneficiairesValidation = z.object({
  fusions: z
    .array(
      z.object({
        sourceId: BeneficiaireId.schema,
        destinationId: BeneficiaireId.schema,
      }),
    )
    .min(1)
    .max(NOMBRE_MAXIMAL_DE_BENEFICIAIRES_FUSIONNES),
})
