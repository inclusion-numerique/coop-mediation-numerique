'use client'

import { useRouter } from 'next/navigation'
import { CreerLieuActivitePageContent } from '@/features/lieux-activite/abilities/creer-lieu-activite/ui/components/CreerLieuActivitePageContent'
import {
  type CreerLieuActiviteFormData,
  donneesDeCreation,
} from '@/features/lieux-activite/ui/forms/creer-lieu-activite.form-data'
import {
  type MesureDesLieux,
  mesureDeLAjout,
} from '@/features/lieux-activite/ui/presenters/mesures-des-lieux.presenter'
import {
  ContenuPrincipal,
  SkipLinksPortal,
} from '@/libraries/liens-d-evitement/composants'
import { inject } from '@/libraries/nextjs/injection'
import { type Mesurer, mesurer } from '@/libraries/nextjs/mesure'
import { CoopBreadcrumbs } from '@/libraries/ui/components'
import { createToast } from '@/libraries/ui/toast'
import { hrefDuLieu } from '../../../../ui/presenters/href-du-lieu.presenter'
import { CREER_UN_LIEU_ACTIVITE_ACTION_KEY } from '../../action/creer-lieu-activite.key'
import { CREER_LIEU_ACTIVITE_ECHECS } from '../labels/creer-lieu-activite-echecs.labels'

const mesurerLesLieux: Mesurer<MesureDesLieux> = mesurer

const CreerLieuActivitePage = ({
  lienDePriseDeRendezVous,
}: {
  lienDePriseDeRendezVous: string
}) => {
  const router = useRouter()

  const onCreer = async (value: CreerLieuActiviteFormData) => {
    const { adresseBan, ...data } = donneesDeCreation(value)
    if (adresseBan == null) {
      return
    }

    const resultat = await inject(CREER_UN_LIEU_ACTIVITE_ACTION_KEY)({
      ...data,
      adresseBan,
    })

    if (!resultat.success) {
      createToast({
        priority: 'error',
        message: CREER_LIEU_ACTIVITE_ECHECS[resultat.error.code],
      })
      return
    }

    mesurerLesLieux(mesureDeLAjout({ provenance: 'new', nombre: 1 }))
    createToast({
      priority: 'success',
      message: 'Le lieu d’activité a bien été créé.',
    })

    router.push(
      hrefDuLieu({ id: resultat.data.id, codeInsee: adresseBan.codeInsee }),
    )
  }

  return (
    <>
      <SkipLinksPortal />
      <ContenuPrincipal>
        <CreerLieuActivitePageContent
          contentTop={
            <CoopBreadcrumbs
              parents={[
                {
                  label: `Mes lieux d'activités`,
                  linkProps: { href: '/coop/lieux-activite' },
                },
              ]}
              currentPage="Créer un lieu d'activité"
            />
          }
          retourHref="/coop/lieux-activite"
          onCreer={onCreer}
          lienDePriseDeRendezVous={lienDePriseDeRendezVous}
        />
      </ContenuPrincipal>
    </>
  )
}

export default CreerLieuActivitePage
