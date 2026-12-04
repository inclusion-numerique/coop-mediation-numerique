'use client'

import Button from '@codegouvfr/react-dsfr/Button'
import ButtonsGroup from '@codegouvfr/react-dsfr/ButtonsGroup'
import { useRouter } from 'next/navigation'
import { useTransition } from 'react'
import { inject } from '@/libraries/nextjs/injection'
import { createToast } from '@/libraries/ui/toast'
import type { EmployeuseAConfirmer } from '../../../../domain/rupture/confirmation-attendue'
import { employeuseAffichage } from '../../../../ui/presenters/employeuse.presenter'
import StructureAdministrativeCard from '../../../../ui/slots/StructureAdministrativeCard.slot'
import { CONFIRMER_L_EMPLOYEUSE_APRES_RUPTURE_ACTION_KEY } from '../../action/confirmer-l-employeuse-apres-rupture.key'
import { SE_DECONNECTER_KEY } from '../../action/se-deconnecter.key'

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
        `/redirection?url=${gestionDesOrganisations}`,
      )
    })

  const confirmer = (employeuseId: number) =>
    demarrer(async () => {
      const resultat = await inject(
        CONFIRMER_L_EMPLOYEUSE_APRES_RUPTURE_ACTION_KEY,
      )({ employeuseId })

      if (!resultat.success) {
        createToast({ priority: 'error', message: resultat.error })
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
            la Coop et conduit vers ProConnect, qui pourra vous demander de vous
            reconnecter avant de choisir votre organisation.
          </p>
          <p className="fr-text--sm">
            Si vous vous connectez avec le compte de votre administration, c’est
            auprès d’elle qu’il faut faire modifier votre organisation.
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
        <>
          <p>
            Aucune structure n’est rattachée à votre compte ProConnect.
            Renseignez votre organisation dans ProConnect, qui pourra vous
            demander de vous reconnecter, puis reconnectez-vous à la Coop.
          </p>
          <p className="fr-text--sm">
            Si vous vous connectez avec le compte de votre administration, c’est
            auprès d’elle qu’il faut faire renseigner votre organisation.
          </p>
          <Button disabled={enCours} onClick={changerDansProConnect}>
            Renseigner ma structure dans ProConnect
          </Button>
        </>
      )}
    </div>
  )
}
