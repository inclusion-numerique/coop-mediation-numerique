import { z } from 'zod'
import { TexteDeRecherche } from '@/libraries/saisie'

export const RechercherDesLieuxValidation = z.object({
  recherche: TexteDeRecherche.trim().min(3),
})
