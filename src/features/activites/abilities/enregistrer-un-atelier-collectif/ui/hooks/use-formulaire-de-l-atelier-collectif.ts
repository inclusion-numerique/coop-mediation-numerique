'use client'

import { useSelector } from '@tanstack/react-form'
import { useRouter } from 'next/navigation'
import { ENREGISTRER_UN_ATELIER_COLLECTIF_ACTION_KEY } from '@/features/activites/abilities/enregistrer-un-atelier-collectif/action/enregistrer-un-atelier-collectif.key'
import {
  type CraCollectifData,
  CraCollectifValidation,
} from '@/features/activites/abilities/enregistrer-un-atelier-collectif/ui/forms/cra-collectif.validation'
import { saisieDeLAtelierCollectif } from '@/features/activites/abilities/enregistrer-un-atelier-collectif/ui/presenters/saisie-du-formulaire.presenter'
import { useMesureDeLaSaisie } from '@/features/activites/ui/hooks/use-mesure-de-la-saisie'
import { cheminDeLaSaisie } from '@/features/activites/ui/presenters/saisie/chemin-de-la-copie.presenter'
import { origineDeLaSaisie } from '@/features/activites/ui/presenters/saisie/mesures-de-la-saisie.presenter'
import { cheminInterne } from '@/libraries/chemin-interne'
import type { DefaultValues } from '@/libraries/formulaire'
import { useAppForm } from '@/libraries/formulaire/hooks'
import { replaceRouteWithoutRerender } from '@/libraries/navigateur'
import { inject } from '@/libraries/nextjs/injection'
import { createToast } from '@/libraries/ui/toast'
import { ENREGISTRER_UN_ATELIER_COLLECTIF_ECHECS } from '../labels/enregistrer-un-atelier-collectif-echecs.labels'

export const useFormulaireDeLAtelierCollectif = (
  defaultValues: DefaultValues<CraCollectifData>,
  retour: string | undefined,
) => {
  const router = useRouter()
  const mesurerLEnregistrement = useMesureDeLaSaisie({
    type: 'collective',
    origine: origineDeLaSaisie(defaultValues),
  })

  const form = useAppForm({
    validators: {
      onChange: CraCollectifValidation,
    },
    defaultValues,
    listeners: {
      onChange: ({ formApi }) => {
        replaceRouteWithoutRerender(
          cheminDeLaSaisie('collectif', formApi.state.values),
        )
      },
    },
    onSubmit: async ({ value }) => {
      const resultat = await inject(
        ENREGISTRER_UN_ATELIER_COLLECTIF_ACTION_KEY,
      )(saisieDeLAtelierCollectif(CraCollectifValidation.parse(value)))
      if (!resultat.success) {
        createToast({
          priority: 'error',
          message: ENREGISTRER_UN_ATELIER_COLLECTIF_ECHECS[resultat.error.code],
        })
        return
      }
      createToast({
        priority: 'success',
        message: 'L’atelier collectif a bien été enregistré.',
      })
      mesurerLEnregistrement({
        notes: value.notes,
        tags: value.tags ?? [],
      })
      router.push(cheminInterne(retour, '/coop/mes-activites'))
      router.refresh()
    },
  })

  return {
    form,
    isPending: useSelector(form.store, (state) => state.isSubmitting),
  }
}
