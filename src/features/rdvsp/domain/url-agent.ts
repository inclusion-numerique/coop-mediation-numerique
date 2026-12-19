import { z } from 'zod'
import { defineModel, type Model } from '@/libraries/model'

export const UrlAgent = defineModel(
  z.url({ protocol: /^https$/ }).brand<'UrlAgent'>(),
)

export type UrlAgent = Model.TypeOf<typeof UrlAgent>
