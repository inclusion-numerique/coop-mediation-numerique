import {
  ContenuPrincipal,
  SkipLinksPortal,
} from '@/libraries/liens-d-evitement/composants'
import { Breadcrumbs } from '@/libraries/ui/components'
import { Verify } from '../components/Verify'

export const VerificationPage = ({ email }: { email: string | undefined }) => (
  <>
    <SkipLinksPortal />
    <Breadcrumbs
      currentPage="Vérification"
      parents={[{ label: 'Connexion', linkProps: { href: '/connexion' } }]}
    />
    <ContenuPrincipal>
      <Verify email={email} />
    </ContenuPrincipal>
  </>
)
