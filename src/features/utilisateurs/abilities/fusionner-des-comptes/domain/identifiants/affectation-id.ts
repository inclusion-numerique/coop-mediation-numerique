import { z } from 'zod'
import { defineModel, type Model } from '@/libraries/model'

export const AffectationId = defineModel(
  z.number().int().brand<'AffectationId'>(),
)

export type AffectationId = Model.TypeOf<typeof AffectationId>
