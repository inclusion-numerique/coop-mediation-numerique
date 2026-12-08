'use client'

import ToggleSwitch from '@codegouvfr/react-dsfr/ToggleSwitch'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { useTransition } from 'react'
import { inject } from '@/libraries/nextjs/injection'
import { createToast } from '@/libraries/ui/toast'
import { REGLER_MA_VISIBILITE_CARTO_ACTION_KEY } from '../../action/regler-la-visibilite-carto.key'
import { REGLER_LA_VISIBILITE_CARTO_ECHECS } from '../labels/regler-la-visibilite-carto-echecs.labels'

export const MaVisibiliteCarto = ({ visible }: { visible: boolean }) => {
  const router = useRouter()
  const [enCours, demarrer] = useTransition()

  const basculer = () =>
    demarrer(async () => {
      const resultat = await inject(REGLER_MA_VISIBILITE_CARTO_ACTION_KEY)({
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
            Vos informations{' '}
            <strong>{visible ? 'ne seront plus' : 'seront'}</strong> visibles
            sur la cartographie sous 24h
          </>
        ),
      })
    })

  return (
    <div className="fr-border fr-border-radius--8 fr-p-4w fr-mb-4v">
      <div className="fr-flex fr-align-items-center fr-flex-gap-2v fr-mb-4v">
        <Image
          width={24}
          height={24}
          src="/images/services/cartographie-logo.svg"
          alt=""
        />
        <h2 className="fr-text--xs fr-text--bold fr-text--uppercase fr-mb-0">
          Visibilité sur la cartographie nationale des lieux d'inclusion
          numérique
        </h2>
      </div>
      <div className="fr-mb-4v">
        <ToggleSwitch
          inputTitle="Visibilité du lieu d’activité sur la cartographie"
          disabled={enCours}
          checked={visible}
          label={
            <span className="fr-my-auto">
              Rendre mon profil visible sur la cartographie
            </span>
          }
          labelPosition="left"
          showCheckedHint
          onChange={basculer}
        />
      </div>
      <span className="fr-text--xs fr-text-mention--grey">
        Informations de votre profil visibles par les usagers (mises à jour sous
        24 heures)&nbsp;:
        <br />
        Nom, prénom, adresse e-mail, numéro de téléphone.
      </span>
    </div>
  )
}
