import { z } from 'zod'
import { defineModel, type Model } from '@/libraries/model'

export const PosteId = defineModel(z.number().int().brand<'PosteId'>())

export type PosteId = Model.TypeOf<typeof PosteId>
