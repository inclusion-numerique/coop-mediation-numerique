import { z } from 'zod'
import { BeneficiaireId } from '@/features/beneficiaire/domain/beneficiaire-id'

const NOMBRE_MAXIMAL_DE_BENEFICIAIRES_SUPPRIMES = 10_000

export const SupprimerBeneficiairesValidation = z.object({
  ids: z
    .array(BeneficiaireId.schema)
    .min(1)
    .max(NOMBRE_MAXIMAL_DE_BENEFICIAIRES_SUPPRIMES),
})
