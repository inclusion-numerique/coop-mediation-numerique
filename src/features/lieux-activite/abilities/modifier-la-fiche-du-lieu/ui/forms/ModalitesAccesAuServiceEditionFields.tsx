'use client'

import { fraisAChargeOptions } from '@/features/lieux-activite/ui/labels/options-du-lieu.labels'
import { withForm } from '@/libraries/formulaire/hooks'
import { ModesDAccesEditionFields } from './ModesDAccesEditionFields'
import { modalitesAccesAuServiceFormOptions } from './modalites-acces-au-service.form-data'

const proprietes: { isPending: boolean } = { isPending: false }

export const ModalitesAccesAuServiceEditionFields = withForm({
  ...modalitesAccesAuServiceFormOptions,
  props: proprietes,
  render: ({ form, isPending }) => {
    return (
      <div className="fr-flex fr-direction-column fr-flex-gap-6v">
        <ModesDAccesEditionFields form={form} isPending={isPending} />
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
    )
  },
})
