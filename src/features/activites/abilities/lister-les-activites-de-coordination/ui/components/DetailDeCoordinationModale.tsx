'use client'

import type { ModalProps } from '@codegouvfr/react-dsfr/Modal'
import { useIsModalOpen } from '@codegouvfr/react-dsfr/Modal/useIsModalOpen'
import { usePathname, useSearchParams } from 'next/navigation'
import { EnTeteDuDetail } from '@/features/activites/ui/components/detail/EnTeteDuDetail'
import { hrefDeLActivite } from '@/features/activites/ui/presenters/liens.presenter'
import { createDynamicModal } from '@/libraries/ui/components'
import { buttonLoadingClassname } from '@/libraries/ui/utils'
import { useSuppressionDeLaCoordination } from '../hooks/use-suppression-de-la-coordination'
import type { DetailDeCoordination } from '../presenters/liste-des-coordinations.presenter'
import { ConfirmationDeSuppressionDeLaCoordination } from './ConfirmationDeSuppressionDeLaCoordination'
import { ContenuDeLaCoordination } from './ContenuDeLaCoordination'

export const DetailDeCoordinationDynamicModal = createDynamicModal<
  DetailDeCoordination | undefined
>({
  id: 'activite-coordination-modal',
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
      className: buttonLoadingClassname(enCours, 'fr-btn--danger').className,
    },
  },
]

export const DetailDeCoordinationModale = () => {
  const detail = DetailDeCoordinationDynamicModal.useState()
  const cheminCourant = usePathname()
  const recherche = useSearchParams().toString()
  const { confirmation, setConfirmation, enCours, supprimer } =
    useSuppressionDeLaCoordination({
      activiteId: detail?.id,
      apresSuppression: DetailDeCoordinationDynamicModal.close,
    })

  useIsModalOpen(DetailDeCoordinationDynamicModal, {
    onConceal: () => setConfirmation(false),
  })

  if (detail == null) {
    return null
  }

  const retour = `?retour=${encodeURIComponent(`${cheminCourant}${recherche ? `?${recherche}` : ''}`)}`
  const lienDuCra = hrefDeLActivite(detail.segmentDeType, detail.id)

  return (
    <DetailDeCoordinationDynamicModal.Component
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
      <hr />
      {confirmation ? (
        <ConfirmationDeSuppressionDeLaCoordination />
      ) : (
        <ContenuDeLaCoordination
          detail={detail}
          lienDuCra={lienDuCra}
          retour={retour}
          onSupprimer={() => setConfirmation(true)}
        />
      )}
    </DetailDeCoordinationDynamicModal.Component>
  )
}
