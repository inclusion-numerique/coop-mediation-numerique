import type { ReactNode } from 'react'
import { contentId } from '@/libraries/liens-d-evitement'
import { SkipLinksPortal } from '@/libraries/liens-d-evitement/composants'

export const RdvServicePublicLayout = ({
  children,
}: {
  children: ReactNode
}) => (
  <div className="fr-flex fr-direction-column fr-background-alt--blue-ecume fr-height-full">
    <SkipLinksPortal />
    <main
      id={contentId}
      className="fr-container fr-container--narrow fr-mb-20v"
    >
      {children}
    </main>
  </div>
)
