import type { z } from 'zod'
import type { ServerActionResult } from '@/libraries/nextjs'
import { keyFor } from '@/libraries/nextjs/injection'
import type { InvitationsEnvoyees } from '../domain'
import type { InviterDesMembresValidation } from './inviter-des-membres.validation'

export const INVITER_DES_MEMBRES_ACTION_KEY = keyFor<
  (
    input: z.input<typeof InviterDesMembresValidation>,
  ) => Promise<
    ServerActionResult<
      InvitationsEnvoyees,
      | 'ActionNonAutorisee'
      | 'AucuneInvitationAEnvoyer'
      | 'CoordinateurIntrouvable'
      | 'PlafondDInvitationsAtteint'
    >
  >
>('inviter-des-membres.action')
