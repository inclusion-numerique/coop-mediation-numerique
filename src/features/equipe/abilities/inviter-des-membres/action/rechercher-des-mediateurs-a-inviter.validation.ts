import { z } from 'zod'
import { TexteDeRecherche } from '@/libraries/saisie'

export const RechercherDesMediateursAInviterValidation = z.object({
  recherche: TexteDeRecherche,
})
