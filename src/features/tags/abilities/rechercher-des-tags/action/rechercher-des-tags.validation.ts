import { z } from 'zod'
import { TexteCourt, TexteDeRecherche } from '@/libraries/saisie'

export const RechercherDesTagsValidation = z.object({
  recherche: TexteDeRecherche,
  exclus: z.array(z.guid()).max(1000).default([]),
})

export const RechercherDesTagsDuPartageValidation =
  RechercherDesTagsValidation.extend({ partage: TexteCourt })
