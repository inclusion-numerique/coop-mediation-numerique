import { z } from 'zod'
import { TexteCourt, TexteDeRecherche } from '@/libraries/saisie'

const NOMBRE_MAXIMAL_DE_TAGS_EXCLUS = 1000

export const RechercherDesTagsValidation = z.object({
  recherche: TexteDeRecherche,
  exclus: z.array(z.guid()).max(NOMBRE_MAXIMAL_DE_TAGS_EXCLUS).default([]),
})

export const RechercherDesTagsDuPartageValidation =
  RechercherDesTagsValidation.extend({ partage: TexteCourt })
