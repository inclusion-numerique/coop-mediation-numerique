'use client'

import { formatDate } from '@/libraries/date'
import { buttonLoadingClassname } from '@/libraries/ui/utils'
import { ConfirmationDuRetrait } from '../components/ConfirmationDuRetrait'
import { ModaleDeRetraitDynamique } from '../components/ModaleDeRetraitDynamique'
import { useRetraitDuLieu } from '../hooks/use-retrait-du-lieu'

const ModaleDeRetrait = () => {
  const {
    mediateurId,
    structureId,
    mediateurDisplayName,
    structureNom,
    derniereActiviteDate,
    variant,
  } = ModaleDeRetraitDynamique.useState()

  const { isPending, handleConfirm } = useRetraitDuLieu({
    mediateurId,
    lieuId: structureId,
    confirmation:
      variant === 'mediateur'
        ? `${mediateurDisplayName} a bien été retiré du lieu ${structureNom}.`
        : `${structureNom} a bien été retiré de votre liste de lieux d’activité.`,
    fermer: () => ModaleDeRetraitDynamique.close(),
  })

  const formattedDate = derniereActiviteDate
    ? formatDate(new Date(derniereActiviteDate), 'dd.MM.yyyy')
    : null

  return (
    <ModaleDeRetraitDynamique.Component
      title={
        variant === 'mediateur'
          ? `Retirer ${mediateurDisplayName} du lieu ${structureNom} ?`
          : `Retirer ${structureNom} de votre liste`
      }
      buttons={[
        {
          children: 'Annuler',
          priority: 'secondary',
          disabled: isPending,
          type: 'button',
        },
        {
          children: variant === 'mediateur' ? 'Retirer du lieu' : 'Retirer',
          type: 'button',
          onClick: handleConfirm,
          ...buttonLoadingClassname(
            isPending,
            variant === 'mediateur' ? undefined : 'fr-btn--danger',
          ),
          doClosesModal: false,
        },
      ]}
    >
      <ConfirmationDuRetrait
        variant={variant}
        mediateurDisplayName={mediateurDisplayName}
        formattedDate={formattedDate}
      />
    </ModaleDeRetraitDynamique.Component>
  )
}

export default ModaleDeRetrait
