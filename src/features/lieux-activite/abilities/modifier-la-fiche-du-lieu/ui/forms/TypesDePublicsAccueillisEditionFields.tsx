'use client'

import { useSelector } from '@tanstack/react-form'
import {
  priseEnChargeSpecifiqueOptions,
  publicSpecifiquementAdresseOptions,
} from '@/features/lieux-activite/ui/labels/options-du-lieu.labels'
import { withForm } from '@/libraries/formulaire/hooks'
import { typesDePublicsAccueillisFormOptions } from './types-de-publics-accueillis.form-data'

const proprietes: { isPending: boolean } = { isPending: false }

export const TypesDePublicsAccueillisEditionFields = withForm({
  ...typesDePublicsAccueillisFormOptions,
  props: proprietes,
  render: ({ form, isPending }) => {
    const toutPublic = useSelector(form.store, (etat) => etat.values.toutPublic)

    return (
      <div className="fr-flex fr-direction-column fr-flex-gap-6v">
        <form.AppField name="toutPublic">
          {(field) => (
            <field.Checkbox
              className="fr-mb-0"
              legend="Publics accueillis"
              isPending={isPending}
              isTiled={false}
              options={[
                { label: 'Ce lieu accueille tout public', value: true },
              ]}
            />
          )}
        </form.AppField>
        {!toutPublic && (
          <form.AppField name="publicsSpecifiquementAdresses">
            {(field) => (
              <field.Checkbox
                className="fr-mb-0"
                classes={{ content: 'fr-checkboxes-compact' }}
                legend="Publics spécifiquement adressés"
                isPending={isPending}
                isTiled={false}
                options={publicSpecifiquementAdresseOptions}
              />
            )}
          </form.AppField>
        )}
        <form.AppField name="priseEnChargeSpecifique">
          {(field) => (
            <field.Checkbox
              className="fr-mb-0"
              classes={{ content: 'fr-checkboxes-compact' }}
              legend="Prise en charge spécifique"
              isPending={isPending}
              isTiled={false}
              options={priseEnChargeSpecifiqueOptions}
            />
          )}
        </form.AppField>
      </div>
    )
  },
})
