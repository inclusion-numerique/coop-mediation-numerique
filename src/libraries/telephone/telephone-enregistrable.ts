import { telephoneCanonique } from '@gouvfr-anct/lieux-de-mediation-numerique'
import { z } from 'zod'
import { defineModel, type Model } from '@/libraries/model'

export const Telephone = defineModel(
  z
    .string()
    .transform((saisi) => telephoneCanonique(saisi))
    .pipe(z.string())
    .brand<'Telephone'>(),
)

export type Telephone = Model.TypeOf<typeof Telephone>

export const telephoneEnregistrable = (
  saisi: string | null | undefined,
): Telephone | null => Telephone.schema.safeParse(saisi).data ?? null
