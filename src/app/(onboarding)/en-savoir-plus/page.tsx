import type { Metadata } from 'next'
import { authenticateUser } from '@/configuration/authentification/serveur'
import { metadataTitle } from '@/configuration/projet'
import { BienvenuePage } from '@/features/utilisateurs/abilities/marquer-l-onboarding-comme-vu/ui/pages/BienvenuePage'

export const metadata: Metadata = {
  title: metadataTitle('En savoir plus'),
}

const Page = async () => {
  const user = await authenticateUser()

  return (
    <BienvenuePage
      pageSuivante={
        user.coordinateur
          ? '/en-savoir-plus/coordinateur/mes-statistiques'
          : '/en-savoir-plus/mes-activites'
      }
    />
  )
}

export default Page
