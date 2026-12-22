'use client'

import { useSelector } from '@tanstack/react-form'
import { useRouter } from 'next/navigation'
import { z } from 'zod'
import {
  type MesureDeLEquipe,
  mesureDesInvitations,
} from '@/features/equipe/ui/presenters/mesures-de-l-equipe.presenter'
import { useAppForm, useHydrated } from '@/libraries/formulaire/hooks'
import { inject } from '@/libraries/nextjs/injection'
import { type Mesurer, mesurer } from '@/libraries/nextjs/mesure'
import { createToast } from '@/libraries/ui/toast'
import { INVITER_DES_MEMBRES_ACTION_KEY } from '../../action/inviter-des-membres.key'
import type { PersonneAInviter } from '../forms/personne-a-inviter.form-data'
import { INVITER_DES_MEMBRES_ECHECS } from '../labels/inviter-des-membres-echecs.labels'
import { issueDeLInvitation } from '../presenters/mediateurs-a-inviter.presenter'

type Valeurs = {
  membres: readonly PersonneAInviter[]
  recherche: PersonneAInviter | null
}

const auMoinsUnMembre = z
  .custom<Valeurs>()
  .refine((valeurs) => valeurs.membres.length > 0, {
    message: 'Veuillez choisir au moins une personne à inviter',
    path: ['membres'],
  })

const mesurerLEquipe: Mesurer<MesureDeLEquipe> = mesurer

const valeursInitiales: Valeurs = { membres: [], recherche: null }

export const useFormulaireDInvitation = () => {
  const router = useRouter()

  const form = useAppForm({
    validators: { onSubmit: auMoinsUnMembre },
    defaultValues: valeursInitiales,
    onSubmit: async ({ value }) => {
      const resultat = await inject(INVITER_DES_MEMBRES_ACTION_KEY)({
        emails: value.membres.map(({ email }) => email),
      })

      if (!resultat.success) {
        createToast({
          priority: 'error',
          message: INVITER_DES_MEMBRES_ECHECS[resultat.error.code],
        })
        return
      }

      mesurerLEquipe(mesureDesInvitations(value.membres.length))
      createToast(issueDeLInvitation(value.membres, resultat.data))
      router.push('/coop/mon-equipe')
      router.refresh()
    },
  })

  const isSubmitting = useSelector(form.store, (state) => state.isSubmitting)
  const aucunMembre = useSelector(
    form.store,
    (state) => state.values.membres.length === 0,
  )
  const isHydrated = useHydrated()
  const isPending = isSubmitting || !isHydrated

  return { form, isPending, aucunMembre }
}
