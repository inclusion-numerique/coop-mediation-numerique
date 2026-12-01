import z from 'zod'

const Fiches = z.array(z.guid())

export const FusionnerLesFichesRdvspEnDoubleJobValidation = z.object({
  name: z.literal('fusionner-les-fiches-rdvsp-en-double'),
  payload: z
    .object({
      simuler: z.boolean().optional().default(true),
      separations: z
        .array(z.object({ liee: Fiches, deliees: z.array(Fiches) }))
        .optional()
        .default([]),
    })
    .optional(),
})

export type FusionnerLesFichesRdvspEnDoubleJob = z.infer<
  typeof FusionnerLesFichesRdvspEnDoubleJobValidation
>
