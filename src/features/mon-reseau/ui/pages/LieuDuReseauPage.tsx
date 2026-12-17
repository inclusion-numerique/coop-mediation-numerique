import type { PropsWithChildren } from 'react'
import {
  ContenuPrincipal,
  SkipLinksPortal,
} from '@/libraries/liens-d-evitement/composants'
import { BackButton, CoopBreadcrumbs } from '@/libraries/ui/components'
import { filDArianeDesLieux } from '../presenters/fil-d-ariane.presenter'

export const LieuDuReseauPage = ({ children }: PropsWithChildren) => (
  <>
    <SkipLinksPortal />
    <ContenuPrincipal
      className="fr-container fr-flex fr-justify-content-center"
      style={{ maxWidth: 2500 }}
    >
      {children}
    </ContenuPrincipal>
  </>
)

export const EnteteDuLieuDuReseau = ({
  departement,
  nom,
}: {
  departement: string
  nom: string
}) => (
  <>
    <CoopBreadcrumbs
      parents={filDArianeDesLieux(departement)}
      currentPage={nom}
    />
    <BackButton className="fr-mt-8v" />
  </>
)
