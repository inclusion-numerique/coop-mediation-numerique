'use client'

import { createDynamicModal } from '@/libraries/ui/components'
import type { TagAffiche } from '../../../../ui/presenters/tag-affiche.presenter'

export const ModificationDUnTag = createDynamicModal<TagAffiche | null>({
  id: 'edit-tag-modal',
  isOpenedByDefault: false,
  initialState: null,
})
