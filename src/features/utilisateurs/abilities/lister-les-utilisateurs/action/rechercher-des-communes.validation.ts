import { z } from 'zod'
import { TexteDeRecherche } from '@/libraries/saisie'

export const RechercherDesCommunesValidation = z.object({
  recherche: TexteDeRecherche.trim().min(2),
})
