import { notFound, redirect } from 'next/navigation'
import { cheminDeDuplicationIndividuelle } from '@/features/activites/abilities/enregistrer-un-accompagnement-individuel/ui/presenters/page-de-saisie.presenter'
import { activiteDeMediationLue } from '@/features/activites/implementations/prisma/activite-de-mediation-lue.query'
import { gestionDesOrganisations } from '@/features/authentification/implementations/proconnect/gestion-des-organisations.transfer'
import { proConnectHostname } from '@/features/authentification/implementations/proconnect/proconnect.client'
import { authenticateMediateur } from '@/features/authentification/middlewares/with-utilisateur-authentifie'
import { consulterLaSituationAUneDate } from '@/features/employeuse/abilities/consulter-la-situation-a-une-date/domain/consulter-la-situation-a-une-date'
import { UtilisateurId as UtilisateurIdDeLEmployeuse } from '@/features/employeuse/domain'
import { lireLEmploiActuel } from '@/features/employeuse/implementations/prisma/emploi-actuel.query'
import StructureEmployeuseARenseignerPage from '@/features/employeuse/ui/pages/StructureEmployeuseARenseignerPage'
import { StructureARenseignerDansProConnect } from '@/features/employeuse/ui/slots/StructureARenseignerDansProConnect.slot'
import { rendezVousLies } from '@/features/rdvsp/abilities/lister-les-rdvs-des-activites/implementations/prisma/rdvs-des-activites.query'

const DupliquerPage = async ({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>
  searchParams: Promise<{ retour?: string }>
}) => {
  const { id } = await params
  const { retour } = await searchParams
  const user = await authenticateMediateur()

  const maintenant = new Date()
  const {
    data: { employeuse },
  } = await consulterLaSituationAUneDate({
    lireLEmploiActuel,
  })({
    utilisateurId: UtilisateurIdDeLEmployeuse(user.id),
    date: maintenant,
  })

  if (!employeuse) {
    return (
      <StructureEmployeuseARenseignerPage
        motif="Enregistrer une activité"
        renseignement={
          <StructureARenseignerDansProConnect
            gestionDesOrganisations={gestionDesOrganisations(
              proConnectHostname,
            )}
          />
        }
      />
    )
  }

  const chemin = await cheminDeDuplicationIndividuelle({
    id,
    mediateurId: user.mediateur.id,
    activiteLue: activiteDeMediationLue(rendezVousLies),
    retour,
  })

  return chemin === null ? notFound() : redirect(chemin)
}

export default DupliquerPage
