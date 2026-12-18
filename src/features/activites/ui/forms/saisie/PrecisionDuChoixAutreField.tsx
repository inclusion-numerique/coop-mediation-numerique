import { withFieldGroup } from '@/libraries/formulaire/hooks'

const valeursDuGroupe: { autre?: string | null | undefined } = {}

export const PrecisionDuChoixAutreField = withFieldGroup({
  defaultValues: valeursDuGroupe,
  props: {} as { isPending: boolean },
  render: ({ group, isPending }) => (
    <group.AppField name="autre">
      {(field) => (
        <field.Input
          label="Veuillez préciser le choix “Autre” :"
          className="fr-mb-8v"
          size="x-large"
          nativeInputProps={{ placeholder: 'À compléter' }}
          isPending={isPending}
        />
      )}
    </group.AppField>
  ),
})
