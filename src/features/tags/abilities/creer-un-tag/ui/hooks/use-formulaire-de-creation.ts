'use client'

import { useStore } from '@tanstack/react-form'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'
import { useAppForm } from '@/libraries/formulaire/hooks'
import { inject } from '@/libraries/nextjs/injection'
import { createToast } from '@/libraries/ui/toast'
import { CREER_UN_TAG_ACTION_KEY } from '../../action/creer-un-tag.key'
import {
  CreerUnTagValidation,
  type ValeursDeCreationDeTag,
} from '../../action/creer-un-tag.validation'
import { CREER_UN_TAG_ECHECS } from '../labels/creer-un-tag-echecs.labels'

const valeursInitiales = (nom: string): ValeursDeCreationDeTag => ({
  nom,
  description: null,
  visibilite: { _tag: 'Personnel' },
})

export const useFormulaireDeCreation = (nom: string, fermer: () => void) => {
  const router = useRouter()

  const form = useAppForm({
    validators: { onSubmit: CreerUnTagValidation },
    defaultValues: valeursInitiales(nom),
    onSubmit: async ({ value }) => {
      const resultat = await inject(CREER_UN_TAG_ACTION_KEY)(value)

      if (!resultat.success) {
        createToast({
          priority: 'error',
          message: CREER_UN_TAG_ECHECS[resultat.error.code],
        })
        return
      }

      fermer()
      form.reset()
      createToast({
        priority: 'success',
        message: `Le tag ${resultat.data.nom} a bien été créé.`,
      })
      router.refresh()
    },
  })

  const enCours = useStore(form.store, (state) => state.isSubmitting)

  useEffect(() => {
    form.reset(valeursInitiales(nom))
  }, [form, nom])
  const visibilite = useStore(form.store, (state) => state.values.visibilite)

  return { form, enCours, visibilite }
}
