'use client'

import { useSelector } from '@tanstack/react-form'
import { fraisAChargeOptions } from '@/features/lieux-activite/ui/labels/options-du-lieu.labels'
import { withForm } from '@/libraries/formulaire/hooks'
import { RedAsterisk } from '@/libraries/ui/form'
import { creerLieuActiviteFormOptions } from '../creer-lieu-activite.form-options'

const proprietes: { isPending: boolean } = { isPending: false }

export const ModalitesAccesAuServiceFields = withForm({
  ...creerLieuActiviteFormOptions,
  props: proprietes,
  render: ({ form, isPending }) => {
    const parTelephone = useSelector(
      form.store,
      (state) => state.values.modalitesAcces.parTelephone === true,
    )
    const parMail = useSelector(
      form.store,
      (state) => state.values.modalitesAcces.parMail === true,
    )

    return (
      <>
        <p className="fr-mb-4w fr-text--sm fr-text-mention--grey">
          Ces champs sont optionnels
        </p>

        <div className="fr-flex fr-direction-column fr-flex-gap-6v">
          <fieldset className="fr-fieldset--neutre">
            <legend className="fr-mb-4v">
              Modalités d’accès
              <span className="fr-display-block fr-text-mention--grey fr-text--sm fr-mt-1v fr-mb-0">
                Indiquez comment bénéficier de ses services. Sélectionnez un ou
                plusieurs choix.
              </span>
            </legend>
            <div className="fr-flex fr-direction-column fr-flex-gap-3v">
              <form.AppField name="modalitesAcces.surPlace">
                {(field) => (
                  <field.Checkbox
                    className="fr-mb-0"
                    isPending={isPending}
                    isTiled={false}
                    options={[{ label: 'Se présenter sur place', value: true }]}
                  />
                )}
              </form.AppField>

              <form.AppField name="modalitesAcces.parTelephone">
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
                <form.AppField name="modalitesAcces.numeroTelephone">
                  {(field) => (
                    <field.Input
                      className="fr-mb-0"
                      isPending={isPending}
                      label={
                        <>
                          Précisez le téléphone de contact <RedAsterisk />
                        </>
                      }
                      hintText="Exemples : 06 00 00 00 00 ou 0600000000"
                    />
                  )}
                </form.AppField>
              )}

              <form.AppField name="modalitesAcces.parMail">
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
                <form.AppField name="modalitesAcces.adresseMail">
                  {(field) => (
                    <field.Input
                      className="fr-mb-0"
                      isPending={isPending}
                      label={
                        <>
                          Précisez l’adresse mail de contact <RedAsterisk />
                        </>
                      }
                      hintText="Format attendu : nom@domaine.fr"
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
                isPending={isPending}
                isTiled={false}
                legend="Frais à charge"
                hintText="Indiquez les conditions financières d’accès aux services."
                options={fraisAChargeOptions}
              />
            )}
          </form.AppField>
        </div>
      </>
    )
  },
})
