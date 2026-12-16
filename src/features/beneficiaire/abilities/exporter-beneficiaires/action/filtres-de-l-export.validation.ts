import { z } from 'zod'
import { TexteDeRecherche } from '@/libraries/saisie'

export const ExportBeneficiairesFilterValidations = z.object({
  recherche: TexteDeRecherche.optional(),
})
