'use client'

import Button from '@codegouvfr/react-dsfr/Button'
import {
  type RdvASaisir,
  SaisieDuStatutDuRdvDynamicModal,
} from '../modales/saisie-du-statut-du-rdv.modale'

export const RenseignerLeStatut = ({ rdv }: { rdv: RdvASaisir }) => {
  const ouvrirLaSaisieDuStatut = SaisieDuStatutDuRdvDynamicModal.useOpen()

  return (
    <Button
      priority="tertiary no outline"
      size="small"
      className="fr-flex-shrink-0"
      title="Renseigner le statut du RDV"
      onClick={() => ouvrirLaSaisieDuStatut(rdv)}
    >
      À renseigner
    </Button>
  )
}
