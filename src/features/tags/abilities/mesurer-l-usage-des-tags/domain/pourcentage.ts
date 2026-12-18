import { z } from 'zod'
import { defineModel, type Model } from '@/libraries/model'
import { POURCENTAGE_DE_L_ENSEMBLE } from '@/libraries/proportions'

export const Pourcentage = defineModel(
  z.number().int().min(0).max(POURCENTAGE_DE_L_ENSEMBLE).brand<'Pourcentage'>(),
)

export type Pourcentage = Model.TypeOf<typeof Pourcentage>
