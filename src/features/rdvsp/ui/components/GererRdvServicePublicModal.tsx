'use client'
import { createModal, type ModalProps } from '@codegouvfr/react-dsfr/Modal'
import Notice from '@codegouvfr/react-dsfr/Notice'
import classNames from 'classnames'
import { useState } from 'react'
import { useModalVisibility } from '@/libraries/ui/hooks'
import type { CompteDeLaSession } from '../../domain/compte/sante-compte'
import { useDeconnexionDuCompte } from '../hooks/use-deconnexion-du-compte'
import { useSynchronisationDuCompte } from '../hooks/use-synchronisation-du-compte'
import { EtatDeLIntegration } from './EtatDeLIntegration'

export const GererRdvServicePublicModalInstance = createModal({
  id: 'gerer-rdv-service-public',
  isOpenedByDefault: false,
})

const boutonsDeLaModale = (
  state: 'gerer' | 'deconnecter',
  isLoading: boolean,
  {
    onDelete,
    reset,
    onConfirmDelete,
  }: {
    onDelete: () => void
    reset: () => void
    onConfirmDelete: () => void
  },
): NonNullable<ModalProps['buttons']> =>
  state === 'gerer'
    ? [
        {
          title: 'Déconnecter l’intégration',
          doClosesModal: false,
          className: 'fr-btn--danger',
          disabled: isLoading,
          children: 'Déconnecter l’intégration',
          type: 'button',
          onClick: onDelete,
        },
      ]
    : [
        {
          title: 'Annuler',
          priority: 'secondary',
          doClosesModal: true,
          children: 'Annuler',
          type: 'button',
          disabled: isLoading,
          onClick: reset,
        },
        {
          title: 'Déconnecter',
          doClosesModal: false,
          className: classNames(
            'fr-btn--danger',
            isLoading && 'fr-btn--loading',
          ),
          children: 'Déconnecter',
          type: 'button',
          onClick: onConfirmDelete,
        },
      ]

const GererRdvServicePublicModal = ({
  user: { rdvAccount, timezone, id: userId },
}: {
  user: {
    readonly id: string
    readonly timezone: string
    readonly rdvAccount:
      | (CompteDeLaSession & {
          readonly created: string | null
          readonly lastSynced: string | null
        })
      | null
  }
}) => {
  const [state, setState] = useState<'gerer' | 'deconnecter'>('gerer')
  const { synchronisationEnCours, status, lastSynced, error, onSync } =
    useSynchronisationDuCompte({ userId, rdvAccount })
  const { deconnexionEnCours, onConfirmDelete } = useDeconnexionDuCompte()

  const reset = () => {
    setState('gerer')
  }

  const onDelete = () => {
    setState('deconnecter')
  }

  useModalVisibility(GererRdvServicePublicModalInstance.id, {
    onClosed: reset,
  })

  const isLoading = deconnexionEnCours || synchronisationEnCours

  const title =
    state === 'gerer' ? (
      <>
        <span className="fr-icon-arrow-right-line fr-icon--lg fr-mr-2v" />
        Intégration avec RDV Service Public
      </>
    ) : (
      'Déconnecter l’intégration à RDV service Public'
    )

  if (!rdvAccount?.created) {
    return null
  }

  return (
    <GererRdvServicePublicModalInstance.Component
      title={title}
      buttons={boutonsDeLaModale(state, isLoading, {
        onDelete,
        reset,
        onConfirmDelete,
      })}
    >
      {state === 'gerer' && (
        <EtatDeLIntegration
          created={rdvAccount.created}
          status={status}
          lastSynced={lastSynced}
          timezone={timezone}
          error={error}
          isLoading={isLoading}
          onSync={onSync}
        />
      )}
      {state === 'deconnecter' && (
        <>
          <p className="fr-mb-4v">
            En déconnectant votre compte RDV Service Public, vous n’aurez plus
            accès aux fonctionnalités de RDV Service Public intégrées dans La
            Coop de la médiation numérique.
          </p>
          <Notice title="Vous pourrez toujours reconnecter votre compte plus tard." />
        </>
      )}
    </GererRdvServicePublicModalInstance.Component>
  )
}

export default GererRdvServicePublicModal
