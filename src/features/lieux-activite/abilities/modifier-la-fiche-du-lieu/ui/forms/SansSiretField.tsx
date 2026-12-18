'use client'

import { withForm } from '@/libraries/formulaire/hooks'
import { informationsGeneralesFormOptions } from './informations-generales.form-data'

const proprietes: { isPending: boolean } = { isPending: false }

export const SansSiretField = withForm({
  ...informationsGeneralesFormOptions,
  props: proprietes,
  render: ({ form, isPending }) => (
    <>
      <form.AppField
        name="noSiret"
        listeners={{
          onChange: () =>
            form.reset(form.state.values, { keepDefaultValues: true }),
        }}
      >
        {(field) => (
          <field.Checkbox
            className="fr-mt-8v fr-mb-6v"
            isPending={isPending}
            isTiled={false}
            options={[
              {
                label: 'Il n’y a pas de SIRET pour ce lieu',
                value: true,
              },
            ]}
          />
        )}
      </form.AppField>
      <hr />
    </>
  ),
})
