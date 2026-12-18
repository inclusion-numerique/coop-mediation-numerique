import { z } from 'zod'
import { defineModel, type Model } from '@/libraries/model'

export const PersonneId = defineModel(z.number().int().brand<'PersonneId'>())

export type PersonneId = Model.TypeOf<typeof PersonneId>
