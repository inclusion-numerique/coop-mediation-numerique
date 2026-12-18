'use client'

import { createDynamicModal } from '@/libraries/ui/components'
import type { DetailDeCoordination } from '../presenters/liste-des-coordinations.presenter'

export const DetailDeCoordinationDynamicModal = createDynamicModal<
  DetailDeCoordination | undefined
>({
  id: 'activite-coordination-modal',
  isOpenedByDefault: false,
  initialState: undefined,
})
