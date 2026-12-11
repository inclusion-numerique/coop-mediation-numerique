import { z } from 'zod'
import { OrigineDuChoix } from '../../../domain/origine-du-choix'

export const AppliquerLesDifferencesValidation = z.object({
  id: z.guid(),
  choix: z.record(z.string(), OrigineDuChoix.schema),
})
