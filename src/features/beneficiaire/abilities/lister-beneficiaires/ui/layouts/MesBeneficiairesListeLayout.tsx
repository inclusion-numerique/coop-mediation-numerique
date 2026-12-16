import type { PropsWithChildren } from 'react'
import { contentId } from '@/libraries/liens-d-evitement'
import { SkipLinksPortal } from '@/libraries/liens-d-evitement/composants'
import { CoopBreadcrumbs, CoopPageContainer } from '@/libraries/ui/components'

const MesBeneficiairesListeLayout = ({ children }: PropsWithChildren) => (
  <CoopPageContainer size={56}>
    <SkipLinksPortal />
    <CoopBreadcrumbs currentPage="Mes bénéficiaires" />
    <main id={contentId}>
      <h1 className="fr-text-title--blue-france fr-mt-4v fr-mb-5v">
        Mes bénéficiaires
      </h1>
      {children}
    </main>
  </CoopPageContainer>
)

export default MesBeneficiairesListeLayout
