import type { ReactNode } from 'react'
import {
  ContenuPrincipal,
  SkipLinksPortal,
} from '@/libraries/liens-d-evitement/composants'
import { MesureDesEtapes } from '../components/MesureDesEtapes'

export const EtapesDeLInscriptionLayout = ({
  children,
}: {
  children: ReactNode
}) => (
  <>
    <MesureDesEtapes />
    <SkipLinksPortal />
    <ContenuPrincipal className="fr-layout__main fr-background-alt--blue-france">
      <div className="fr-container fr-container--narrow">{children}</div>
    </ContenuPrincipal>
  </>
)
