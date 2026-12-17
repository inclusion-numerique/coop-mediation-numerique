import { z } from 'zod'
import { TexteDeRecherche } from '@/libraries/saisie'

export const RechercherDesLieuxAAjouterValidation = z.object({
  recherche: TexteDeRecherche,
})
