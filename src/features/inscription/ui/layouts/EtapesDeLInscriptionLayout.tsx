import type { ReactNode } from 'react'
import {
  ContenuPrincipal,
  SkipLinksPortal,
} from '@/libraries/liens-d-evitement/composants'

export const EtapesDeLInscriptionLayout = ({
  children,
}: {
  children: ReactNode
}) => (
  <>
    <SkipLinksPortal />
    <ContenuPrincipal className="fr-layout__main fr-background-alt--blue-france">
      <div className="fr-container fr-container--narrow">{children}</div>
    </ContenuPrincipal>
  </>
)
