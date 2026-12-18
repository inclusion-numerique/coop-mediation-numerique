'use client'

import { useSelector } from '@tanstack/react-form'
import { withForm } from '@/libraries/formulaire/hooks'
import { RedAsterisk } from '@/libraries/ui/form'
import { informationsGeneralesFormOptions } from './informations-generales.form-data'

const proprietes: { isPending: boolean; protectedFieldsDisabled: boolean } = {
  isPending: false,
  protectedFieldsDisabled: false,
}

export const NomDuLieuFields = withForm({
  ...informationsGeneralesFormOptions,
  props: proprietes,
  render: ({ form, isPending, protectedFieldsDisabled }) => {
    const noSiret = useSelector(
      form.store,
      (state) => state.values.noSiret === true,
    )
    const siretSearch = useSelector(
      form.store,
      (state) => state.values.siretSearch,
    )

    return (
      <>
        {noSiret ? (
          <form.AppField name="nom">
            {(field) => (
              <field.Input
                isPending={protectedFieldsDisabled}
                label={
                  <>
                    Nom du lieu d'activité <RedAsterisk />
                  </>
                }
              />
            )}
          </form.AppField>
        ) : (
          <form.AppField name="nomUsage">
            {(field) => (
              <field.Input
                isPending={isPending}
                label="Nom du lieu d'activité"
                hintText={
                  siretSearch
                    ? `${siretSearch.nom} (${siretSearch.siret})`
                    : undefined
                }
              />
            )}
          </form.AppField>
        )}
      </>
    )
  },
})
