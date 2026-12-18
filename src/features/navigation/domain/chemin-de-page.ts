import { z } from 'zod'
import { defineModel, type Model } from '@/libraries/model'

export const CheminDePage = defineModel(
  z.string().startsWith('/').brand<'CheminDePage'>(),
)

export type CheminDePage = Model.TypeOf<typeof CheminDePage>
