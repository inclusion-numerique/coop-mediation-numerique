'use client'

import Button from '@codegouvfr/react-dsfr/Button'
import { createModal, type ModalProps } from '@codegouvfr/react-dsfr/Modal'
import { useIsModalOpen } from '@codegouvfr/react-dsfr/Modal/useIsModalOpen'
import { useRouter } from 'next/navigation'
import { useState, useTransition } from 'react'
import { inject } from '@/libraries/nextjs/injection'
import { createToast } from '@/libraries/ui/toast'
import { buttonLoadingClassname } from '@/libraries/ui/utils'
import { SUPPRIMER_LE_COMPTE_ACTION_KEY } from '../../action/supprimer-compte.key'
import { ConfirmationParOui } from '../components/ConfirmationParOui'
import { SUPPRIMER_COMPTE_ECHECS } from '../labels/supprimer-compte-echecs.labels'

const SuppressionModal = createModal({
  id: 'admin-delete-user-modal',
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
    children: 'Annuler',
    priority: 'secondary',
    onClick: SuppressionModal.close,
  },
  {
    children: 'Supprimer',
    doClosesModal: false,
    disabled: !estConfirme,
    onClick: supprimer,
    ...buttonLoadingClassname(enCours, 'fr-btn--danger'),
  },
]

export const BoutonSupprimerLeCompte = ({
  utilisateurId,
  nom,
}: {
  utilisateurId: string
  nom: string
}) => {
  const router = useRouter()
  const [enCours, demarrer] = useTransition()
  const [confirmation, setConfirmation] = useState('')
  useIsModalOpen(SuppressionModal, { onConceal: () => setConfirmation('') })

  const estConfirme = confirmation.trim().toLowerCase() === 'oui'

  const supprimer = () =>
    demarrer(async () => {
      if (!estConfirme) {
        return
      }

      const resultat = await inject(SUPPRIMER_LE_COMPTE_ACTION_KEY)({
        utilisateurId,
      })

      if (!resultat.success) {
        createToast({
          priority: 'error',
          message: SUPPRIMER_COMPTE_ECHECS[resultat.error.code],
        })
        return
      }

      SuppressionModal.close()
      createToast({
        priority: 'success',
        message: `L'utilisateur ${nom} a été supprimé`,
      })
      router.refresh()
    })

  return (
    <>
      <SuppressionModal.Component
        title="Supprimer l'utilisateur"
        buttons={boutonsDeSuppression(estConfirme, enCours, supprimer)}
      >
        <p>
          Êtes-vous sûr de vouloir supprimer le compte de <strong>{nom}</strong>
          &nbsp;? Cette action est irréversible et entraîne la suppression
          définitive du profil.
        </p>
        <ConfirmationParOui
          id="delete-user-confirmation"
          libelle={'Écrivez "oui" dans le champ ci-dessous pour confirmer'}
          valeur={confirmation}
          onChange={setConfirmation}
        />
      </SuppressionModal.Component>
      <Button
        type="button"
        iconId="fr-icon-delete-line"
        size="small"
        className="fr-btn--danger"
        nativeButtonProps={SuppressionModal.buttonProps}
      >
        Supprimer
      </Button>
    </>
  )
}
