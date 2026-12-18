import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import type { ReactNode } from 'react'
import { enregistrerUnAccompagnementIndividuelAction } from '@/app/_actions/activites/enregistrer-un-accompagnement-individuel.action'
import { rechercherBeneficiairesAction } from '@/app/_actions/beneficiaire/rechercher-beneficiaires.action'
import { rechercherUnLieuActiviteAction } from '@/app/_actions/lieux-activite/rechercher-un-lieu-activite.action'
import { creerUnTagAction } from '@/app/_actions/tags/creer-un-tag.action'
import { rechercherDesTagsDuCraAction } from '@/app/_actions/tags/rechercher-des-tags.action'
import { authenticateMediateur } from '@/configuration/authentification/serveur'
import { metadataTitle } from '@/configuration/projet'
import { ENREGISTRER_UN_ACCOMPAGNEMENT_INDIVIDUEL_ACTION_KEY } from '@/features/activites/abilities/enregistrer-un-accompagnement-individuel/action/enregistrer-un-accompagnement-individuel.key'
import CraIndividuelPage from '@/features/activites/abilities/enregistrer-un-accompagnement-individuel/ui/pages/CraIndividuelPage'
import { saisieIndividuelleAModifier } from '@/features/activites/abilities/enregistrer-un-accompagnement-individuel/ui/presenters/page-de-saisie.presenter'
import { CREER_UN_TAG_DU_CRA_KEY } from '@/features/activites/action/creer-un-tag.key'
import { RECHERCHER_DES_BENEFICIAIRES_DU_CRA_KEY } from '@/features/activites/action/rechercher-des-beneficiaires.key'
import { RECHERCHER_DES_LIEUX_DU_CRA_KEY } from '@/features/activites/action/rechercher-des-lieux.key'
import { RECHERCHER_DES_TAGS_DU_CRA_KEY } from '@/features/activites/action/rechercher-des-tags.key'
import { TAGS_PROPOSES_PAR_LE_CRA } from '@/features/activites/domain'
import { activiteDeMediationLue } from '@/features/activites/implementations/prisma/activite-de-mediation-lue.query'
import { dureesFrequentesDuMediateur } from '@/features/activites/implementations/prisma/durees-frequentes.query'
import { profilDeLaSession } from '@/features/authentification/domain/profil-de-la-session'
import { gestionDesOrganisations } from '@/features/authentification/implementations/proconnect/gestion-des-organisations.transfer'
import { proConnectHostname } from '@/features/authentification/implementations/proconnect/proconnect.client'
import { beneficiairesLesPlusSuivis } from '@/features/beneficiaire/abilities/rechercher-beneficiaires/implementations/prisma/beneficiaires-les-plus-suivis.query'
import { consulterLaSituationAUneDate } from '@/features/employeuse/abilities/consulter-la-situation-a-une-date/domain/consulter-la-situation-a-une-date'
import { UtilisateurId as UtilisateurIdDeLEmployeuse } from '@/features/employeuse/domain'
import { lireLEmploiActuel } from '@/features/employeuse/implementations/prisma/emploi-actuel.query'
import StructureEmployeuseARenseignerPage from '@/features/employeuse/ui/pages/StructureEmployeuseARenseignerPage'
import { StructureARenseignerDansProConnect } from '@/features/employeuse/ui/slots/StructureARenseignerDansProConnect.slot'
import { lieuxDuMediateur } from '@/features/lieux-activite/abilities/lister-les-options-de-lieux/implementations/prisma/options-de-lieux-du-mediateur.query'
import { rendezVousLies } from '@/features/rdvsp/abilities/lister-les-rdvs-des-activites/implementations/prisma/rdvs-des-activites.query'
import { visibilitesProposees } from '@/features/tags/abilities/creer-un-tag/ui/presenters/visibilites.presenter'
import { tagsInitiauxAvec } from '@/features/tags/abilities/rechercher-des-tags/implementations/prisma/tags-initiaux-par.query'
import { acteurDe } from '@/features/tags/implementations/session/acteur.transfer'
import { tagAffiche } from '@/features/tags/ui/presenters/tag-affiche.presenter'
import { ActionBinder } from '@/libraries/nextjs/injection'

export const metadata: Metadata = {
  title: metadataTitle('Modifier un accompagnement individuel'),
}

const avecLesActionsDuCra = (contenu: ReactNode) => (
  <ActionBinder
    bind={ENREGISTRER_UN_ACCOMPAGNEMENT_INDIVIDUEL_ACTION_KEY}
    to={enregistrerUnAccompagnementIndividuelAction}
  >
    <ActionBinder
      bind={RECHERCHER_DES_TAGS_DU_CRA_KEY}
      to={rechercherDesTagsDuCraAction}
    >
      <ActionBinder bind={CREER_UN_TAG_DU_CRA_KEY} to={creerUnTagAction}>
        <ActionBinder
          bind={RECHERCHER_DES_LIEUX_DU_CRA_KEY}
          to={rechercherUnLieuActiviteAction}
        >
          <ActionBinder
            bind={RECHERCHER_DES_BENEFICIAIRES_DU_CRA_KEY}
            to={rechercherBeneficiairesAction}
          >
            {contenu}
          </ActionBinder>
        </ActionBinder>
      </ActionBinder>
    </ActionBinder>
  </ActionBinder>
)

const UpdateCraIndividuelPage = async ({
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

  const acteur = acteurDe(profilDeLaSession(user))

  const saisie = await saisieIndividuelleAModifier({
    id,
    mediateurId: user.mediateur.id,
    activiteLue: activiteDeMediationLue(rendezVousLies),
    fournisseurs: {
      lieuxDuMediateur,
      beneficiairesLesPlusSuivis,
      dureesFrequentes: dureesFrequentesDuMediateur,
      tagsInitiaux: tagsInitiauxAvec(
        tagAffiche,
        TAGS_PROPOSES_PAR_LE_CRA,
      )(acteur),
      visibilitesProposees: visibilitesProposees(acteur),
    },
  })

  if (saisie === null) {
    return notFound()
  }

  return avecLesActionsDuCra(<CraIndividuelPage {...saisie} retour={retour} />)
}

export default UpdateCraIndividuelPage
