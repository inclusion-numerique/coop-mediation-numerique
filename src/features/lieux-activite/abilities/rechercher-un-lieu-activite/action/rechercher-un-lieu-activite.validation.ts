import { z } from 'zod'
import { TexteDeRecherche } from '@/libraries/saisie'

export const RechercherUnLieuActiviteValidation = z.object({
  recherche: TexteDeRecherche,
})
