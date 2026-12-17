import type { Route } from 'next'
import {
  ContenuPrincipal,
  SkipLinksPortal,
} from '@/libraries/liens-d-evitement/composants'
import { Breadcrumbs } from '@/libraries/ui/components'
import SigninPanel, {
  type AffichageDeLaConnexion,
} from '../components/SigninPanel'

export const ConnexionPage = ({
  error,
  callbackUrl,
  connexion,
}: {
  error?: string | undefined
  callbackUrl: Route
  connexion: AffichageDeLaConnexion
}) => (
  <>
    <SkipLinksPortal />
    <Breadcrumbs currentPage="Connexion" />
    <ContenuPrincipal>
      <SigninPanel
        error={error}
        callbackUrl={callbackUrl}
        connexion={connexion}
      />
    </ContenuPrincipal>
  </>
)
