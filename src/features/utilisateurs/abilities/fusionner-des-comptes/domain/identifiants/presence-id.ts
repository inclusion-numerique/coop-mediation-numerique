import { z } from 'zod'
import { defineModel, type Model } from '@/libraries/model'

export const PresenceId = defineModel(z.guid().brand<'PresenceId'>())

export type PresenceId = Model.TypeOf<typeof PresenceId>
