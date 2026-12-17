import { z } from 'zod'

export const ConfirmerLEmployeuseApresRuptureValidation = z.object({
  employeuseId: z.int32().positive(),
})
