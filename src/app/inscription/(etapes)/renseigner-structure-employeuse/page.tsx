import { redirect } from 'next/navigation'
import { metadataTitle } from '@/configuration/projet'
import { LierLaDeconnexion } from '@/features/authentification/abilities/se-deconnecter/ui/slots/LierLaDeconnexion.slot'
import { aTermineSonInscription } from '@/features/authentification/domain/page-d-accueil'
import { aUneStructureEmployeuse } from '@/features/authentification/domain/utilisateur-de-la-session'
import { gestionDesOrganisations } from '@/features/authentification/implementations/proconnect/gestion-des-organisations.transfer'
import { proConnectHostname } from '@/features/authentification/implementations/proconnect/proconnect.client'
import { authenticateUser } from '@/features/authentification/middlewares/with-utilisateur-authentifie'
import { StructureARenseignerDansProConnect } from '@/features/employeuse/ui/slots/StructureARenseignerDansProConnect.slot'
import RenseignerStructureEmployeusePage from '@/features/inscription/ui/pages/RenseignerStructureEmployeusePage'

export const dynamic = 'force-dynamic'
export const revalidate = 0

export const metadata = {
  title: metadataTitle('Renseigner votre structure employeuse'),
}

const RenseignerStructureEmployeusePageRoute = async () => {
  const user = await authenticateUser()

  if (aTermineSonInscription(user)) {
    redirect('/coop')
  }

  if (aUneStructureEmployeuse(user)) {
    redirect('/inscription/lieux-activite/structure-employeuse')
  }

  return (
    <RenseignerStructureEmployeusePage
      renseignement={
        <LierLaDeconnexion>
          <StructureARenseignerDansProConnect
            gestionDesOrganisations={gestionDesOrganisations(
              proConnectHostname,
            )}
          />
        </LierLaDeconnexion>
      }
    />
  )
}

export default RenseignerStructureEmployeusePageRoute
