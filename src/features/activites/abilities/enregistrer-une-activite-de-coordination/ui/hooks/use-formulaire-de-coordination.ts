'use client'

import { useSelector } from '@tanstack/react-form'
import type { z } from 'zod'
import type { SaisieDUneActiviteDeCoordination } from '@/features/activites/abilities/enregistrer-une-activite-de-coordination/action/enregistrer-une-activite-de-coordination.validation'
import { cheminDeLaSaisie } from '@/features/activites/ui/presenters/saisie/chemin-de-la-copie.presenter'
import type { DefaultValues } from '@/libraries/formulaire'
import { useAppForm } from '@/libraries/formulaire/hooks'
import { replaceRouteWithoutRerender } from '@/libraries/navigateur'
import { useEnregistrerLaCoordination } from './use-enregistrer-la-coordination'

export const useFormulaireDeCoordination = <Donnees extends object>({
  validation,
  defaultValues,
  type,
  saisie,
  confirmation,
  retour,
}: {
  validation: z.ZodType<Donnees, DefaultValues<Donnees>>
  defaultValues: DefaultValues<Donnees>
  type: 'animation' | 'evenement' | 'partenariat'
  saisie: (donnees: Donnees) => SaisieDUneActiviteDeCoordination
  confirmation: string
  retour?: string | undefined
}) => {
  const enregistrer = useEnregistrerLaCoordination({ confirmation, retour })

  const form = useAppForm({
    validators: { onSubmit: validation },
    defaultValues,
    listeners: {
      onChange: ({ formApi }) => {
        replaceRouteWithoutRerender(
          cheminDeLaSaisie(type, formApi.state.values),
        )
      },
    },
    onSubmit: ({ value }) => enregistrer(saisie(validation.parse(value))),
  })

  return {
    form,
    isPending: useSelector(form.store, (state) => state.isSubmitting),
  }
}
