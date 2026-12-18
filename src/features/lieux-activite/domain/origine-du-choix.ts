import { z } from 'zod'
import { defineModel, type Model } from '@/libraries/model'

export const OrigineDuChoix = defineModel(
  z.enum(['coop', 'registre']).brand<'OrigineDuChoix'>(),
)

export type OrigineDuChoix = Model.TypeOf<typeof OrigineDuChoix>
