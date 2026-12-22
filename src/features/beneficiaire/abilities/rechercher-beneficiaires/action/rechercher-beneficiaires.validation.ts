import { z } from 'zod'
import { BeneficiaireId } from '@/features/beneficiaire/domain/beneficiaire-id'
import { TexteDeRecherche } from '@/libraries/saisie'

const NOMBRE_MAXIMAL_DE_BENEFICIAIRES_EXCLUS = 1000

export const RechercherBeneficiairesValidation = z.object({
  query: TexteDeRecherche,
  excludeIds: z
    .array(BeneficiaireId.schema)
    .max(NOMBRE_MAXIMAL_DE_BENEFICIAIRES_EXCLUS)
    .default([]),
})
