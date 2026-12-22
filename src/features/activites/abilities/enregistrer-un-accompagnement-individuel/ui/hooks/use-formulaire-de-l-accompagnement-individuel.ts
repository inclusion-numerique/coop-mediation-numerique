'use client'

import { useSelector } from '@tanstack/react-form'
import { useRouter } from 'next/navigation'
import { ENREGISTRER_UN_ACCOMPAGNEMENT_INDIVIDUEL_ACTION_KEY } from '@/features/activites/abilities/enregistrer-un-accompagnement-individuel/action/enregistrer-un-accompagnement-individuel.key'
import {
  type CraIndividuelData,
  CraIndividuelValidation,
} from '@/features/activites/abilities/enregistrer-un-accompagnement-individuel/ui/forms/cra-individuel.validation'
import { saisieDeLAccompagnementIndividuel } from '@/features/activites/abilities/enregistrer-un-accompagnement-individuel/ui/presenters/saisie-du-formulaire.presenter'
import { useMesureDeLaSaisie } from '@/features/activites/ui/hooks/use-mesure-de-la-saisie'
import { cheminDeLaSaisie } from '@/features/activites/ui/presenters/saisie/chemin-de-la-copie.presenter'
import {
  beneficiaireDeLaSaisie,
  origineDeLaSaisie,
} from '@/features/activites/ui/presenters/saisie/mesures-de-la-saisie.presenter'
import { cheminInterne } from '@/libraries/chemin-interne'
import type { DefaultValues } from '@/libraries/formulaire'
import { useAppForm } from '@/libraries/formulaire/hooks'
import { replaceRouteWithoutRerender } from '@/libraries/navigateur'
import { inject } from '@/libraries/nextjs/injection'
import { createToast } from '@/libraries/ui/toast'
import { ENREGISTRER_UN_ACCOMPAGNEMENT_INDIVIDUEL_ECHECS } from '../labels/enregistrer-un-accompagnement-individuel-echecs.labels'

export const useFormulaireDeLAccompagnementIndividuel = (
  defaultValues: DefaultValues<CraIndividuelData> & { mediateurId: string },
  retour: string | undefined,
) => {
  const router = useRouter()
  const mesurerLEnregistrement = useMesureDeLaSaisie({
    type: 'individual',
    origine: origineDeLaSaisie(defaultValues),
  })

  const form = useAppForm({
    validators: {
      onChange: CraIndividuelValidation,
    },
    defaultValues,
    listeners: {
      onChange: ({ formApi }) => {
        replaceRouteWithoutRerender(
          cheminDeLaSaisie('individuel', formApi.state.values),
        )
      },
    },
    onSubmit: async ({ value }) => {
      const resultat = await inject(
        ENREGISTRER_UN_ACCOMPAGNEMENT_INDIVIDUEL_ACTION_KEY,
      )(saisieDeLAccompagnementIndividuel(CraIndividuelValidation.parse(value)))
      if (!resultat.success) {
        createToast({
          priority: 'error',
          message:
            ENREGISTRER_UN_ACCOMPAGNEMENT_INDIVIDUEL_ECHECS[
              resultat.error.code
            ],
        })
        return
      }
      createToast({
        priority: 'success',
        message: 'L’accompagnement individuel a bien été enregistré.',
      })
      mesurerLEnregistrement({
        beneficiaire: beneficiaireDeLaSaisie(value.beneficiaire),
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
