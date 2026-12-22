'use client'

import {
  modaliteAccompagnementOptions,
  serviceOptions,
} from '@/features/lieux-activite/ui/labels/options-du-lieu.labels'
import { withForm } from '@/libraries/formulaire/hooks'
import { servicesEtAccompagnementFormOptions } from './services-et-accompagnement.form-data'

const proprietes: { isPending: boolean } = { isPending: false }

export const ServicesEtAccompagnementEditionFields = withForm({
  ...servicesEtAccompagnementFormOptions,
  props: proprietes,
  render: ({ form, isPending }) => {
    return (
      <div className="fr-flex fr-direction-column fr-flex-gap-6v">
        <form.AppField name="services">
          {(field) => (
            <field.Checkbox
              className="fr-mb-0"
              classes={{ content: 'fr-checkboxes-compact' }}
              legend="Services proposés"
              isPending={isPending}
              isTiled={false}
              options={serviceOptions}
            />
          )}
        </form.AppField>
        <form.AppField name="modalitesAccompagnement">
          {(field) => (
            <field.Checkbox
              className="fr-mb-0"
              classes={{ content: 'fr-checkboxes-compact' }}
              legend="Modalités d’accompagnement"
              isPending={isPending}
              isTiled={false}
              options={modaliteAccompagnementOptions}
            />
          )}
        </form.AppField>
      </div>
    )
  },
})
