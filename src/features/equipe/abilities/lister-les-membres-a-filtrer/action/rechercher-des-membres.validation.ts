import { z } from 'zod'
import { TexteDeRecherche } from '@/libraries/saisie'

export const RechercherDesMembresValidation = z.object({
  recherche: TexteDeRecherche,
})
