import type { ReactNode } from 'react'
import {
  ContenuPrincipal,
  SkipLinksPortal,
} from '@/libraries/liens-d-evitement/composants'
import {
  AdministrationBreadcrumbs,
  AdministrationTitle,
  Card,
  CoopPageContainer,
} from '@/libraries/ui/components'

export const OutilsAdministrateurPage = ({
  maintenance,
  exportDesAccompagnements,
  relances,
}: {
  maintenance: ReactNode
  exportDesAccompagnements: ReactNode
  relances: ReactNode
}) => (
  <CoopPageContainer>
    <SkipLinksPortal />
    <AdministrationBreadcrumbs currentPage="Outils" />
    <ContenuPrincipal>
      <AdministrationTitle icon="fr-icon-settings-5-line">
        Outils administrateur
      </AdministrationTitle>
      <div className="fr-container fr-my-8w">
        <div className="fr-grid-row fr-grid-row--gutters">
          <div className="fr-col-12">
            <Card titleAs="h2" title="Mode maintenance">
              {maintenance}
            </Card>
          </div>
          <div className="fr-col-12">
            <Card titleAs="h2" title="Export des accompagnements">
              {exportDesAccompagnements}
            </Card>
          </div>
          <div className="fr-col-12">
            <Card titleAs="h2" title="Lancer une action planifiée">
              <div className="fr-flex fr-direction-column fr-flex-gap-6v">
                {relances}
              </div>
            </Card>
          </div>
        </div>
      </div>
    </ContenuPrincipal>
  </CoopPageContainer>
)
