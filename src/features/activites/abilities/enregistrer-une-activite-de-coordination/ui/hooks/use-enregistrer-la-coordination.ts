'use client'

import { useRouter } from 'next/navigation'
import { ENREGISTRER_UNE_ACTIVITE_DE_COORDINATION_ACTION_KEY } from '@/features/activites/abilities/enregistrer-une-activite-de-coordination/action/enregistrer-une-activite-de-coordination.key'
import type { SaisieDUneActiviteDeCoordination } from '@/features/activites/abilities/enregistrer-une-activite-de-coordination/action/enregistrer-une-activite-de-coordination.validation'
import { cheminInterne } from '@/libraries/chemin-interne'
import { inject } from '@/libraries/nextjs/injection'
import { createToast } from '@/libraries/ui/toast'
import { ENREGISTRER_UNE_ACTIVITE_DE_COORDINATION_ECHECS } from '../labels/enregistrer-une-activite-de-coordination-echecs.labels'

export const useEnregistrerLaCoordination = ({
  confirmation,
  retour,
}: {
  confirmation: string
  retour?: string | undefined
}) => {
  const router = useRouter()

  return async (
    saisie: SaisieDUneActiviteDeCoordination,
    apresLEnregistrement: () => void,
  ) => {
    const resultat = await inject(
      ENREGISTRER_UNE_ACTIVITE_DE_COORDINATION_ACTION_KEY,
    )(saisie)
    if (!resultat.success) {
      createToast({
        priority: 'error',
        message:
          ENREGISTRER_UNE_ACTIVITE_DE_COORDINATION_ECHECS[resultat.error.code],
      })
      return
    }
    createToast({ priority: 'success', message: confirmation })
    apresLEnregistrement()
    router.push(cheminInterne(retour, '/coop/mes-coordinations'))
    router.refresh()
  }
}
