import type { ReactNode } from 'react'
import type { CraData } from '@/features/activites/ui/forms/cra.validation'
import type { DefaultValues } from '@/libraries/formulaire'
import { withFieldGroup } from '@/libraries/formulaire/hooks'

const valeursDuGroupe: Pick<DefaultValues<CraData>, 'notes'> = {}

export const NotesDeLActiviteField = withFieldGroup({
  defaultValues: valeursDuGroupe,
  props: {} as {
    isPending: boolean
    libelle: string
    aide: ReactNode
  },
  render: ({ group, isPending, libelle, aide }) => (
    <group.AppField name="notes">
      {(field) => (
        <field.RichTextarea
          label={libelle}
          hint={aide}
          isPending={isPending}
          className="fr-mt-12v"
        />
      )}
    </group.AppField>
  ),
})
