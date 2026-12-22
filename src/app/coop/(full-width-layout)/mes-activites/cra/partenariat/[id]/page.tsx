import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { enregistrerUneActiviteDeCoordinationAction } from '@/app/_actions/activites/enregistrer-une-activite-de-coordination.action'
import { creerUnTagAction } from '@/app/_actions/tags/creer-un-tag.action'
import { rechercherDesTagsDuCraAction } from '@/app/_actions/tags/rechercher-des-tags.action'
import { authenticateCoordinateur } from '@/configuration/authentification/serveur'
import { metadataTitle } from '@/configuration/projet'
import { ENREGISTRER_UNE_ACTIVITE_DE_COORDINATION_ACTION_KEY } from '@/features/activites/abilities/enregistrer-une-activite-de-coordination/action/enregistrer-une-activite-de-coordination.key'
import { lireUneActiviteDeCoordination } from '@/features/activites/abilities/enregistrer-une-activite-de-coordination/implementations/prisma/lire-une-activite-de-coordination.query'
import CraPartenariatPage from '@/features/activites/abilities/enregistrer-une-activite-de-coordination/ui/pages/CraPartenariatPage'
import {
  saisieDeCoordinationAModifier,
  saisieDePartenariat,
} from '@/features/activites/abilities/enregistrer-une-activite-de-coordination/ui/presenters/page-de-saisie.presenter'
import { CREER_UN_TAG_DU_CRA_KEY } from '@/features/activites/action/creer-un-tag.key'
import { RECHERCHER_DES_TAGS_DU_CRA_KEY } from '@/features/activites/action/rechercher-des-tags.key'
import { TAGS_PROPOSES_PAR_LE_CRA } from '@/features/activites/domain'
import { profilDeLaSession } from '@/features/authentification/domain/profil-de-la-session'
import { visibilitesProposees } from '@/features/tags/abilities/creer-un-tag/ui/presenters/visibilites.presenter'
import { tagsInitiauxAvec } from '@/features/tags/abilities/rechercher-des-tags/implementations/prisma/tags-initiaux-par.query'
import { acteurDe } from '@/features/tags/implementations/session/acteur.transfer'
import { tagAffiche } from '@/features/tags/ui/presenters/tag-affiche.presenter'
import { ActionBinder } from '@/libraries/nextjs/injection'

export const metadata: Metadata = {
  title: metadataTitle('Modifier un partenariat'),
}

const UpdateCraPartenariatPage = async ({
  searchParams,
  params,
}: {
  params: Promise<{ id: string }>
  searchParams: Promise<{ retour?: string }>
}) => {
  const { id } = await params
  const { retour } = await searchParams

  const user = await authenticateCoordinateur()

  const acteur = acteurDe(profilDeLaSession(user))

  const saisie = await saisieDeCoordinationAModifier(saisieDePartenariat)({
    id,
    coordinateurId: user.coordinateur.id,
    activiteLue: lireUneActiviteDeCoordination,
    fournisseurs: {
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

  return (
    <ActionBinder
      bind={ENREGISTRER_UNE_ACTIVITE_DE_COORDINATION_ACTION_KEY}
      to={enregistrerUneActiviteDeCoordinationAction}
    >
      <ActionBinder
        bind={RECHERCHER_DES_TAGS_DU_CRA_KEY}
        to={rechercherDesTagsDuCraAction}
      >
        <ActionBinder bind={CREER_UN_TAG_DU_CRA_KEY} to={creerUnTagAction}>
          <CraPartenariatPage {...saisie} retour={retour} />
        </ActionBinder>
      </ActionBinder>
    </ActionBinder>
  )
}

export default UpdateCraPartenariatPage
