import { z } from 'zod'
import { defineModel, type Model } from '@/libraries/model'

const MESSAGE_DE_MAINTENANCE_MAX_LENGTH = 500

export const MESSAGE_DE_MAINTENANCE_PAR_DEFAUT = `Une opération de maintenance est en cours.
Les modifications sont temporairement désactivées, vous pouvez toujours consulter vos données.`

export const MessageDeMaintenance = defineModel(
  z
    .string()
    .trim()
    .min(1)
    .max(MESSAGE_DE_MAINTENANCE_MAX_LENGTH)
    .brand<'MessageDeMaintenance'>(),
)

export type MessageDeMaintenance = Model.TypeOf<typeof MessageDeMaintenance>
