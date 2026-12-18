import { z } from 'zod'
import { defineModel, type Model } from '@/libraries/model'

export const CompteRdvId = defineModel(z.number().int().brand<'CompteRdvId'>())

export type CompteRdvId = Model.TypeOf<typeof CompteRdvId>
