import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { metadataTitle } from '@/configuration/projet'
import { LierLaDeconnexion } from '@/features/authentification/abilities/se-deconnecter/ui/slots/LierLaDeconnexion.slot'
import { gestionDesOrganisations } from '@/features/authentification/implementations/proconnect/gestion-des-organisations.transfer'
import { proConnectHostname } from '@/features/authentification/implementations/proconnect/proconnect.client'
import { authenticateUser } from '@/features/authentification/middlewares/with-utilisateur-authentifie'
import { consulterLaSituationAUneDate } from '@/features/employeuse/abilities/consulter-la-situation-a-une-date/domain/consulter-la-situation-a-une-date'
import { MaStructureEmployeusePage } from '@/features/employeuse/abilities/consulter-la-situation-a-une-date/ui/pages/MaStructureEmployeusePage'
import { modificationDansProConnectProposee } from '@/features/employeuse/abilities/consulter-la-situation-a-une-date/ui/presenters/modification-dans-proconnect.presenter'
import { ModifierDansProConnect } from '@/features/employeuse/abilities/consulter-la-situation-a-une-date/ui/slots/ModifierDansProConnect.slot'
import { UtilisateurId as UtilisateurIdDeLEmployeuse } from '@/features/employeuse/domain'
import { lireLEmploiActuel } from '@/features/employeuse/implementations/prisma/emploi-actuel.query'
import { emploiEmployeuseAffichage } from '@/features/employeuse/ui/presenters/employeuse-emploi.presenter'
import ActeurStructureEmployeuse from '@/features/employeuse/ui/slots/ActeurStructureEmployeuse.slot'
import { StructureARenseignerDansProConnect } from '@/features/employeuse/ui/slots/StructureARenseignerDansProConnect.slot'

export const metadata: Metadata = {
  title: metadataTitle('Ma structure employeuse'),
}

const Page = async () => {
  const user = await authenticateUser()

  if (!user.mediateur && !user.coordinateur) {
    return redirect('/')
  }

  const {
    data: { employeuse, conseillerNumerique },
  } = await consulterLaSituationAUneDate({
    lireLEmploiActuel,
  })({
    utilisateurId: UtilisateurIdDeLEmployeuse(user.id),
    date: new Date(),
  })

  const organisations = gestionDesOrganisations(proConnectHostname)

  return (
    <LierLaDeconnexion>
      <MaStructureEmployeusePage
        structure={
          employeuse ? (
            <ActeurStructureEmployeuse
              emploi={{ structure: emploiEmployeuseAffichage(employeuse) }}
              showIsLieuActiviteNotice={false}
              showReferentStructure={true}
              showReferentStructureConseillerNumeriqueSupportNotice={false}
            />
          ) : null
        }
        modification={
          modificationDansProConnectProposee({ conseillerNumerique }) ? (
            <ModifierDansProConnect gestionDesOrganisations={organisations} />
          ) : null
        }
        renseignement={
          <StructureARenseignerDansProConnect
            gestionDesOrganisations={organisations}
          />
        }
      />
    </LierLaDeconnexion>
  )
}

export default Page
