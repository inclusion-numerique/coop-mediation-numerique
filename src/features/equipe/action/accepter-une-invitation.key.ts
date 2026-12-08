import type { ServerActionResult } from '@/libraries/nextjs'
import { keyFor } from '@/libraries/nextjs/injection'

export const ACCEPTER_UNE_INVITATION_ACTION_KEY = keyFor<
  (input: {
    email: string
    coordinateurId: string
  }) => Promise<
    ServerActionResult<
      void,
      | 'InscriptionNonValidee'
      | 'InvitationDejaTraitee'
      | 'InvitationIntrouvable'
      | 'MauvaisDestinataire'
    >
  >
>('accepter-une-invitation.action')
