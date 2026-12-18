'use client'

import { createDynamicModal } from '@/libraries/ui/components'
import { RdvCollectifAnnule } from '../components/RdvCollectifAnnule'
import { RdvHonore } from '../components/RdvHonore'
import { RdvNonHonore } from '../components/RdvNonHonore'
import { useSaisieDuStatut } from '../hooks/use-saisie-du-statut'

export type RdvASaisir = {
  readonly id: number
  readonly collectif: boolean
}

const SaisieDuStatutDuRdvDynamicModal = createDynamicModal<RdvASaisir | null>({
  id: 'rdv-status-update',
  isOpenedByDefault: false,
  initialState: null,
})

export const useOuvrirLaSaisieDuStatut = (): ((rdv: RdvASaisir) => void) =>
  SaisieDuStatutDuRdvDynamicModal.useOpen()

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
