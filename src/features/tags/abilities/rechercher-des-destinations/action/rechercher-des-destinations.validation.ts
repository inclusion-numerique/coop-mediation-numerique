import { z } from 'zod'
import { TexteDeRecherche } from '@/libraries/saisie'

export const RechercherDesDestinationsValidation = z.object({
  sourceId: z.guid(),
  recherche: TexteDeRecherche,
})
