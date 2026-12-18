import type { PropsWithChildren } from 'react'
import {
  ContenuPrincipal,
  SkipLinksPortal,
} from '@/libraries/liens-d-evitement/composants'

const InscriptionStepsLayout = ({ children }: PropsWithChildren) => (
  <>
    <SkipLinksPortal />
    <ContenuPrincipal className="fr-layout__main fr-background-alt--blue-france">
      <div className="fr-container fr-container--narrow">{children}</div>
    </ContenuPrincipal>
  </>
)

export default InscriptionStepsLayout
