import type { ServerActionResult } from '@/libraries/nextjs'
import { keyFor } from '@/libraries/nextjs/injection'

export const CREER_ACTIVITE_DEPUIS_RDV_ACTION_KEY = keyFor<
  (input: {
    rdvId: number
  }) => Promise<
    ServerActionResult<
      { readonly urlCreationCra: string },
      | 'AccesRefuse'
      | 'AgentSupprime'
      | 'ApiIndisponible'
      | 'CompteNonLie'
      | 'JetonRevoque'
      | 'RdvIntrouvable'
      | 'RdvNonAutorise'
      | 'ReponseInattendue'
    >
  >
>('creer-activite-depuis-rdv.action')
