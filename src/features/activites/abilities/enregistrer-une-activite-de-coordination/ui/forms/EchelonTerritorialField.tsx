import { withFieldGroup } from '@/libraries/formulaire/hooks'
import type { SelectOption } from '@/libraries/ui'

const valeursDuGroupe: { echelonTerritorial?: string | null | undefined } = {}

export const EchelonTerritorialField = withFieldGroup({
  defaultValues: valeursDuGroupe,
  props: {} as {
    isPending: boolean
    libelle: string
    options: SelectOption[]
  },
  render: ({ group, isPending, libelle, options }) => (
    <group.AppField name="echelonTerritorial">
      {(field) => (
        <field.Select
          isPending={isPending}
          options={options}
          className="fr-py-4v"
          placeholder="Choisir un échelon"
          label={libelle}
        />
      )}
    </group.AppField>
  ),
})
