'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { inject } from '@/libraries/nextjs/injection'
import { createToast } from '@/libraries/ui/toast'
import { SUPPRIMER_LA_COORDINATION_KEY } from '../../action/supprimer-la-coordination.key'
import { SUPPRIMER_UNE_ACTIVITE_DE_COORDINATION_ECHECS } from '../labels/supprimer-une-activite-de-coordination-echecs.labels'
import type { DetailDeCoordination } from '../presenters/liste-des-coordinations.presenter'

export const useSuppressionDeLaCoordination = ({
  activiteId,
  apresSuppression,
}: {
  activiteId: DetailDeCoordination['id'] | undefined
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
    const resultat = await inject(SUPPRIMER_LA_COORDINATION_KEY)({ activiteId })
    setEnCours(false)
    setConfirmation(false)

    if (!resultat.success) {
      createToast({
        priority: 'error',
        message:
          SUPPRIMER_UNE_ACTIVITE_DE_COORDINATION_ECHECS[resultat.error.code],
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
