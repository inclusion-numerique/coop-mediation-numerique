import type { ReactNode } from 'react'
import {
  ContenuPrincipal,
  SkipLinksPortal,
} from '@/libraries/liens-d-evitement/composants'

export const RdvServicePublicLayout = ({
  children,
}: {
  children: ReactNode
}) => (
  <div className="fr-flex fr-direction-column fr-background-alt--blue-ecume fr-height-full">
    <SkipLinksPortal />
    <ContenuPrincipal className="fr-container fr-container--narrow fr-mb-20v">
      {children}
    </ContenuPrincipal>
  </div>
)
