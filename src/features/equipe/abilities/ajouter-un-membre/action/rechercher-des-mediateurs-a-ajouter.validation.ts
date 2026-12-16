import { z } from 'zod'
import { TexteDeRecherche } from '@/libraries/saisie'

export const RechercherDesMediateursAAjouterValidation = z.object({
  coordinateurId: z.guid(),
  recherche: TexteDeRecherche.trim().min(2),
})
