import { z } from 'zod'
import { defineModel, type Model } from '@/libraries/model'

export const OccupationId = defineModel(
  z.number().int().brand<'OccupationId'>(),
)

export type OccupationId = Model.TypeOf<typeof OccupationId>
