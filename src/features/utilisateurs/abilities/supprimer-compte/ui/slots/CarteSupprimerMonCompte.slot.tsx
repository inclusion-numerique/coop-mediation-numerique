'use client'

import Button from '@codegouvfr/react-dsfr/Button'
import { createModal, type ModalProps } from '@codegouvfr/react-dsfr/Modal'
import { useIsModalOpen } from '@codegouvfr/react-dsfr/Modal/useIsModalOpen'
import { useState, useTransition } from 'react'
import { inject } from '@/libraries/nextjs/injection'
import { Card } from '@/libraries/ui/components'
import { createToast } from '@/libraries/ui/toast'
import { SE_DECONNECTER_KEY } from '../../action/se-deconnecter.key'
import { SUPPRIMER_MON_COMPTE_ACTION_KEY } from '../../action/supprimer-compte.key'
import { ConfirmationParOui } from '../components/ConfirmationParOui'
import { SUPPRIMER_COMPTE_ECHECS } from '../labels/supprimer-compte-echecs.labels'

const SuppressionModal = createModal({
  id: 'delete-profile-modal',
  isOpenedByDefault: false,
})

const boutonsDeSuppression = (
  estConfirme: boolean,
  enCours: boolean,
  supprimer: () => void,
): [
  ModalProps.ActionAreaButtonProps,
  ...ModalProps.ActionAreaButtonProps[],
] => [
  {
    type: 'button',
    children: 'Annuler',
    onClick: SuppressionModal.close,
  },
  {
    type: 'button',
    children: 'Supprimer',
    className: 'fr-btn--danger',
    disabled: !estConfirme || enCours,
    onClick: supprimer,
  },
]

export const CarteSupprimerMonCompte = () => {
  const [enCours, demarrer] = useTransition()
  const [confirmation, setConfirmation] = useState('')
  useIsModalOpen(SuppressionModal, { onConceal: () => setConfirmation('') })

  const estConfirme = confirmation.trim().toLowerCase() === 'oui'

  const supprimer = () =>
    demarrer(async () => {
      if (!estConfirme) {
        return
      }

      const resultat = await inject(SUPPRIMER_MON_COMPTE_ACTION_KEY)()

      if (!resultat.success) {
        SuppressionModal.close()
        createToast({
          priority: 'error',
          message: SUPPRIMER_COMPTE_ECHECS[resultat.error.code],
        })
        return
      }

      await inject(SE_DECONNECTER_KEY)()
    })

  return (
    <>
      <Card
        title={
          <span className="fr-text-title--blue-france">
            Supprimer votre compte
          </span>
        }
        titleAs="h2"
        noBorder
        className="fr-border fr-border-radius--8"
        id="delete-account"
      >
        <div className="fr-flex fr-direction-md-row fr-direction-column fr-flex-gap-4v">
          <p className="fr-mb-0">
            Cette action est irréversible et entraîne la suppression définitive
            de votre profil. Utilisez cette fonction avec précaution.
          </p>
          <div>
            <Button
              className="fr-btn--danger"
              data-testid="open-delete-profile-modal"
              title="Supprimer"
              {...SuppressionModal.buttonProps}
            >
              Supprimer
            </Button>
          </div>
        </div>
      </Card>
      <SuppressionModal.Component
        title="Supprimer le profil"
        buttons={boutonsDeSuppression(estConfirme, enCours, supprimer)}
      >
        <p>
          Êtes-vous sûr de vouloir supprimer votre profil ? Cette action est
          irréversible et entraîne la suppression définitive de votre profil.
        </p>
        <ConfirmationParOui
          id="delete-profile-confirmation"
          libelle={'Écrivez “oui” dans le champ ci-dessous'}
          valeur={confirmation}
          onChange={setConfirmation}
        />
      </SuppressionModal.Component>
    </>
  )
}
