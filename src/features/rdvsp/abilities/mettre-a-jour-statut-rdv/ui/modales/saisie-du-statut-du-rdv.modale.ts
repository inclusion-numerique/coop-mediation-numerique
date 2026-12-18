'use client'

import { createDynamicModal } from '@/libraries/ui/components'

export type RdvASaisir = {
  readonly id: number
  readonly collectif: boolean
}

export const SaisieDuStatutDuRdvDynamicModal =
  createDynamicModal<RdvASaisir | null>({
    id: 'rdv-status-update',
    isOpenedByDefault: false,
    initialState: null,
  })
