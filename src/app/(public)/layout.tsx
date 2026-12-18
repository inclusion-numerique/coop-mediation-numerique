import type { PropsWithChildren } from 'react'
import { getSessionUser } from '@/configuration/authentification/serveur'
import { pageDAccueil } from '@/features/authentification/domain/page-d-accueil'
import { PubliqueLayout } from '@/features/navigation/ui/layouts/PubliqueLayout'
import Header from '@/features/navigation/ui/slots/Header.slot'
import { NavigationPublique } from '@/features/navigation/ui/slots/NavigationPublique.slot'
import PublicFooter from '@/features/navigation/ui/slots/PublicFooter.slot'
import TerminerUsurpationHeaderUserMenuItem from '@/features/utilisateurs/abilities/terminer-l-usurpation/ui/slots/TerminerUsurpationHeaderUserMenuItem.slot'

const PublicLayout = async ({ children }: PropsWithChildren) => {
  const user = await getSessionUser()
  return (
    <PubliqueLayout
      entete={
        <Header
          user={user}
          accueil={pageDAccueil(user)}
          terminerUsurpation={<TerminerUsurpationHeaderUserMenuItem />}
          variant="public"
          navigation={
            <NavigationPublique
              accueil={{
                libelle: user ? 'Mon espace' : 'Accueil',
                href: pageDAccueil(user),
              }}
            />
          }
        />
      }
      piedDePage={<PublicFooter />}
    >
      {children}
    </PubliqueLayout>
  )
}

export default PublicLayout
