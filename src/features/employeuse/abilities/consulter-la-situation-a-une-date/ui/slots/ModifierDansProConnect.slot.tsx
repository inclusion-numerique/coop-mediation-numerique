'use client'

import Button from '@codegouvfr/react-dsfr/Button'
import { useTransition } from 'react'
import { inject } from '@/libraries/nextjs/injection'
import { SE_DECONNECTER_KEY } from '../../../../action/se-deconnecter.key'
import { versLaGestionDesOrganisations } from '../../../../ui/presenters/vers-la-gestion-des-organisations.presenter'

export const ModifierDansProConnect = ({
  gestionDesOrganisations,
}: {
  gestionDesOrganisations: string
}) => {
  const [enCours, demarrer] = useTransition()

  const modifierDansProConnect = () =>
    demarrer(async () => {
      await inject(SE_DECONNECTER_KEY)(
        versLaGestionDesOrganisations(gestionDesOrganisations),
      )
    })

  return (
    <div className="fr-mt-6v">
      <p className="fr-text--sm fr-text-mention--grey">
        Votre structure employeuse est l’organisation de votre compte
        ProConnect. Pour en changer, vous serez déconnecté de la Coop et conduit
        vers ProConnect.
      </p>
      <Button
        priority="secondary"
        disabled={enCours}
        onClick={modifierDansProConnect}
      >
        Modifier dans ProConnect
      </Button>
    </div>
  )
}
