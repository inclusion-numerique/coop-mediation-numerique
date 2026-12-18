import { z } from 'zod'
import { defineModel, type Model } from '@/libraries/model'

export const TitreDePage = defineModel(
  z.string().trim().min(1).brand<'TitreDePage'>(),
)

export type TitreDePage = Model.TypeOf<typeof TitreDePage>
