'use client'

import ToggleSwitch from '@codegouvfr/react-dsfr/ToggleSwitch'
import { useRouter } from 'next/navigation'
import { useTransition } from 'react'
import { inject } from '@/libraries/nextjs/injection'
import { createToast } from '@/libraries/ui/toast'
import { REGLER_LA_VISIBILITE_CARTO_ACTION_KEY } from '../../action/regler-la-visibilite-carto.key'
import { REGLER_LA_VISIBILITE_CARTO_ECHECS } from '../labels/regler-la-visibilite-carto-echecs.labels'

export const VisibiliteCartoDuMediateur = ({
  mediateurId,
  visible,
}: {
  mediateurId: string
  visible: boolean
}) => {
  const router = useRouter()
  const [enCours, demarrer] = useTransition()

  const basculer = () =>
    demarrer(async () => {
      const resultat = await inject(REGLER_LA_VISIBILITE_CARTO_ACTION_KEY)({
        mediateurId,
        visible: !visible,
      })

      if (!resultat.success) {
        createToast({
          priority: 'error',
          message: REGLER_LA_VISIBILITE_CARTO_ECHECS[resultat.error.code],
        })
        return
      }

      router.refresh()
      createToast({
        priority: 'success',
        message: (
          <>
            Le profil de ce médiateur{' '}
            <strong>{visible ? 'ne sera plus' : 'sera'}</strong> visible sur la
            cartographie sous 24h
          </>
        ),
      })
    })

  return (
    <ToggleSwitch
      inputTitle="Visibilité du profil du médiateur sur la cartographie"
      disabled={enCours}
      checked={visible}
      label={<span className="fr-my-auto">Profil visible</span>}
      labelPosition="left"
      showCheckedHint
      onChange={basculer}
    />
  )
}
