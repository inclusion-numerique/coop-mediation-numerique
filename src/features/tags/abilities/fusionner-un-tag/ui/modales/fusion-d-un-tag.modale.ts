'use client'

import { createDynamicModal } from '@/libraries/ui/components'
import type { TagAFusionner } from '../hooks/use-formulaire-de-fusion'

export const FusionDUnTag = createDynamicModal<TagAFusionner | null>({
  id: 'merge-tag-modal',
  isOpenedByDefault: false,
  initialState: null,
})
