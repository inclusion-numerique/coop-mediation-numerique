import type { ServerActionResult } from '@/libraries/nextjs'
import { keyFor } from '@/libraries/nextjs/injection'

export const DECLENCHER_SYNCHRONISATION_ACTION_KEY = keyFor<
  (input: {
    utilisateurId: string
  }) => Promise<
    ServerActionResult<
      { readonly changements: number; readonly synchroniseeLe: Date | null },
      'CompteRdvIntrouvable' | 'NonAutorise' | 'SynchronisationEchouee'
    >
  >
>('declencher-synchronisation.action')
