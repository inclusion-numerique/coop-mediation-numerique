import { z } from 'zod'
import { TexteDeRecherche } from '@/libraries/saisie'

export const RechercherDesComptesAFusionnerValidation = z.object({
  recherche: TexteDeRecherche.trim().min(2),
  cibleId: z.guid(),
})
