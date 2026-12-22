'use client'

import { withForm } from '@/libraries/formulaire/hooks'
import { creerLieuActiviteFormOptions } from '../creer-lieu-activite.form-options'

const proprietes: {
  isPending: boolean
  champ: 'surPlace' | 'parTelephone' | 'parMail'
  libelle: string
} = { isPending: false, champ: 'surPlace', libelle: '' }

export const ModeDAccesField = withForm({
  ...creerLieuActiviteFormOptions,
  props: proprietes,
  render: ({ form, isPending, champ, libelle }) => (
    <form.AppField name={`modalitesAcces.${champ}`}>
      {(field) => (
        <field.Checkbox
          className="fr-mb-0"
          isPending={isPending}
          isTiled={false}
          options={[{ label: libelle, value: true }]}
        />
      )}
    </form.AppField>
  ),
})
