'use client'

import { fraisAChargeOptions } from '@/features/lieux-activite/ui/labels/options-du-lieu.labels'
import { withForm } from '@/libraries/formulaire/hooks'
import { creerLieuActiviteFormOptions } from '../creer-lieu-activite.form-options'
import { ModesDAccesFields } from './ModesDAccesFields'

const proprietes: { isPending: boolean } = { isPending: false }

export const ModalitesAccesAuServiceFields = withForm({
  ...creerLieuActiviteFormOptions,
  props: proprietes,
  render: ({ form, isPending }) => {
    return (
      <>
        <p className="fr-mb-4w fr-text--sm fr-text-mention--grey">
          Ces champs sont optionnels
        </p>

        <div className="fr-flex fr-direction-column fr-flex-gap-6v">
          <ModesDAccesFields form={form} isPending={isPending} />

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
