import type { Metadata } from 'next'
import { getSessionUser } from '@/configuration/authentification/serveur'
import { metadataTitle } from '@/configuration/projet'
import { aTermineSonInscription } from '@/features/authentification/domain/page-d-accueil'
import {
  estCoordinateur,
  estMediateur,
} from '@/features/authentification/domain/profils-d-utilisateur'
import {
  pageDuPlan,
  planDuSite,
  visiteurDuSite,
} from '@/features/navigation/domain'
import { PlanDuSitePage } from '@/features/navigation/ui/pages/PlanDuSitePage'
import { PAGES_DU_SITE } from '@/generated/plan-du-site'

export const metadata: Metadata = {
  title: metadataTitle('Plan du site'),
}

const Page = async () => {
  const user = await getSessionUser()

  return (
    <PlanDuSitePage
      rubriques={planDuSite(PAGES_DU_SITE.map(pageDuPlan))(
        visiteurDuSite(
          user && {
            role: user.role,
            inscriptionAchevee: aTermineSonInscription(user),
            mediateur: estMediateur(user),
            coordinateur: estCoordinateur(user),
          },
        ),
      )}
    />
  )
}

export default Page
