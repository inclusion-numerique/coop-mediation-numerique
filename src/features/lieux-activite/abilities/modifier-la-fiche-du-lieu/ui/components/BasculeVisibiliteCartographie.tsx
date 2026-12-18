'use client'

import ToggleSwitch from '@codegouvfr/react-dsfr/ToggleSwitch'
import { useRouter } from 'next/navigation'
import { type ReactNode, useState } from 'react'
import {
  type MesureDesLieux,
  mesureDeLaVisibilite,
} from '@/features/lieux-activite/ui/presenters/mesures-des-lieux.presenter'
import { avecRepliReseau } from '@/libraries/nextjs'
import { type Mesurer, mesurer } from '@/libraries/nextjs/mesure'
import { createToast } from '@/libraries/ui/toast'
import type { EnregistrerUneSection } from '../hooks/use-enregistrement-de-section'
import { MODIFIER_LA_FICHE_DU_LIEU_ECHECS } from '../labels/modifier-la-fiche-du-lieu-echecs.labels'

const mesurerLesLieux: Mesurer<MesureDesLieux> = mesurer

export const BasculeVisibiliteCartographie = ({
  id,
  publie,
  enregistrer,
  children,
}: {
  id: string
  publie: boolean
  enregistrer: EnregistrerUneSection
  children: ReactNode
}) => {
  const router = useRouter()
  const [visible, setVisible] = useState(publie)
  const [enCours, setEnCours] = useState(false)

  const basculer = async (nouvelEtat: boolean) => {
    setVisible(nouvelEtat)
    setEnCours(true)

    const resultat = await avecRepliReseau(enregistrer)({
      id,
      modification: {
        section: 'VisibiliteCartographie',
        visiblePourCartographieNationale: nouvelEtat,
      },
    })

    setEnCours(false)

    if (!resultat.success) {
      setVisible(!nouvelEtat)
      createToast({
        priority: 'error',
        message: MODIFIER_LA_FICHE_DU_LIEU_ECHECS[resultat.error.code],
      })
      return
    }

    mesurerLesLieux(mesureDeLaVisibilite(nouvelEtat))
    createToast({
      priority: 'success',
      message: 'Le lieu d’activité a bien été modifié.',
    })
    router.refresh()
  }

  return (
    <>
      <div className="fr-px-4w fr-py-3w">
        <ToggleSwitch
          label="Rendre ce lieu visible sur la cartographie nationale"
          checked={visible}
          disabled={enCours}
          showCheckedHint={false}
          onChange={basculer}
        />
      </div>
      {visible && children}
    </>
  )
}
