'use client'

import { createDynamicModal } from '@/libraries/ui/components'
import type { DetailDActivite } from '../presenters/detail-de-l-activite.presenter'

export const DetailDeLActiviteDynamicModal = createDynamicModal<
  DetailDActivite | undefined
>({
  id: 'activite-details',
  isOpenedByDefault: false,
  initialState: undefined,
})
