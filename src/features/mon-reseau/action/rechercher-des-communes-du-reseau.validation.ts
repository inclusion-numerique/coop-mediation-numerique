import { z } from 'zod'
import { TexteDeRecherche } from '@/libraries/saisie'

const CODE_DE_DEPARTEMENT_MAX_LENGTH = 3

export const RechercherDesCommunesDuReseauValidation = z.object({
  departement: z.string().max(CODE_DE_DEPARTEMENT_MAX_LENGTH),
  recherche: TexteDeRecherche,
})
