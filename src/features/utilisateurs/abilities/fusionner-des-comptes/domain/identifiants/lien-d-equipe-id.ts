import { z } from 'zod'
import { defineModel, type Model } from '@/libraries/model'

export const LienDEquipeId = defineModel(z.guid().brand<'LienDEquipeId'>())

export type LienDEquipeId = Model.TypeOf<typeof LienDEquipeId>
