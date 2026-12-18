'use client'

import Button from '@codegouvfr/react-dsfr/Button'
import { createModal, type ModalProps } from '@codegouvfr/react-dsfr/Modal'
import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { dateAsDay } from '@/libraries/date'
import { buttonLoadingClassname } from '@/libraries/ui/utils'
import {
  type EnCours,
  useGestionDeLInvitation,
} from '../hooks/use-gestion-de-l-invitation'

const boutonsDeGestion = (
  email: string,
  enCours: EnCours,
  executer: (action: Exclude<EnCours, 'aucune'>, succes: string) => void,
): [
  ModalProps.ActionAreaButtonProps,
  ...ModalProps.ActionAreaButtonProps[],
] => [
  {
    children: "Supprimer l'invitation",
    priority: 'primary',
    onClick: () =>
      executer('annulation', `L'invitation pour ${email} a bien été supprimée`),
    ...buttonLoadingClassname(enCours === 'annulation', 'fr-btn--danger'),
  },
  {
    children: "Relancer l'invitation",
    onClick: () =>
      executer('relance', `L'invitation pour ${email} a bien été renvoyée`),
    iconId: 'fr-icon-mail-line',
    iconPosition: 'right',
    ...buttonLoadingClassname(enCours === 'relance'),
  },
]

const GererUneInvitation = ({
  email,
  coordinateurId,
  envoyeeLe,
}: {
  email: string
  coordinateurId: string
  envoyeeLe: Date
}) => {
  const [estMonte, setEstMonte] = useState(false)

  useEffect(() => setEstMonte(true), [])

  const {
    Component: Modale,
    close,
    buttonProps,
  } = createModal({
    id: `invitation-modal-${email}`,
    isOpenedByDefault: false,
  })

  const { enCours, executer } = useGestionDeLInvitation({
    email,
    coordinateurId,
    fermer: close,
  })

  return (
    <>
      {estMonte &&
        createPortal(
          <Modale
            title={`Invitation envoyée le ${dateAsDay(envoyeeLe)}`}
            buttons={boutonsDeGestion(email, enCours, executer)}
          >
            <p className="fr-text-mention--grey fr-mb-0">
              Adresse électronique
            </p>
            <p className="fr-text--bold fr-mb-0">{email}</p>
          </Modale>,
          document.body,
        )}
      <Button
        title={`Gérer l’invitation de ${email}`}
        aria-label={`Gérer l’invitation de ${email}`}
        size="small"
        priority="tertiary"
        {...buttonProps}
        {...buttonLoadingClassname(
          enCours !== 'aucune',
          'fr-position-relative fr-index-10',
        )}
      >
        <span className="ri-mail-settings-line" aria-hidden />
      </Button>
    </>
  )
}

export default GererUneInvitation
