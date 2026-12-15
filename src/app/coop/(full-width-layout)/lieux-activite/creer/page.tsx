import type { Metadata } from 'next'
import { creerUnLieuActiviteAction } from '@/app/_actions/lieux-activite/creer-lieu-activite.action'
import { authenticateMediateur } from '@/configuration/authentification/serveur'
import { estMain, metadataTitle } from '@/configuration/projet'
import { CREER_UN_LIEU_ACTIVITE_ACTION_KEY } from '@/features/lieux-activite/abilities/creer-lieu-activite/action/creer-lieu-activite.key'
import CreerLieuActivitePage from '@/features/lieux-activite/abilities/creer-lieu-activite/ui/pages/CreerLieuActivitePage'
import { lienDuSiteRdv } from '@/features/rdvsp/ui/presenters/liens.presenter'
import { ActionBinder } from '@/libraries/nextjs/injection'

export const metadata: Metadata = {
  title: metadataTitle('Créer un lieu d’activité'),
}

const LieuActiviteCreerPage = async () => {
  await authenticateMediateur(`/connexion?suivant=/lieux-activite/`)

  return (
    <ActionBinder
      bind={CREER_UN_LIEU_ACTIVITE_ACTION_KEY}
      to={creerUnLieuActiviteAction}
    >
      <CreerLieuActivitePage
        lienDePriseDeRendezVous={lienDuSiteRdv(estMain())}
      />
    </ActionBinder>
  )
}

export default LieuActiviteCreerPage
