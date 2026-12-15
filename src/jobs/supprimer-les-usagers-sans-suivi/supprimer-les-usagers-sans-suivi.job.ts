import { z } from 'zod'

export const SupprimerLesUsagersSansSuiviJobValidation = z.object({
  name: z.literal('supprimer-les-usagers-sans-suivi'),
  payload: z
    .object({
      simuler: z.boolean().optional().default(true),
    })
    .optional(),
})
