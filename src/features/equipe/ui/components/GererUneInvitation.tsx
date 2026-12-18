'use client'

import Button from '@codegouvfr/react-dsfr/Button'
import { createModal } from '@codegouvfr/react-dsfr/Modal'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import type { MesureDeLEquipe } from '@/features/equipe/ui/presenters/mesures-de-l-equipe.presenter'
import { dateAsDay } from '@/libraries/date'
import { inject } from '@/libraries/nextjs/injection'
import { type Mesurer, mesurer } from '@/libraries/nextjs/mesure'
import { createToast } from '@/libraries/ui/toast'
import { buttonLoadingClassname } from '@/libraries/ui/utils'
import { ANNULER_UNE_INVITATION_ACTION_KEY } from '../../action/annuler-une-invitation.key'
import { RELANCER_UNE_INVITATION_ACTION_KEY } from '../../action/relancer-une-invitation.key'
import { GERER_UNE_INVITATION_ECHECS } from '../labels/gerer-une-invitation-echecs.labels'

type EnCours = 'aucune' | 'annulation' | 'relance'

const mesurerLEquipe: Mesurer<MesureDeLEquipe> = mesurer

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
  const [enCours, setEnCours] = useState<EnCours>('aucune')
  const router = useRouter()

  useEffect(() => setEstMonte(true), [])

  const {
    Component: Modale,
    close,
    buttonProps,
  } = createModal({
    id: `invitation-modal-${email}`,
    isOpenedByDefault: false,
  })

  const executer = async (
    action: Exclude<EnCours, 'aucune'>,
    succes: string,
  ) => {
    setEnCours(action)
    const resultat = await inject(
      action === 'annulation'
        ? ANNULER_UNE_INVITATION_ACTION_KEY
        : RELANCER_UNE_INVITATION_ACTION_KEY,
    )({ email, coordinateurId })
    setEnCours('aucune')
    close()

    if (!resultat.success) {
      createToast({
        priority: 'error',
        message: GERER_UNE_INVITATION_ECHECS[resultat.error.code],
      })
      return
    }

    if (action === 'relance')
      mesurerLEquipe({ categorie: 'Team', action: 'invitation_resent' })
    router.refresh()
    createToast({ priority: 'success', message: succes })
  }

  return (
    <>
      {estMonte &&
        createPortal(
          <Modale
            title={`Invitation envoyée le ${dateAsDay(envoyeeLe)}`}
            buttons={[
              {
                children: "Supprimer l'invitation",
                priority: 'primary',
                onClick: () =>
                  executer(
                    'annulation',
                    `L'invitation pour ${email} a bien été supprimée`,
                  ),
                ...buttonLoadingClassname(
                  enCours === 'annulation',
                  'fr-btn--danger',
                ),
              },
              {
                children: "Relancer l'invitation",
                onClick: () =>
                  executer(
                    'relance',
                    `L'invitation pour ${email} a bien été renvoyée`,
                  ),
                iconId: 'fr-icon-mail-line',
                iconPosition: 'right',
                ...buttonLoadingClassname(enCours === 'relance'),
              },
            ]}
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
