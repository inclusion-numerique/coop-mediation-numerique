import { z } from 'zod'
import { defineModel, type Model } from '@/libraries/model'

export const SourceDAffectation = defineModel(
  z.string().min(1).brand<'SourceDAffectation'>(),
)

export type SourceDAffectation = Model.TypeOf<typeof SourceDAffectation>
