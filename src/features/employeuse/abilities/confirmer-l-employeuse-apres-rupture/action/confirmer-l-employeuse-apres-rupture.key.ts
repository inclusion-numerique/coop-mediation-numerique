import type { z } from 'zod'
import type { ServerActionResult } from '@/libraries/nextjs'
import { keyFor } from '@/libraries/nextjs/injection'
import type { ConfirmerLEmployeuseApresRuptureValidation } from './confirmer-l-employeuse-apres-rupture.validation'

export const CONFIRMER_L_EMPLOYEUSE_APRES_RUPTURE_ACTION_KEY = keyFor<
  (
    input: z.input<typeof ConfirmerLEmployeuseApresRuptureValidation>,
  ) => Promise<
    ServerActionResult<
      void,
      | 'AucuneConfirmationAttendue'
      | 'EmployeuseChangee'
      | 'SansEmployeuseAConfirmer'
      | 'UtilisateurIntrouvable'
    >
  >
>('confirmer-l-employeuse-apres-rupture.action')
