import { redirect } from 'next/navigation'
import { metadataTitle } from '@/configuration/projet'
import { LierLaDeconnexion } from '@/features/authentification/abilities/se-deconnecter/ui/slots/LierLaDeconnexion.slot'
import { aTermineSonInscription } from '@/features/authentification/domain/page-d-accueil'
import { gestionDesOrganisations } from '@/features/authentification/implementations/proconnect/gestion-des-organisations.transfer'
import { proConnectHostname } from '@/features/authentification/implementations/proconnect/proconnect.client'
import { authenticateUser } from '@/features/authentification/middlewares/with-utilisateur-authentifie'
import { ModifierDansProConnect } from '@/features/employeuse/ui/slots/ModifierDansProConnect.slot'
import StructureAdministrativeCard from '@/features/employeuse/ui/slots/StructureAdministrativeCard.slot'
import VerifierInformationsPage from '@/features/inscription/abilities/verifier-informations/ui/pages/VerifierInformationsPage'
import { donneesDeVerifierInformations } from '@/features/inscription/abilities/verifier-informations/ui/presenters/verifier-informations.presenter'

export const dynamic = 'force-dynamic'
export const revalidate = 0

export const metadata = {
  title: metadataTitle('Vérifier vos informations'),
}

const VerifierInformationsPageRoute = async () => {
  const user = await authenticateUser()

  if (aTermineSonInscription(user)) {
    redirect('/coop')
  }

  const data = donneesDeVerifierInformations(user)

  return (
    <LierLaDeconnexion>
      <VerifierInformationsPage
        data={data}
        carteEmployeuse={
          data.structureEmployeuse && (
            <StructureAdministrativeCard structure={data.structureEmployeuse} />
          )
        }
        modificationEmployeuse={
          data.employeuseModifiable ? (
            <ModifierDansProConnect
              gestionDesOrganisations={gestionDesOrganisations(
                proConnectHostname,
              )}
            />
          ) : null
        }
      />
    </LierLaDeconnexion>
  )
}

export default VerifierInformationsPageRoute
