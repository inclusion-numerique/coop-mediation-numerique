'use client'

import Alert from '@codegouvfr/react-dsfr/Alert'
import Button from '@codegouvfr/react-dsfr/Button'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import {
  type CompteDeLaSession,
  statutDuCompteDeLaSession,
} from '@/features/rdvsp/domain/compte/sante-compte'
import {
  MESURE_DE_LA_PRISE_DE_RENDEZ_VOUS,
  type MesureDeRdvsp,
} from '@/features/rdvsp/ui/presenters/mesures-de-rdvsp.presenter'
import { routeConstruite } from '@/libraries/nextjs'
import { inject } from '@/libraries/nextjs/injection'
import { type Mesurer, mesurer } from '@/libraries/nextjs/mesure'
import { createToast } from '@/libraries/ui/toast'
import { buttonLoadingClassname } from '@/libraries/ui/utils'
import { PRENDRE_RENDEZ_VOUS_ACTION_KEY } from '../../action/prendre-rendez-vous.key'
import { PRENDRE_RENDEZ_VOUS_ECHECS } from '../labels/prendre-rendez-vous-echecs.labels'
import { avertissementDesRefus } from '../presenters/refus-de-mise-a-jour.presenter'

const mesurerRdvsp: Mesurer<MesureDeRdvsp> = mesurer

type DepartEnAttente = {
  readonly url: string
  readonly avertissement: string
}

const prendreLeFocus = (bouton: HTMLButtonElement | null) => bouton?.focus()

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
  const [departEnAttente, setDepartEnAttente] =
    useState<DepartEnAttente | null>(null)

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

    mesurerRdvsp(MESURE_DE_LA_PRISE_DE_RENDEZ_VOUS)
    const avertissement = avertissementDesRefus(result.data.refus)

    if (avertissement === null) {
      router.push(routeConstruite(result.data.url))
      return
    }

    setEnCours(false)
    setDepartEnAttente({ url: result.data.url, avertissement })
  }

  if (departEnAttente !== null) {
    return (
      <div className="fr-width-full">
        <Alert
          severity="warning"
          small
          description={departEnAttente.avertissement}
        />
        <Button
          className="fr-mt-4v"
          size="small"
          iconId="fr-icon-arrow-right-line"
          iconPosition="right"
          type="button"
          ref={prendreLeFocus}
          onClick={() => router.push(routeConstruite(departEnAttente.url))}
        >
          Continuer vers RDV Service Public
        </Button>
      </div>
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
