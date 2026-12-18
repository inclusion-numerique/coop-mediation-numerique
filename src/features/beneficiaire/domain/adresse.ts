import { z } from 'zod'
import { defineModel, type Model } from '@/libraries/model'

export const Adresse = defineModel(z.string().trim().min(1).brand<'Adresse'>())
export type Adresse = Model.TypeOf<typeof Adresse>
