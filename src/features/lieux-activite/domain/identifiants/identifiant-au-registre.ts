import { z } from 'zod'
import { defineModel, type Model } from '@/libraries/model'

const PLUS_GRAND_ENTIER_POSTGRES = 2_147_483_647

export const IdentifiantAuRegistre = defineModel(
  z.coerce.number().int().positive().max(PLUS_GRAND_ENTIER_POSTGRES).brand(
    // Stryker disable next-line StringLiteral: la marque n’existe que pour le typage
    'IdentifiantAuRegistre',
  ),
)

export type IdentifiantAuRegistre = Model.TypeOf<typeof IdentifiantAuRegistre>
