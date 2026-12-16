import { z } from 'zod'
import { TexteDeRecherche } from '@/libraries/saisie'

export const RechercherDesCoordinateursValidation = z.object({
  recherche: TexteDeRecherche.trim().min(3),
})
