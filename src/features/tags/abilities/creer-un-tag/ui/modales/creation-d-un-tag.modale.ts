'use client'

import { createDynamicModal } from '@/libraries/ui/components'

export const CreationDUnTag = createDynamicModal<{ nom: string }>({
  id: 'save-tag-modal',
  isOpenedByDefault: false,
  initialState: { nom: '' },
})
