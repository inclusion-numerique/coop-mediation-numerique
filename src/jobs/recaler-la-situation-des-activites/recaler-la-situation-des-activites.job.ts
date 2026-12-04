import z from 'zod'

export const RecalerLaSituationDesActivitesJobValidation = z.object({
  name: z.literal('recaler-la-situation-des-activites'),
  // `complet` recale tous les médiateurs, comme au premier passage, au lieu
  // de ceux dont l'emploi a changé depuis la dernière exécution réussie.
  payload: z.object({ complet: z.literal(true).optional() }).optional(),
})
