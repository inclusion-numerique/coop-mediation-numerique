'use client'

import { priseEnChargeSpecifiqueOptions } from '@/features/lieux-activite/ui/labels/options-du-lieu.labels'
import { withForm } from '@/libraries/formulaire/hooks'
import { creerLieuActiviteFormOptions } from '../creer-lieu-activite.form-options'

const proprietes: { isPending: boolean } = { isPending: false }

export const PriseEnChargeSpecifiqueField = withForm({
  ...creerLieuActiviteFormOptions,
  props: proprietes,
  render: ({ form, isPending }) => (
    <form.AppField name="priseEnChargeSpecifique">
      {(field) => (
        <field.Checkbox
          className="fr-mb-0 fr-mt-6v"
          classes={{ content: 'fr-checkboxes-compact' }}
          isPending={isPending}
          isTiled={false}
          legend="Prise en charge spécifique"
          hintText="Indiquez si le lieu est en mesure d’accompagner et soutenir des publics ayant des besoins particuliers."
          options={priseEnChargeSpecifiqueOptions}
        />
      )}
    </form.AppField>
  ),
})
