import { telephoneCanonique } from '@gouvfr-anct/lieux-de-mediation-numerique'
import { z } from 'zod'
import { defineModel, type Model } from '@/libraries/model'

const TelephoneCanonique = z
  .string()
  .transform((saisi) => telephoneCanonique(saisi))
  .pipe(z.string())

// Stryker disable next-line StringLiteral: la marque n'existe qu'au typage
export const Telephone = defineModel(TelephoneCanonique.brand('Telephone'))

export type Telephone = Model.TypeOf<typeof Telephone>

export const telephoneEnregistrable = (
  saisi: string | null | undefined,
): Telephone | null => Telephone.schema.safeParse(saisi).data ?? null
