'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import {
  type MesureDeRdvsp,
  mesureDuCompte,
} from '@/features/rdvsp/ui/presenters/mesures-de-rdvsp.presenter'
import { inject } from '@/libraries/nextjs/injection'
import { type Mesurer, mesurer } from '@/libraries/nextjs/mesure'
import { createToast } from '@/libraries/ui/toast'
import { DECONNECTER_COMPTE_RDV_ACTION_KEY } from '../../action/deconnecter-compte-rdv.key'
import { DECONNECTER_COMPTE_RDV_ECHECS } from '../labels/deconnecter-compte-rdv-echecs.labels'

const mesurerRdvsp: Mesurer<MesureDeRdvsp> = mesurer

export const useDeconnexionDuCompte = () => {
  const router = useRouter()

  const [deconnexionEnCours, setDeconnexionEnCours] = useState(false)

  const onConfirmDelete = async () => {
    setDeconnexionEnCours(true)
    const result = await inject(DECONNECTER_COMPTE_RDV_ACTION_KEY)()

    if (!result.success) {
      setDeconnexionEnCours(false)
      createToast({
        priority: 'error',
        message: DECONNECTER_COMPTE_RDV_ECHECS[result.error.code],
      })
      return
    }

    mesurerRdvsp(mesureDuCompte(false))
    createToast({
      priority: 'success',
      message: `Votre compte RDV Service Public a bien été déconnecté.`,
    })
    router.refresh()
  }

  return { deconnexionEnCours, onConfirmDelete }
}
