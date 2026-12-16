import { z } from 'zod'
import { TexteDeRecherche } from '@/libraries/saisie'

export const RechercherUneStructureEmployeuseValidation = z.object({
  query: TexteDeRecherche,
})
