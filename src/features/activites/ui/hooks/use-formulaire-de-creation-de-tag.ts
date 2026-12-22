'use client'

import { useSelector } from '@tanstack/react-form'
import { useEffect } from 'react'
import { CREER_UN_TAG_DU_CRA_KEY } from '@/features/activites/action/creer-un-tag.key'
import {
  CreationDeTagValidation,
  type ValeursDeCreationDeTag,
} from '@/features/activites/ui/forms/creation-de-tag.validation'
import {
  type Tag,
  tagDuFormulaire,
} from '@/features/activites/ui/presenters/saisie/tag-du-cra.presenter'
import { useAppForm } from '@/libraries/formulaire/hooks'
import { inject } from '@/libraries/nextjs/injection'
import { createToast } from '@/libraries/ui/toast'
import { CREER_UN_TAG_ECHECS } from '../labels/creer-un-tag-echecs.labels'

const valeursInitiales = (nom: string): ValeursDeCreationDeTag => ({
  nom,
  description: null,
  visibilite: { _tag: 'Personnel' },
})

export const useFormulaireDeCreationDeTag = (
  nom: string,
  quandCree: ((tag: Tag) => void) | null,
  fermer: () => void,
) => {
  const form = useAppForm({
    validators: { onSubmit: CreationDeTagValidation },
    defaultValues: valeursInitiales(nom),
    onSubmit: async ({ value }) => {
      const resultat = await inject(CREER_UN_TAG_DU_CRA_KEY)(value)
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
      quandCree?.(tagDuFormulaire(resultat.data))
    },
  })

  const enCours = useSelector(form.store, (state) => state.isSubmitting)
  const visibilite = useSelector(form.store, (state) => state.values.visibilite)

  useEffect(() => {
    form.reset(valeursInitiales(nom))
  }, [form, nom])

  return { form, enCours, visibilite }
}
