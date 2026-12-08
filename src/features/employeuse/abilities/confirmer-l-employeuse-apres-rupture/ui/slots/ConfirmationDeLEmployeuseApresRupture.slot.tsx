'use client'

import ButtonsGroup from '@codegouvfr/react-dsfr/ButtonsGroup'
import { useRouter } from 'next/navigation'
import { useTransition } from 'react'
import { inject } from '@/libraries/nextjs/injection'
import { createToast } from '@/libraries/ui/toast'
import { SE_DECONNECTER_KEY } from '../../../../action/se-deconnecter.key'
import type { EmployeuseAConfirmer } from '../../../../domain/rupture/confirmation-attendue'
import { employeuseAffichage } from '../../../../ui/presenters/employeuse.presenter'
import { versLaGestionDesOrganisations } from '../../../../ui/presenters/vers-la-gestion-des-organisations.presenter'
import StructureAdministrativeCard from '../../../../ui/slots/StructureAdministrativeCard.slot'
import { StructureARenseignerDansProConnect } from '../../../../ui/slots/StructureARenseignerDansProConnect.slot'
import { CONFIRMER_L_EMPLOYEUSE_APRES_RUPTURE_ACTION_KEY } from '../../action/confirmer-l-employeuse-apres-rupture.key'
import { CONFIRMER_L_EMPLOYEUSE_APRES_RUPTURE_ECHECS } from '../labels/confirmer-l-employeuse-apres-rupture-echecs.labels'

export const ConfirmationDeLEmployeuseApresRupture = ({
  aConfirmer,
  gestionDesOrganisations,
}: {
  aConfirmer: EmployeuseAConfirmer
  gestionDesOrganisations: string
}) => {
  const router = useRouter()
  const [enCours, demarrer] = useTransition()

  const changerDansProConnect = () =>
    demarrer(async () => {
      await inject(SE_DECONNECTER_KEY)(
        versLaGestionDesOrganisations(gestionDesOrganisations),
      )
    })

  const confirmer = (employeuseId: number) =>
    demarrer(async () => {
      const resultat = await inject(
        CONFIRMER_L_EMPLOYEUSE_APRES_RUPTURE_ACTION_KEY,
      )({ employeuseId })

      if (!resultat.success) {
        createToast({
          priority: 'error',
          message:
            CONFIRMER_L_EMPLOYEUSE_APRES_RUPTURE_ECHECS[resultat.error.code],
        })
      }

      router.refresh()
    })

  return (
    <div className="fr-my-32v fr-p-12v fr-width-full fr-border-radius--8 fr-background-default--grey">
      <h1 className="fr-h3">Confirmez votre structure employeuse</h1>
      <p>
        Votre contrat de conseiller numérique a pris fin. Votre structure
        employeuse est désormais l’organisation de votre compte ProConnect.
      </p>
      {aConfirmer._tag === 'Rattachee' ? (
        <>
          <StructureAdministrativeCard
            className="fr-mb-6v"
            structure={employeuseAffichage(aConfirmer.employeuse)}
          />
          <p className="fr-text--xl fr-text--bold">
            Travaillez-vous pour cette structure&nbsp;?
          </p>
          <p className="fr-text--sm">
            Si oui, les activités que vous avez enregistrées depuis la fin de
            votre contrat lui seront rattachées. Sinon, vous serez déconnecté de
            la Coop et conduit vers ProConnect.
          </p>
          <ButtonsGroup
            inlineLayoutWhen="md and up"
            buttons={[
              {
                children: 'Oui',
                disabled: enCours,
                onClick: () => confirmer(aConfirmer.employeuse.id),
              },
              {
                children: 'Non, changer dans ProConnect',
                priority: 'secondary',
                disabled: enCours,
                onClick: changerDansProConnect,
              },
            ]}
          />
        </>
      ) : (
        <StructureARenseignerDansProConnect
          gestionDesOrganisations={gestionDesOrganisations}
        />
      )}
    </div>
  )
}
