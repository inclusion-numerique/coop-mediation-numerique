'use client'

import { RdvCollectifAnnule } from '../components/RdvCollectifAnnule'
import { RdvHonore } from '../components/RdvHonore'
import { RdvNonHonore } from '../components/RdvNonHonore'
import { useSaisieDuStatut } from '../hooks/use-saisie-du-statut'
import {
  type RdvASaisir,
  SaisieDuStatutDuRdvDynamicModal,
} from '../modales/saisie-du-statut-du-rdv.modale'

const SaisieDuStatutDuRdv = ({
  initialState,
}: {
  initialState?: RdvASaisir
}) => {
  const rdv = SaisieDuStatutDuRdvDynamicModal.useState() ?? initialState
  const { creerLeCra, mettreAJourLeStatut, isLoading } = useSaisieDuStatut(() =>
    SaisieDuStatutDuRdvDynamicModal.close(),
  )

  if (!rdv) {
    return null
  }

  const isCollectif = rdv.collectif

  return (
    <SaisieDuStatutDuRdvDynamicModal.Component
      title={
        isCollectif
          ? 'Renseignez le statut du RDV collectif passé'
          : 'Renseignez le statut du RDV passé'
      }
    >
      <div className="fr-flex fr-direction-column fr-flex-gap-6v">
        <RdvHonore
          isCollectif={isCollectif}
          onCreerLeCra={() => creerLeCra(rdv.id)}
          onSansCra={() => mettreAJourLeStatut(rdv.id, 'seen')}
        />
        {isCollectif ? (
          <RdvCollectifAnnule
            isLoading={isLoading}
            onAnnuler={() => mettreAJourLeStatut(rdv.id, 'revoked')}
          />
        ) : (
          <RdvNonHonore
            onChoisir={(statut) => mettreAJourLeStatut(rdv.id, statut)}
          />
        )}
      </div>
    </SaisieDuStatutDuRdvDynamicModal.Component>
  )
}

export default SaisieDuStatutDuRdv
