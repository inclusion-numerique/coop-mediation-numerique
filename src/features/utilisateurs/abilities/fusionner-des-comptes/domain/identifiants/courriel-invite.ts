import { z } from 'zod'
import { defineModel, type Model } from '@/libraries/model'

export const CourrielInvite = defineModel(
  z.string().min(1).brand<'CourrielInvite'>(),
)

export type CourrielInvite = Model.TypeOf<typeof CourrielInvite>
