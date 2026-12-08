'use client'

import Button from '@codegouvfr/react-dsfr/Button'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import {
  type CompteDeLaSession,
  statutDuCompteDeLaSession,
} from '@/features/rdvsp/domain/compte/sante-compte'
import { routeConstruite } from '@/libraries/nextjs'
import { inject } from '@/libraries/nextjs/injection'
import { createToast } from '@/libraries/ui/toast'
import { buttonLoadingClassname } from '@/libraries/ui/utils'
import { PRENDRE_RENDEZ_VOUS_ACTION_KEY } from '../../action/prendre-rendez-vous.key'
import { PRENDRE_RENDEZ_VOUS_ECHECS } from '../labels/prendre-rendez-vous-echecs.labels'
import { avertissementDesRefus } from '../presenters/refus-de-mise-a-jour.presenter'

const DELAI_DE_LECTURE_EN_MS = 5000

const PrendreRendezVousAvecBeneficiaireButton = ({
  beneficiaire,
  user,
  className,
}: {
  beneficiaire: { id: string }
  user: {
    readonly id: string
    readonly rdvAccount: CompteDeLaSession | null
  }
  className?: string
}) => {
  const [enCours, setEnCours] = useState(false)

  const oauthStatus = statutDuCompteDeLaSession(user.rdvAccount)

  const router = useRouter()

  if (oauthStatus !== 'connecte') {
    return null
  }

  const onClick = async () => {
    setEnCours(true)
    const result = await inject(PRENDRE_RENDEZ_VOUS_ACTION_KEY)({
      beneficiaireId: beneficiaire.id,
    })

    if (!result.success) {
      setEnCours(false)
      createToast({
        priority: 'error',
        message: PRENDRE_RENDEZ_VOUS_ECHECS[result.error.code],
      })
      return
    }

    const avertissement = avertissementDesRefus(result.data.refus)

    if (avertissement === null) {
      router.push(routeConstruite(result.data.url))
      return
    }

    createToast({
      priority: 'warning',
      message: avertissement,
    })
    setTimeout(
      () => router.push(routeConstruite(result.data.url)),
      DELAI_DE_LECTURE_EN_MS,
    )
  }

  return (
    <Button
      priority="primary"
      size="small"
      iconId="fr-icon-calendar-line"
      {...buttonLoadingClassname(enCours)}
      onClick={onClick}
      type="button"
      {...(className === undefined ? {} : { className })}
    >
      Planifier un rendez-vous
    </Button>
  )
}

export default PrendreRendezVousAvecBeneficiaireButton
