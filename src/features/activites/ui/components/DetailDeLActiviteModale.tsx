'use client'

import type { ModalProps } from '@codegouvfr/react-dsfr/Modal'
import { useIsModalOpen } from '@codegouvfr/react-dsfr/Modal/useIsModalOpen'
import classNames from 'classnames'
import { usePathname, useSearchParams } from 'next/navigation'
import { hrefDeLActivite } from '@/features/activites/ui/presenters/liens.presenter'
import { createDynamicModal } from '@/libraries/ui/components'
import { useSuppressionDeLActivite } from '../hooks/use-suppression-de-l-activite'
import type { DetailDActivite } from '../presenters/detail-de-l-activite.presenter'
import { ActionsSurLActivite } from './detail/ActionsSurLActivite'
import { ConfirmationDeSuppressionDeLActivite } from './detail/ConfirmationDeSuppressionDeLActivite'
import { ContenuDeLActivite } from './detail/ContenuDeLActivite'
import { EnTeteDuDetail } from './detail/EnTeteDuDetail'
import { ResumeDeLActivite } from './detail/ResumeDeLActivite'

export const DetailDeLActiviteDynamicModal = createDynamicModal<
  DetailDActivite | undefined
>({
  id: 'activite-details',
  isOpenedByDefault: false,
  initialState: undefined,
})

const boutonsDeConfirmation = ({
  enCours,
  annuler,
  supprimer,
}: {
  enCours: boolean
  annuler: () => void
  supprimer: () => void
}): [
  ModalProps.ActionAreaButtonProps,
  ...ModalProps.ActionAreaButtonProps[],
] => [
  {
    title: 'Annuler',
    priority: 'secondary',
    doClosesModal: false,
    children: 'Annuler',
    type: 'button',
    disabled: enCours,
    onClick: annuler,
  },
  {
    title: 'Supprimer',
    doClosesModal: false,
    children: 'Supprimer',
    type: 'button',
    onClick: supprimer,
    nativeButtonProps: {
      className: classNames('fr-btn--danger', enCours && 'fr-btn--loading'),
    },
  },
]

export const DetailDeLActiviteModale = () => {
  const detail = DetailDeLActiviteDynamicModal.useState()
  const cheminCourant = usePathname()
  const recherche = useSearchParams().toString()
  const { confirmation, setConfirmation, enCours, supprimer } =
    useSuppressionDeLActivite({
      activiteId: detail?.id,
      apresSuppression: DetailDeLActiviteDynamicModal.close,
    })

  useIsModalOpen(DetailDeLActiviteDynamicModal, {
    onConceal: () => setConfirmation(false),
  })

  if (detail === undefined) {
    return null
  }

  const retour = `${cheminCourant}${recherche ? `?${recherche}` : ''}`
  const lienDuCra = hrefDeLActivite(detail.segmentDeType, detail.id)

  return (
    <DetailDeLActiviteDynamicModal.Component
      title={
        <EnTeteDuDetail
          titre={detail.titre}
          enregistreeLe={detail.enregistreeLe}
          modifieeLe={detail.modifieeLe}
        />
      }
      className="modale-de-detail"
      {...(confirmation
        ? {
            buttons: boutonsDeConfirmation({
              enCours,
              annuler: () => setConfirmation(false),
              supprimer,
            }),
          }
        : {})}
    >
      <ResumeDeLActivite detail={detail} />
      {confirmation ? (
        <ConfirmationDeSuppressionDeLActivite />
      ) : (
        <>
          <ActionsSurLActivite
            lienDuCra={lienDuCra}
            retour={retour}
            onSupprimer={() => setConfirmation(true)}
          />
          <ContenuDeLActivite detail={detail} retour={retour} />
        </>
      )}
    </DetailDeLActiviteDynamicModal.Component>
  )
}
