import { z } from 'zod'
import { TexteCourt, TexteDeRecherche } from '@/libraries/saisie'
import { GENRES_DE_LIEU } from '../domain'

export const RechercherLesLieuxDesStatistiquesValidation = z.object({
  genre: z.enum(GENRES_DE_LIEU),
  recherche: TexteDeRecherche,
})

export const RechercherLesLieuxDuPartageValidation =
  RechercherLesLieuxDesStatistiquesValidation.extend({
    partage: TexteCourt,
  })

export type RechercheDeLieuxDesStatistiques = z.input<
  typeof RechercherLesLieuxDesStatistiquesValidation
>
