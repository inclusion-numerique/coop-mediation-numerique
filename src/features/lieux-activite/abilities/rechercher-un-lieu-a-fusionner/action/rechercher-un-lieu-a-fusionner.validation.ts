import { z } from 'zod'
import { TexteDeRecherche } from '@/libraries/saisie'

export const RechercherUnLieuAFusionnerValidation = z.object({
  recherche: TexteDeRecherche,
})
