'use client'

import { createDynamicModal } from '@/libraries/ui/components'
import type { Tag } from '../presenters/saisie/tag-du-cra.presenter'

export const CreationDeTagDuCra = createDynamicModal<{
  nom: string
  quandCree: ((tag: Tag) => void) | null
}>({
  id: 'cra-save-tag-modal',
  isOpenedByDefault: false,
  initialState: { nom: '', quandCree: null },
})
