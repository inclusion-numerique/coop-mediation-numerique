'use client'

import Notice from '@codegouvfr/react-dsfr/Notice'
import { typologieStructureOptions } from '@/features/lieux-activite/ui/labels/options-du-lieu.labels'
import { withForm } from '@/libraries/formulaire/hooks'
import { RedAsterisk } from '@/libraries/ui/form'
import { AdresseDuLieuFields } from './AdresseDuLieuFields'
import { informationsGeneralesFormOptions } from './informations-generales.form-data'
import { NomDuLieuFields } from './NomDuLieuFields'
import { RechercheDuSiretFields } from './RechercheDuSiretFields'

const proprietes: {
  isPending: boolean
  hasActiveEmployees?: boolean
} = { isPending: false }

export const InformationsGeneralesEditionFields = withForm({
  ...informationsGeneralesFormOptions,
  props: proprietes,
  render: ({ form, isPending, hasActiveEmployees }) => {
    const protectedFieldsDisabled = hasActiveEmployees || isPending

    return (
      <div className="fr-mb-4w">
        {hasActiveEmployees && (
          <Notice
            className="fr-notice--flex fr-align-items-center fr-mb-4v"
            title={
              <span className="fr-text--sm fr-text--regular fr-text-default--grey">
                Cette structure emploie des médiateurs. Le nom, l'adresse et le
                SIRET ne peuvent pas être modifiés.
              </span>
            }
          />
        )}

        <RechercheDuSiretFields
          form={form}
          isPending={isPending}
          hasActiveEmployees={hasActiveEmployees}
        />

        <p className="fr-text--sm fr-text-mention--grey">
          Les champs avec <RedAsterisk /> sont obligatoires.
        </p>

        <NomDuLieuFields
          form={form}
          isPending={isPending}
          protectedFieldsDisabled={protectedFieldsDisabled}
        />

        <AdresseDuLieuFields
          form={form}
          isPending={isPending}
          protectedFieldsDisabled={protectedFieldsDisabled}
        />

        <form.AppField name="complementAdresse">
          {(field) => (
            <field.Input isPending={isPending} label="Complément d’adresse" />
          )}
        </form.AppField>

        <form.AppField name="typologies">
          {(field) => (
            <>
              <field.MultiSelect
                isPending={isPending}
                label={
                  <>
                    Typologies de la structure <RedAsterisk />
                  </>
                }
                options={typologieStructureOptions}
                libelleDuBouton="Voir la liste des typologies"
              />
              <field.SelectedItems
                itemToString={(item: string) =>
                  typologieStructureOptions.find((o) => o.value === item)
                    ?.label ?? item
                }
                itemToKey={(item: string) => item}
              />
            </>
          )}
        </form.AppField>
      </div>
    )
  },
})
