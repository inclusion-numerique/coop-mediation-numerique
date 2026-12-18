'use client'

import { useStore } from '@tanstack/react-form'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'
import { useAppForm } from '@/libraries/formulaire/hooks'
import { inject } from '@/libraries/nextjs/injection'
import { createToast } from '@/libraries/ui/toast'
import type { TagAffiche } from '../../../../ui/presenters/tag-affiche.presenter'
import { MODIFIER_UN_TAG_ACTION_KEY } from '../../action/modifier-un-tag.key'
import {
  ModifierUnTagValidation,
  type ValeursDeModificationDeTag,
} from '../../action/modifier-un-tag.validation'
import { MODIFIER_UN_TAG_ECHECS } from '../labels/modifier-un-tag-echecs.labels'

export const useFormulaireDeModification = (
  tag: TagAffiche,
  fermer: () => void,
) => {
  const router = useRouter()

  const valeursInitiales: ValeursDeModificationDeTag = {
    tagId: tag.id,
    nom: tag.nom,
    description: tag.description,
  }

  const form = useAppForm({
    validators: { onSubmit: ModifierUnTagValidation },
    defaultValues: valeursInitiales,
    onSubmit: async ({ value }) => {
      const resultat = await inject(MODIFIER_UN_TAG_ACTION_KEY)(value)

      if (!resultat.success) {
        createToast({
          priority: 'error',
          message: MODIFIER_UN_TAG_ECHECS[resultat.error.code],
        })
        return
      }

      fermer()
      createToast({
        priority: 'success',
        message: `Le tag ${resultat.data.nom} a bien été modifié.`,
      })
      router.refresh()
    },
  })

  const enCours = useStore(form.store, (state) => state.isSubmitting)

  useEffect(() => {
    form.reset({ tagId: tag.id, nom: tag.nom, description: tag.description })
  }, [form, tag])

  return { form, enCours }
}
