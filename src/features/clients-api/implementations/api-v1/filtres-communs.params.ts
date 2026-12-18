import { z } from 'zod'

const identifiantsSaisis = (
  saisie: string | string[] | undefined,
): readonly string[] => {
  if (Array.isArray(saisie)) {
    return saisie
  }
  return saisie ? saisie.split(',') : []
}

const NOMBRE_MAXIMAL_D_IDENTIFIANTS_FILTRES = 100

export const IdsValidation = z
  .union([z.string(), z.array(z.string())])
  .optional()
  .transform(identifiantsSaisis)
  .transform((arr) => arr.map((s) => s.trim()).filter(Boolean))
  .transform((arr) => Array.from(new Set(arr)))
  .pipe(z.array(z.guid()).max(NOMBRE_MAXIMAL_D_IDENTIFIANTS_FILTRES))
  .default([])

export const FiltreDeDatesValidation = z
  .object({
    creation: z.object({ depuis: z.iso.datetime().optional() }).prefault({}),
    modification: z
      .object({ depuis: z.iso.datetime().optional() })
      .prefault({}),
  })
  .prefault({})

export type FiltreDeDates = z.infer<typeof FiltreDeDatesValidation>
