'use client'

import { useStore } from '@tanstack/react-form'
import { EditCardTanStack } from '@/libraries/formulaire/form-components'
import { useAppForm } from '@/libraries/formulaire/hooks'
import { telephoneDisplayString } from '@/libraries/telephone'
import {
  ModalitesAccesAuServiceFormValidation,
  ModalitesAccesAuServiceSaisie,
  type ValeursDeModalitesAccesAuService,
} from '../../../action/modifier-la-fiche-du-lieu.validation'
import { ModalitesAccesAuServiceEditionFields } from '../../forms/ModalitesAccesAuServiceEditionFields'
import type { EnregistrerUneSection } from '../../hooks/use-enregistrement-de-section'
import { useEnregistrementDeSection } from '../../hooks/use-enregistrement-de-section'
import type { ModalitesAccesAuServiceAffichees } from '../../presenters/modalites-acces-au-service.presenter'
import { EtatVide } from '../EtatVide'
import { VueModalitesAccesAuService } from '../vues/VueModalitesAccesAuService'

const valeursDeLaSection = (
  modalitesAccesAuService: ModalitesAccesAuServiceAffichees,
): ValeursDeModalitesAccesAuService => ({
  section: 'ModalitesAccesAuService',
  surPlace: modalitesAccesAuService.surPlace,
  parTelephone: modalitesAccesAuService.parTelephone,
  numeroTelephone:
    modalitesAccesAuService.numeroTelephone == null
      ? null
      : telephoneDisplayString(modalitesAccesAuService.numeroTelephone),
  parMail: modalitesAccesAuService.parMail,
  adresseMail: modalitesAccesAuService.adresseMail,
  fraisACharge: [...modalitesAccesAuService.fraisACharge],
})

export const SectionModalitesAccesAuService = ({
  id,
  modalitesAccesAuService,
  enregistrer,
}: {
  id: string
  modalitesAccesAuService: ModalitesAccesAuServiceAffichees
  enregistrer: EnregistrerUneSection
}) => {
  const { soumettre, estEnregistree } = useEnregistrementDeSection(
    id,
    enregistrer,
  )

  const defaultValues = valeursDeLaSection(modalitesAccesAuService)

  const form = useAppForm({
    validators: { onSubmit: ModalitesAccesAuServiceFormValidation },
    defaultValues,
    onSubmit: async ({ value }) =>
      soumettre(ModalitesAccesAuServiceSaisie.parse(value)),
  })

  const isPending = useStore(form.store, (etat) => etat.isSubmitting)

  return (
    <EditCardTanStack
      noBorder
      contentSeparator={false}
      id="modalites-d-acces-au-service"
      title="Modalités d’accès au service"
      form={form}
      isPending={isPending}
      estEnregistree={estEnregistree}
      isEmpty={modalitesAccesAuService.estVide}
      emptyState={
        <EtatVide titre="Indiquez comment les personnes peuvent accéder à ce lieu et à ses services." />
      }
      edition={
        <ModalitesAccesAuServiceEditionFields
          form={form}
          isPending={isPending}
        />
      }
      view={
        <VueModalitesAccesAuService
          fraisACharge={[...modalitesAccesAuService.fraisACharge]}
          modalitesAcces={{
            surPlace: modalitesAccesAuService.surPlace,
            parTelephone: modalitesAccesAuService.parTelephone,
            numeroTelephone: modalitesAccesAuService.numeroTelephone,
            parMail: modalitesAccesAuService.parMail,
            adresseMail: modalitesAccesAuService.adresseMail,
          }}
        />
      }
    />
  )
}
