import z from 'zod'

export const AlignerLesFichesRdvspJobValidation = z.object({
  name: z.literal('aligner-les-fiches-rdvsp'),
  payload: z
    .object({
      simuler: z.boolean().optional().default(true),
    })
    .optional(),
})

export type AlignerLesFichesRdvspJob = z.infer<
  typeof AlignerLesFichesRdvspJobValidation
>
