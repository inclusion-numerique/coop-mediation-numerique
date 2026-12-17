import { z } from 'zod'
import { TexteCourt } from '@/libraries/saisie'
import { OrigineDuChoix } from '../../../domain/origine-du-choix'

export const AppliquerLesDifferencesValidation = z.object({
  id: z.guid(),
  choix: z.record(TexteCourt, OrigineDuChoix.schema),
})
