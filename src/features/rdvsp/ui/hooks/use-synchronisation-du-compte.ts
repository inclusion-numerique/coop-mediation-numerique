'use client'

import { useState } from 'react'
import { inject } from '@/libraries/nextjs/injection'
import { createToast } from '@/libraries/ui/toast'
import { DECLENCHER_SYNCHRONISATION_ACTION_KEY } from '../../action/declencher-synchronisation.key'
import {
  type CompteDeLaSession,
  type StatutIntegration,
  statutDuCompteDeLaSession,
} from '../../domain/compte/sante-compte'
import { DECLENCHER_SYNCHRONISATION_ECHECS } from '../labels/declencher-synchronisation-echecs.labels'

export const useSynchronisationDuCompte = ({
  userId,
  rdvAccount,
}: {
  userId: string
  rdvAccount:
    | (CompteDeLaSession & { readonly lastSynced: string | null })
    | null
}) => {
  const [synchronisationEnCours, setSynchronisationEnCours] = useState(false)

  const [status, setStatus] = useState<StatutIntegration>(
    statutDuCompteDeLaSession(rdvAccount),
  )

  const [lastSynced, setLastSynced] = useState<Date | null>(
    rdvAccount?.lastSynced ? new Date(rdvAccount.lastSynced) : null,
  )
  const [error, setError] = useState<string | null>(rdvAccount?.error || null)

  const onSync = async () => {
    setSynchronisationEnCours(true)

    const resultat = await inject(DECLENCHER_SYNCHRONISATION_ACTION_KEY)({
      utilisateurId: userId,
    })

    setSynchronisationEnCours(false)

    if (!resultat.success) {
      const message = DECLENCHER_SYNCHRONISATION_ECHECS[resultat.error.code]
      setError(message)
      setStatus('enPanne')
      createToast({ priority: 'error', message })
      return
    }

    if (resultat.data.synchroniseeLe !== null) {
      setLastSynced(resultat.data.synchroniseeLe)
    }

    setError(null)
    setStatus('connecte')
    createToast({
      priority: 'success',
      message: 'Les informations ont été synchronisées avec succès.',
    })
  }

  return { synchronisationEnCours, status, lastSynced, error, onSync }
}
