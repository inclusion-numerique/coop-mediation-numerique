import { z } from 'zod'
import { BeneficiaireId } from '@/features/beneficiaire/domain/beneficiaire-id'
import { TexteDeRecherche } from '@/libraries/saisie'

export const RechercherBeneficiairesValidation = z.object({
  query: TexteDeRecherche,
  excludeIds: z.array(BeneficiaireId.schema).max(1_000).default([]),
})
