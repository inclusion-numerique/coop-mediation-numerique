'use client'

import { useSelector } from '@tanstack/react-form'
import type { z } from 'zod'
import type { SaisieDUneActiviteDeCoordination } from '@/features/activites/abilities/enregistrer-une-activite-de-coordination/action/enregistrer-une-activite-de-coordination.validation'
import { useMesureDeLaSaisie } from '@/features/activites/ui/hooks/use-mesure-de-la-saisie'
import { cheminDeLaSaisie } from '@/features/activites/ui/presenters/saisie/chemin-de-la-copie.presenter'
import { origineDeLaSaisie } from '@/features/activites/ui/presenters/saisie/mesures-de-la-saisie.presenter'
import type { DefaultValues } from '@/libraries/formulaire'
import { useAppForm } from '@/libraries/formulaire/hooks'
import { replaceRouteWithoutRerender } from '@/libraries/navigateur'
import { useEnregistrerLaCoordination } from './use-enregistrer-la-coordination'

type DonneesMesurees = {
  readonly notes?: string | null | undefined
  readonly tags?: readonly unknown[] | undefined
}

export const useFormulaireDeCoordination = <Donnees extends DonneesMesurees>({
  validation,
  defaultValues,
  type,
  saisie,
  confirmation,
  retour,
}: {
  validation: z.ZodType<Donnees, DefaultValues<Donnees>>
  defaultValues: DefaultValues<Donnees> & {
    readonly id?: string | null | undefined
  }
  type: 'animation' | 'evenement' | 'partenariat'
  saisie: (donnees: Donnees) => SaisieDUneActiviteDeCoordination
  confirmation: string
  retour?: string | undefined
}) => {
  const mesurerLEnregistrement = useMesureDeLaSaisie({
    type: 'coordination',
    origine: origineDeLaSaisie(defaultValues),
  })
  const enregistrerLaCoordination = useEnregistrerLaCoordination({
    confirmation,
    retour,
  })
  const enregistrer = (donnees: Donnees) =>
    enregistrerLaCoordination(saisie(donnees), () =>
      mesurerLEnregistrement({
        notes: donnees.notes,
        tags: donnees.tags ?? [],
      }),
    )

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
    onSubmit: ({ value }) => enregistrer(validation.parse(value)),
  })

  return {
    form,
    isPending: useSelector(form.store, (state) => state.isSubmitting),
  }
}
