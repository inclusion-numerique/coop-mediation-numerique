import { withFieldGroup } from '@/libraries/formulaire/hooks'
import type { SelectOption } from '@/libraries/ui'
import { RedAsterisk } from '@/libraries/ui/form'
import { PrecisionDuChoixAutreField } from './PrecisionDuChoixAutreField'

const valeursDuGroupe: {
  choix?: (string | undefined)[] | undefined
  autre?: string | null | undefined
} = {}

const libelleDeLOption =
  (options: readonly SelectOption[]) =>
  (item: string): string =>
    options.find(({ value }) => value === item)?.label ?? ''

export const ChoixMultiplesAvecAutreFields = withFieldGroup({
  defaultValues: valeursDuGroupe,
  props: {} as {
    isPending: boolean
    options: SelectOption[]
    libelle: string
    placeholder: string
    libelleDuBouton: string
  },
  render: ({
    group,
    isPending,
    options,
    libelle,
    placeholder,
    libelleDuBouton,
  }) => (
    <group.AppField name="choix">
      {(field) => (
        <div className="fr-py-4v">
          <field.MultiSelect
            isPending={isPending}
            options={options}
            placeholder={placeholder}
            hint="Vous pouvez sélectionner un ou plusieurs choix."
            grand
            libelleDuBouton={libelleDuBouton}
            label={
              <>
                {libelle} <RedAsterisk />
              </>
            }
          />
          {(field.state.value?.length ?? 0) > 0 && (
            <field.SelectedItems
              itemToString={libelleDeLOption(options)}
              itemToKey={(item: string) => item}
            />
          )}
          {field.state.value?.includes('Autre') && (
            <PrecisionDuChoixAutreField
              form={group}
              fields={{ autre: 'autre' }}
              isPending={isPending}
            />
          )}
        </div>
      )}
    </group.AppField>
  ),
})
