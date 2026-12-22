'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { hrefDeLEquipe } from '@/features/equipe/ui/presenters/liens.presenter'
import type { MesureDeLEquipe } from '@/features/equipe/ui/presenters/mesures-de-l-equipe.presenter'
import { routeConstruite } from '@/libraries/nextjs'
import { inject } from '@/libraries/nextjs/injection'
import { type Mesurer, mesurer } from '@/libraries/nextjs/mesure'
import { createToast } from '@/libraries/ui/toast'
import { ACCEPTER_UNE_INVITATION_ACTION_KEY } from '../../action/accepter-une-invitation.key'
import { REFUSER_UNE_INVITATION_ACTION_KEY } from '../../action/refuser-une-invitation.key'
import { ACCEPTER_UNE_INVITATION_ECHECS } from '../labels/accepter-une-invitation-echecs.labels'
import { REFUSER_UNE_INVITATION_ECHECS } from '../labels/refuser-une-invitation-echecs.labels'

const mesurerLEquipe: Mesurer<MesureDeLEquipe> = mesurer

export const useReponseAInvitation = ({
  email,
  coordinateurId,
  lien,
}: {
  email: string
  coordinateurId: string
  lien: string
}) => {
  const router = useRouter()
  const [enCours, setEnCours] = useState(false)

  const accepter = async () => {
    setEnCours(true)
    const resultat = await inject(ACCEPTER_UNE_INVITATION_ACTION_KEY)({
      email,
      coordinateurId,
    })
    setEnCours(false)

    if (!resultat.success) {
      createToast({
        priority: 'error',
        message: ACCEPTER_UNE_INVITATION_ECHECS[resultat.error.code],
      })
      return
    }

    mesurerLEquipe({ categorie: 'Team', action: 'invitation_accepted' })
    createToast({
      priority: 'success',
      message: 'Vous avez accepté l’invitation',
    })
    router.push(hrefDeLEquipe(coordinateurId))
  }

  const refuser = async () => {
    setEnCours(true)
    const resultat = await inject(REFUSER_UNE_INVITATION_ACTION_KEY)({
      email,
      coordinateurId,
    })
    setEnCours(false)

    if (!resultat.success) {
      createToast({
        priority: 'error',
        message: REFUSER_UNE_INVITATION_ECHECS[resultat.error.code],
      })
      return
    }

    mesurerLEquipe({ categorie: 'Team', action: 'invitation_declined' })
    router.push(routeConstruite(`${lien}/refuser`))
  }

  return { enCours, accepter, refuser }
}
