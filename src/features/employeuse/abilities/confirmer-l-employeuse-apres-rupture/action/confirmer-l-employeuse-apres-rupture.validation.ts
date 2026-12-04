import { z } from 'zod'

export const ConfirmerLEmployeuseApresRuptureValidation = z.object({
  employeuseId: z.number().int().positive(),
})
