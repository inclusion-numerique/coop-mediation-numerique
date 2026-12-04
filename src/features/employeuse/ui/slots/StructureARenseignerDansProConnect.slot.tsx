'use client'

import Button from '@codegouvfr/react-dsfr/Button'
import { useTransition } from 'react'
import { inject } from '@/libraries/nextjs/injection'
import { SE_DECONNECTER_KEY } from '../../action/se-deconnecter.key'
import { versLaGestionDesOrganisations } from '../presenters/vers-la-gestion-des-organisations.presenter'

export const StructureARenseignerDansProConnect = ({
  gestionDesOrganisations,
}: {
  gestionDesOrganisations: string
}) => {
  const [enCours, demarrer] = useTransition()

  const renseignerDansProConnect = () =>
    demarrer(async () => {
      await inject(SE_DECONNECTER_KEY)(
        versLaGestionDesOrganisations(gestionDesOrganisations),
      )
    })

  return (
    <>
      <p>
        Aucune structure n’est rattachée à votre compte ProConnect. Renseignez
        votre organisation dans ProConnect, puis reconnectez-vous à la Coop.
      </p>
      <p className="fr-text--sm">
        Si vous êtes conseiller numérique en poste, contactez le support pour
        faire corriger votre structure employeuse.
      </p>
      <Button disabled={enCours} onClick={renseignerDansProConnect}>
        Renseigner ma structure dans ProConnect
      </Button>
    </>
  )
}
