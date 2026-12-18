'use client'

import { useRouter } from 'next/navigation'
import { useTransition } from 'react'
import { ECHECS_TRANSVERSES } from '@/libraries/nextjs'
import { inject } from '@/libraries/nextjs/injection'
import { createToast } from '@/libraries/ui/toast'
import { REGLER_LA_MAINTENANCE_ACTION_KEY } from '../../action/regler-la-maintenance.key'

export const useReglageDeLaMaintenance = (message: string) => {
  const router = useRouter()
  const [enCours, demarrer] = useTransition()

  const regler = (activer: boolean) =>
    demarrer(async () => {
      const resultat = await inject(REGLER_LA_MAINTENANCE_ACTION_KEY)(
        activer
          ? {
              _tag: 'Activer',
              message: message.trim() === '' ? null : message,
            }
          : { _tag: 'Desactiver' },
      )

      if (!resultat.success) {
        createToast({
          priority: 'error',
          message: ECHECS_TRANSVERSES[resultat.error.code],
        })
        return
      }

      createToast({
        priority: 'success',
        message:
          resultat.data._tag === 'Active'
            ? 'Mode maintenance activé'
            : 'Mode maintenance désactivé',
      })
      router.refresh()
    })

  return { enCours, regler }
}
