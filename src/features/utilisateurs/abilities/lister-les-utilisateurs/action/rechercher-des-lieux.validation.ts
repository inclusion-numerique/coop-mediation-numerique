import { z } from 'zod'
import { RECHERCHE_MIN_LENGTH, TexteDeRecherche } from '@/libraries/saisie'

export const RechercherDesLieuxValidation = z.object({
  recherche: TexteDeRecherche.trim().min(RECHERCHE_MIN_LENGTH),
})
