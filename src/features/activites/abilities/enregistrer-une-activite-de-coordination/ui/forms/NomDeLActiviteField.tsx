import { withFieldGroup } from '@/libraries/formulaire/hooks'

const valeursDuGroupe: { nom?: string | null | undefined } = {}

export const NomDeLActiviteField = withFieldGroup({
  defaultValues: valeursDuGroupe,
  props: {} as { isPending: boolean; libelle: string; placeholder: string },
  render: ({ group, isPending, libelle, placeholder }) => (
    <group.AppField name="nom">
      {(field) => (
        <field.Input
          label={libelle}
          className="fr-mb-8v"
          size="x-large"
          nativeInputProps={{ placeholder }}
          isPending={isPending}
        />
      )}
    </group.AppField>
  ),
})
