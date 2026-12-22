'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { inject } from '@/libraries/nextjs/injection'
import { createToast } from '@/libraries/ui/toast'
import { SUPPRIMER_UNE_ACTIVITE_DE_MEDIATION_ACTION_KEY } from '../../action/supprimer-une-activite-de-mediation.key'
import { SUPPRIMER_UNE_ACTIVITE_DE_MEDIATION_ECHECS } from '../labels/supprimer-une-activite-de-mediation-echecs.labels'
import type { DetailDActivite } from '../presenters/detail-de-l-activite.presenter'

export const useSuppressionDeLActivite = ({
  activiteId,
  apresSuppression,
}: {
  activiteId: DetailDActivite['id'] | undefined
  apresSuppression: () => void
}) => {
  const router = useRouter()
  const [confirmation, setConfirmation] = useState(false)
  const [enCours, setEnCours] = useState(false)

  const supprimer = async () => {
    if (activiteId === undefined) {
      return
    }
    setEnCours(true)
    const resultat = await inject(
      SUPPRIMER_UNE_ACTIVITE_DE_MEDIATION_ACTION_KEY,
    )({ activiteId })
    setEnCours(false)
    if (!resultat.success) {
      createToast({
        priority: 'error',
        message:
          SUPPRIMER_UNE_ACTIVITE_DE_MEDIATION_ECHECS[resultat.error.code],
      })
      return
    }
    apresSuppression()
    router.refresh()
    createToast({
      priority: 'success',
      message: 'L’activité a bien été supprimée',
    })
  }

  return { confirmation, setConfirmation, enCours, supprimer }
}
