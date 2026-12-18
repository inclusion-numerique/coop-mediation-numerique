import { z } from 'zod'
import { dureeAccompagnementPersonnaliseeValue } from '@/features/activites/ui/labels/libelles/duree-accompagnement.labels'

const maxMinutes = 59
const maxHeures = 23

export const CraDureeValidation = z
  .object({
    duree: z.string({
      error: 'Veuillez renseigner une durée',
    }),
    dureePersonnaliseeHeures: z
      .number({ message: `De 0 à ${maxHeures} heures` })
      .max(maxHeures, {
        message: `De 0 à ${maxHeures} heures`,
      })
      .nullish(),
    dureePersonnaliseeMinutes: z
      .number({ message: `De 0 à ${maxMinutes} minutes` })
      .max(maxMinutes, {
        message: `De 0 à ${maxMinutes} minutes`,
      })
      .nullish(),
  })
  .refine(
    (data) =>
      data.duree !== dureeAccompagnementPersonnaliseeValue ||
      Boolean(data.dureePersonnaliseeMinutes) ||
      Boolean(data.dureePersonnaliseeHeures),
    {
      message: 'Veuillez renseigner une durée personnalisée',
      path: ['duree'],
    },
  )

export type CraDureeData = z.infer<typeof CraDureeValidation>
