'use client'

import { useRouter } from 'next/navigation'
import { useTransition } from 'react'
import { inject } from '@/libraries/nextjs/injection'
import { createToast } from '@/libraries/ui/toast'
import { CHANGER_LES_ROLES_ACTION_KEY } from '../../action/changer-les-roles.key'
import { CHANGER_LES_ROLES_ECHECS } from '../labels/changer-les-roles-echecs.labels'

export const useChangementDesRoles = ({
  utilisateurId,
  mediateur,
  coordinateur,
  fermer,
}: {
  utilisateurId: string
  mediateur: boolean
  coordinateur: boolean
  fermer: () => void
}) => {
  const router = useRouter()
  const [enCours, demarrer] = useTransition()

  const valider = () =>
    demarrer(async () => {
      const resultat = await inject(CHANGER_LES_ROLES_ACTION_KEY)({
        utilisateurId,
        mediateur,
        coordinateur,
      })

      if (!resultat.success) {
        createToast({
          priority: 'error',
          message: CHANGER_LES_ROLES_ECHECS[resultat.error.code],
        })
        return
      }

      fermer()
      router.refresh()
      createToast({
        priority: 'success',
        message: 'Les rôles ont été mis à jour avec succès',
      })
    })

  return { enCours, valider }
}
