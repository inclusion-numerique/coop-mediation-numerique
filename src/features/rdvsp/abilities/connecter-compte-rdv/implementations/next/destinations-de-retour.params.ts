import { z } from 'zod'
import { decodeSerializableState, etatEncode } from '@/libraries/etat-encode'
import type { DestinationsDeRetour } from '../../domain/retour-connexion'

const destinations = z.object({
  redirectToSuccess: z.string().optional(),
  redirectToError: z.string().optional(),
})

const aucuneDestination: DestinationsDeRetour = {}

export const destinationsDeRetour = (state: string): DestinationsDeRetour => {
  const lues = destinations.safeParse(
    decodeSerializableState<unknown>(etatEncode<unknown>().parse(state), null),
  )

  return lues.success ? lues.data : aucuneDestination
}
