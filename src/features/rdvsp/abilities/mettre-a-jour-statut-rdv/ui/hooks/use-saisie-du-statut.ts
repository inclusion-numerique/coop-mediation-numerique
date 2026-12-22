'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { routeConstruite } from '@/libraries/nextjs'
import { inject } from '@/libraries/nextjs/injection'
import { createToast } from '@/libraries/ui/toast'
import { CREER_ACTIVITE_DEPUIS_RDV_ACTION_KEY } from '../../action/creer-activite-depuis-rdv.key'
import { METTRE_A_JOUR_STATUT_RDV_ACTION_KEY } from '../../action/mettre-a-jour-statut-rdv.key'
import { CREER_ACTIVITE_DEPUIS_RDV_ECHECS } from '../labels/creer-activite-depuis-rdv-echecs.labels'
import { METTRE_A_JOUR_STATUT_RDV_ECHECS } from '../labels/mettre-a-jour-statut-rdv-echecs.labels'

export type StatutSaisi = 'noshow' | 'excused' | 'revoked' | 'seen'

export const useSaisieDuStatut = (fermer: () => void) => {
  const router = useRouter()

  const [miseAJourEnCours, setMiseAJourEnCours] = useState(false)
  const [preparationCraEnCours, setPreparationCraEnCours] = useState(false)

  const creerLeCra = async (rdvId: number) => {
    setPreparationCraEnCours(true)
    const result = await inject(CREER_ACTIVITE_DEPUIS_RDV_ACTION_KEY)({
      rdvId,
    })
    setPreparationCraEnCours(false)

    if (!result.success) {
      createToast({
        priority: 'error',
        message: CREER_ACTIVITE_DEPUIS_RDV_ECHECS[result.error.code],
      })
      return
    }

    fermer()
    router.push(routeConstruite(result.data.urlCreationCra))
  }

  const mettreAJourLeStatut = async (rdvId: number, statut: StatutSaisi) => {
    setMiseAJourEnCours(true)
    const result = await inject(METTRE_A_JOUR_STATUT_RDV_ACTION_KEY)({
      rdvId,
      statut,
    })
    setMiseAJourEnCours(false)

    if (!result.success) {
      createToast({
        priority: 'error',
        message: METTRE_A_JOUR_STATUT_RDV_ECHECS[result.error.code],
      })
      return
    }

    fermer()
    router.refresh()
    createToast({
      priority: 'success',
      message: 'Le statut du RDV a été mis à jour',
    })
  }

  return {
    creerLeCra,
    mettreAJourLeStatut,
    isLoading: miseAJourEnCours || preparationCraEnCours,
  }
}
