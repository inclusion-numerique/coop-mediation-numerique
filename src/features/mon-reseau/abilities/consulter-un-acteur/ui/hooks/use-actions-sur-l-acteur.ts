'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { inject } from '@/libraries/nextjs/injection'
import { createToast } from '@/libraries/ui/toast'
import {
  INVITER_L_ACTEUR_DANS_L_EQUIPE_KEY,
  RETIRER_L_ACTEUR_DE_L_EQUIPE_KEY,
} from '../../action/actions-sur-l-acteur.key'
import {
  INVITER_L_ACTEUR_ECHECS,
  RETIRER_L_ACTEUR_ECHECS,
} from '../labels/actions-sur-l-acteur-echecs.labels'

export const useActionsSurLActeur = ({
  nomAffiche,
  courriel,
  mediateurId,
  coordinateurId,
  fermerLInvitation,
}: {
  nomAffiche: string
  courriel: string
  mediateurId: string | null
  coordinateurId: string | null
  fermerLInvitation: () => void
}) => {
  const router = useRouter()
  const [retrait, demarrerLeRetrait] = useState(false)
  const [invitation, demarrerLInvitation] = useState(false)

  const retirer = async () => {
    if (mediateurId === null || coordinateurId === null) {
      return
    }
    demarrerLeRetrait(true)
    const resultat = await inject(RETIRER_L_ACTEUR_DE_L_EQUIPE_KEY)({
      mediateurId,
      coordinateurId,
    })
    if (!resultat.success) {
      demarrerLeRetrait(false)
      createToast({
        priority: 'error',
        message: `Une erreur est survenue lors de la suppression de ${nomAffiche} de votre équipe : ${RETIRER_L_ACTEUR_ECHECS[resultat.error.code]}`,
      })
      return
    }
    router.refresh()
    createToast({
      priority: 'success',
      message: `${nomAffiche} a bien été retiré de votre équipe`,
    })
  }

  const inviter = async () => {
    demarrerLInvitation(true)
    const resultat = await inject(INVITER_L_ACTEUR_DANS_L_EQUIPE_KEY)({
      emails: [courriel],
    })
    fermerLInvitation()
    if (!resultat.success) {
      demarrerLInvitation(false)
      createToast({
        priority: 'error',
        message: `Une erreur est survenue lors de l'invitation de ${nomAffiche} à votre équipe : ${INVITER_L_ACTEUR_ECHECS[resultat.error.code]}`,
      })
      return
    }
    createToast({
      priority: 'success',
      message: `${nomAffiche} a bien été invité à votre équipe`,
    })
    router.refresh()
  }

  return { retrait, invitation, retirer, inviter }
}
