import type { PropsWithChildren } from 'react'
import {
  ContenuPrincipal,
  SkipLinksPortal,
} from '@/libraries/liens-d-evitement/composants'
import { CoopBreadcrumbs, CoopPageContainer } from '@/libraries/ui/components'

const MesBeneficiairesListeLayout = ({ children }: PropsWithChildren) => (
  <CoopPageContainer size={56}>
    <SkipLinksPortal />
    <CoopBreadcrumbs currentPage="Mes bénéficiaires" />
    <ContenuPrincipal>
      <h1 className="fr-text-title--blue-france fr-mt-4v fr-mb-5v">
        Mes bénéficiaires
      </h1>
      {children}
    </ContenuPrincipal>
  </CoopPageContainer>
)

export default MesBeneficiairesListeLayout
