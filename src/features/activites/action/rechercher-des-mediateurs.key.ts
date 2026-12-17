import type { ServerActionResult } from '@/libraries/nextjs'
import { keyFor } from '@/libraries/nextjs/injection'

type MediateursTrouves = {
  readonly options: readonly {
    readonly label: string
    readonly value: string
  }[]
  readonly total: number
}

export const RECHERCHER_DES_MEDIATEURS_DES_ACTIVITES_KEY = keyFor<
  (input: {
    recherche: string
  }) => Promise<ServerActionResult<MediateursTrouves, never>>
>('activites.rechercher-des-mediateurs')
