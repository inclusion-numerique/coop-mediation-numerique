'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { inject } from '@/libraries/nextjs/injection'
import { createToast } from '@/libraries/ui/toast'
import { RETIRER_UN_MEMBRE_ACTION_KEY } from '../../action/retirer-un-membre.key'
import { RETIRER_UN_MEMBRE_ECHECS } from '../labels/retirer-un-membre-echecs.labels'

export const useRetraitDuMembre = ({
  mediateurId,
  coordinateurId,
  nomAffiche,
  fermer,
}: {
  mediateurId: string
  coordinateurId: string
  nomAffiche: string
  fermer: () => void
}) => {
  const [enCours, setEnCours] = useState(false)
  const router = useRouter()

  const retirer = async () => {
    setEnCours(true)
    const resultat = await inject(RETIRER_UN_MEMBRE_ACTION_KEY)({
      mediateurId,
      coordinateurId,
    })
    setEnCours(false)
    fermer()

    if (!resultat.success) {
      createToast({
        priority: 'error',
        message: RETIRER_UN_MEMBRE_ECHECS[resultat.error.code],
      })
      return
    }

    router.refresh()
    createToast({
      priority: 'success',
      message: `${nomAffiche} a bien été retiré de votre équipe`,
    })
  }

  return { enCours, retirer }
}
