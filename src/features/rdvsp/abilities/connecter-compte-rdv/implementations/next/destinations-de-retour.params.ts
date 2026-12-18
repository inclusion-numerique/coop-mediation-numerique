import { z } from 'zod'
import {
  decodeSerializableState,
  type EncodedState,
} from '@/libraries/etat-encode'
import type { DestinationsDeRetour } from '../../domain/retour-connexion'

const etatEncode = z.custom<EncodedState<unknown>>()

const destinations = z.object({
  redirectToSuccess: z.string().optional(),
  redirectToError: z.string().optional(),
})

const aucuneDestination: DestinationsDeRetour = {}

export const destinationsDeRetour = (state: string): DestinationsDeRetour => {
  const lues = destinations.safeParse(
    decodeSerializableState<unknown>(etatEncode.parse(state), null),
  )

  return lues.success ? lues.data : aucuneDestination
}
