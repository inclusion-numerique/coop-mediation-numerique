'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { inject } from '@/libraries/nextjs/injection'
import { createToast } from '@/libraries/ui/toast'
import { ANNULER_UNE_INVITATION_ACTION_KEY } from '../../action/annuler-une-invitation.key'
import { RELANCER_UNE_INVITATION_ACTION_KEY } from '../../action/relancer-une-invitation.key'
import { GERER_UNE_INVITATION_ECHECS } from '../labels/gerer-une-invitation-echecs.labels'

export type EnCours = 'aucune' | 'annulation' | 'relance'

export const useGestionDeLInvitation = ({
  email,
  coordinateurId,
  fermer,
}: {
  email: string
  coordinateurId: string
  fermer: () => void
}) => {
  const [enCours, setEnCours] = useState<EnCours>('aucune')
  const router = useRouter()

  const executer = async (
    action: Exclude<EnCours, 'aucune'>,
    succes: string,
  ) => {
    setEnCours(action)
    const resultat = await inject(
      action === 'annulation'
        ? ANNULER_UNE_INVITATION_ACTION_KEY
        : RELANCER_UNE_INVITATION_ACTION_KEY,
    )({ email, coordinateurId })
    setEnCours('aucune')
    fermer()

    if (!resultat.success) {
      createToast({
        priority: 'error',
        message: GERER_UNE_INVITATION_ECHECS[resultat.error.code],
      })
      return
    }

    router.refresh()
    createToast({ priority: 'success', message: succes })
  }

  return { enCours, executer }
}
