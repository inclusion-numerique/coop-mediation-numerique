'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { inject } from '@/libraries/nextjs/injection'
import { createToast } from '@/libraries/ui/toast'
import { SUPPRIMER_UN_ANCIEN_MEMBRE_ACTION_KEY } from '../../action/supprimer-un-ancien-membre.key'
import { SUPPRIMER_UN_ANCIEN_MEMBRE_ECHECS } from '../labels/supprimer-un-ancien-membre-echecs.labels'

export const useSuppressionDeLAncienMembre = ({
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

  const supprimer = async () => {
    setEnCours(true)
    const resultat = await inject(SUPPRIMER_UN_ANCIEN_MEMBRE_ACTION_KEY)({
      mediateurId,
      coordinateurId,
    })
    setEnCours(false)
    fermer()

    if (!resultat.success) {
      createToast({
        priority: 'error',
        message: SUPPRIMER_UN_ANCIEN_MEMBRE_ECHECS[resultat.error.code],
      })
      return
    }

    router.refresh()
    createToast({
      priority: 'success',
      message: `${nomAffiche} a bien été supprimé définitivement de vos archives`,
    })
  }

  return { enCours, supprimer }
}
