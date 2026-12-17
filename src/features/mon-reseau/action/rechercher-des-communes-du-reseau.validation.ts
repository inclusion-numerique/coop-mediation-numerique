import { z } from 'zod'
import { TexteDeRecherche } from '@/libraries/saisie'

export const RechercherDesCommunesDuReseauValidation = z.object({
  departement: z.string().max(3),
  recherche: TexteDeRecherche,
})
