'use client'

import { useSelector } from '@tanstack/react-form'
import { withForm } from '@/libraries/formulaire/hooks'
import { modalitesAccesAuServiceFormOptions } from './modalites-acces-au-service.form-data'

const proprietes: { isPending: boolean } = { isPending: false }

export const ModesDAccesEditionFields = withForm({
  ...modalitesAccesAuServiceFormOptions,
  props: proprietes,
  render: ({ form, isPending }) => {
    const parTelephone = useSelector(
      form.store,
      (etat) => etat.values.parTelephone,
    )
    const parMail = useSelector(form.store, (etat) => etat.values.parMail)

    return (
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
    )
  },
})
