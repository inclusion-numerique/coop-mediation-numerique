import { z } from 'zod'
import { TexteCourt, TexteDeRecherche } from '@/libraries/saisie'

const NOMBRE_MAXIMAL_D_EMPLOYEUSES_EXCLUES = 1000

export const RechercherLesEmployeusesDesActivitesValidation = z.object({
  recherche: TexteDeRecherche,
  exclues: z
    .array(z.string().regex(/^\d{1,10}$/))
    .max(NOMBRE_MAXIMAL_D_EMPLOYEUSES_EXCLUES),
})

export const RechercherLesEmployeusesDuPartageValidation =
  RechercherLesEmployeusesDesActivitesValidation.extend({
    partage: TexteCourt,
  })

export type RechercheDEmployeusesDesActivites = z.input<
  typeof RechercherLesEmployeusesDesActivitesValidation
>
