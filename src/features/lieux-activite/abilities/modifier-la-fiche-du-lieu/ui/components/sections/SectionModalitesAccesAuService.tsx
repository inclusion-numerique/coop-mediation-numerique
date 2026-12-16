'use client'

import { useStore } from '@tanstack/react-form'
import { fraisAChargeOptions } from '@/features/lieux-activite/ui/labels/options-du-lieu.labels'
import { EditCardTanStack } from '@/libraries/formulaire/form-components'
import { useAppForm } from '@/libraries/formulaire/hooks'
import { telephoneDisplayString } from '@/libraries/telephone'
import {
  ModalitesAccesAuServiceFormValidation,
  ModalitesAccesAuServiceSaisie,
  type ValeursDeModalitesAccesAuService,
} from '../../../action/modifier-la-fiche-du-lieu.validation'
import type { EnregistrerUneSection } from '../../hooks/use-enregistrement-de-section'
import { useEnregistrementDeSection } from '../../hooks/use-enregistrement-de-section'
import type { ModalitesAccesAuServiceAffichees } from '../../presenters/modalites-acces-au-service.presenter'
import { EtatVide } from '../EtatVide'
import { VueModalitesAccesAuService } from '../vues/VueModalitesAccesAuService'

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

  const defaultValues: ValeursDeModalitesAccesAuService = {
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
  }

  const form = useAppForm({
    validators: { onSubmit: ModalitesAccesAuServiceFormValidation },
    defaultValues,
    onSubmit: async ({ value }) =>
      soumettre(ModalitesAccesAuServiceSaisie.parse(value)),
  })

  const isPending = useStore(form.store, (etat) => etat.isSubmitting)
  const parTelephone = useStore(form.store, (etat) => etat.values.parTelephone)
  const parMail = useStore(form.store, (etat) => etat.values.parMail)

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
        <div className="fr-flex fr-direction-column fr-flex-gap-6v">
          <fieldset className="fr-fieldset--neutre">
            <legend className="fr-label fr-text--medium fr-mb-3v">
              Comment accéder au service ?
            </legend>
            <div className="fr-flex fr-direction-column fr-flex-gap-3v">
              <form.AppField name="surPlace">
                {(field) => (
                  <field.Checkbox
                    className="fr-mb-0"
                    isPending={isPending}
                    isTiled={false}
                    options={[{ label: 'Se présenter', value: true }]}
                  />
                )}
              </form.AppField>
              <form.AppField name="parTelephone">
                {(field) => (
                  <field.Checkbox
                    className="fr-mb-0"
                    isPending={isPending}
                    isTiled={false}
                    options={[{ label: 'Téléphoner', value: true }]}
                  />
                )}
              </form.AppField>
              {parTelephone && (
                <form.AppField name="numeroTelephone">
                  {(field) => (
                    <field.Input
                      className="fr-mb-0"
                      label="Numéro de téléphone"
                      isPending={isPending}
                    />
                  )}
                </form.AppField>
              )}
              <form.AppField name="parMail">
                {(field) => (
                  <field.Checkbox
                    className="fr-mb-0"
                    isPending={isPending}
                    isTiled={false}
                    options={[{ label: 'Contacter par mail', value: true }]}
                  />
                )}
              </form.AppField>
              {parMail && (
                <form.AppField name="adresseMail">
                  {(field) => (
                    <field.Input
                      className="fr-mb-0"
                      label="Adresse email"
                      isPending={isPending}
                    />
                  )}
                </form.AppField>
              )}
            </div>
          </fieldset>
          <form.AppField name="fraisACharge">
            {(field) => (
              <field.Checkbox
                className="fr-mb-0"
                classes={{ content: 'fr-checkboxes-compact' }}
                legend="Frais à charge"
                isPending={isPending}
                isTiled={false}
                options={fraisAChargeOptions}
              />
            )}
          </form.AppField>
        </div>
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
