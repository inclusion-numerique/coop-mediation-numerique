import { z } from 'zod'
import { TexteCourt, TexteDeRecherche } from '@/libraries/saisie'

export const RechercherLesEmployeusesDesActivitesValidation = z.object({
  recherche: TexteDeRecherche,
  exclues: z.array(z.string().regex(/^\d{1,10}$/)).max(1_000),
})

export const RechercherLesEmployeusesDuPartageValidation =
  RechercherLesEmployeusesDesActivitesValidation.extend({
    partage: TexteCourt,
  })

export type RechercheDEmployeusesDesActivites = z.input<
  typeof RechercherLesEmployeusesDesActivitesValidation
>
