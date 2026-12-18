import {
  ContenuPrincipal,
  SkipLinksPortal,
} from '@/libraries/liens-d-evitement/composants'
import {
  AdministrationBreadcrumbs,
  AdministrationInfoCard,
  AdministrationTitle,
  CoopPageContainer,
} from '@/libraries/ui/components'
import type { CompteAdministre } from '../../domain/comptes-administres'
import AdministrationSyncUserDataButton from '../components/AdministrationSyncUserDataButton'
import { DerniereSynchronisation } from '../components/DerniereSynchronisation'
import { DetailsDeLIntegration } from '../components/DetailsDeLIntegration'

export const AdministrationRdvspUserPage = ({
  data: {
    user: { name, rdvAccount, id: userId, webhookStatus },
  },
  timezone = 'Europe/Paris',
}: {
  data: CompteAdministre
  timezone?: string
}) => {
  const { syncLogs } = rdvAccount
  const lastSync = syncLogs.at(0)

  return (
    <CoopPageContainer>
      <SkipLinksPortal />
      <AdministrationBreadcrumbs
        parents={[
          {
            label: 'RDVSP',
            linkProps: { href: `/administration/fonctionnalites/rdvsp` },
          },
        ]}
        currentPage={name ?? 'Utilisateur'}
      />
      <ContenuPrincipal>
        <AdministrationTitle icon="ri-calendar-check-line">
          Rendez-Vous Service Public - {name ?? 'Détails'}
        </AdministrationTitle>
        <AdministrationInfoCard title="Détails de l’intégration">
          <DetailsDeLIntegration
            rdvAccount={rdvAccount}
            webhookStatus={webhookStatus}
            timezone={timezone}
          />
        </AdministrationInfoCard>
        <AdministrationInfoCard
          title="Dernière synchronisation"
          actions={<AdministrationSyncUserDataButton user={{ id: userId }} />}
        >
          <DerniereSynchronisation lastSync={lastSync} timezone={timezone} />
        </AdministrationInfoCard>
      </ContenuPrincipal>
    </CoopPageContainer>
  )
}
