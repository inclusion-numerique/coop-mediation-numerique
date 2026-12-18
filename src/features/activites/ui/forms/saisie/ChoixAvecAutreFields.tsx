import { withFieldGroup } from '@/libraries/formulaire/hooks'
import type { SelectOption } from '@/libraries/ui'
import { RedAsterisk } from '@/libraries/ui/form'
import { PrecisionDuChoixAutreField } from './PrecisionDuChoixAutreField'

const valeursDuGroupe: {
  choix?: string | null | undefined
  autre?: string | null | undefined
} = {}

export const ChoixAvecAutreFields = withFieldGroup({
  defaultValues: valeursDuGroupe,
  props: {} as {
    isPending: boolean
    options: SelectOption[]
    libelle: string
    placeholder: string
  },
  render: ({ group, isPending, options, libelle, placeholder }) => (
    <group.AppField name="choix">
      {(field) => (
        <>
          <field.Select
            isPending={isPending}
            options={options}
            className="fr-py-4v"
            placeholder={placeholder}
            label={
              <>
                {libelle} <RedAsterisk />
              </>
            }
          />
          {field.state.value === 'Autre' && (
            <PrecisionDuChoixAutreField
              form={group}
              fields={{ autre: 'autre' }}
              isPending={isPending}
            />
          )}
        </>
      )}
    </group.AppField>
  ),
})
