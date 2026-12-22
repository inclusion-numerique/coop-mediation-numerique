'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { inject } from '@/libraries/nextjs/injection'
import { createToast } from '@/libraries/ui/toast'
import { RETIRER_UN_MEDIATEUR_DU_LIEU_ACTION_KEY } from '../../action/retirer-un-mediateur-du-lieu.key'
import { RETIRER_UN_MEDIATEUR_DU_LIEU_ECHECS } from '../labels/retirer-un-mediateur-du-lieu-echecs.labels'

export const useRetraitDuLieu = ({
  mediateurId,
  lieuId,
  confirmation,
  fermer,
}: {
  mediateurId: string
  lieuId: string
  confirmation: string
  fermer: () => void
}) => {
  const router = useRouter()
  const [isPending, setIsPending] = useState(false)

  const handleConfirm = async () => {
    if (isPending) {
      return
    }

    setIsPending(true)
    const resultat = await inject(RETIRER_UN_MEDIATEUR_DU_LIEU_ACTION_KEY)({
      mediateurId,
      lieuId,
    })
    setIsPending(false)

    if (!resultat.success) {
      createToast({
        priority: 'error',
        message: RETIRER_UN_MEDIATEUR_DU_LIEU_ECHECS[resultat.error.code],
      })
      return
    }

    fermer()

    createToast({ priority: 'success', message: confirmation })

    router.refresh()
  }

  return { isPending, handleConfirm }
}
