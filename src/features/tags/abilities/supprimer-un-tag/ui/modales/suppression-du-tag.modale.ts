'use client'

import { createDynamicModal } from '@/libraries/ui/components'
import type { TagAffiche } from '../../../../ui/presenters/tag-affiche.presenter'

export const SuppressionDuTag = createDynamicModal<TagAffiche | null>({
  id: 'delete-tag-modal',
  isOpenedByDefault: false,
  initialState: null,
})
