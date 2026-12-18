import type { CraData } from '@/features/activites/ui/forms/cra.validation'
import {
  debutDispositifConum,
  derniereDateDuFormulaire,
} from '@/features/activites/ui/forms/date-du-cra.validation'
import type { DefaultValues } from '@/libraries/formulaire'
import { withFieldGroup } from '@/libraries/formulaire/hooks'
import { RedAsterisk } from '@/libraries/ui/form'

const valeursDuGroupe: Pick<DefaultValues<CraData>, 'date'> = {}

export const DateDeLActiviteField = withFieldGroup({
  defaultValues: valeursDuGroupe,
  props: {} as {
    isPending: boolean
    libelle: string
    aide?: string
  },
  render: ({ group, isPending, libelle, aide }) => (
    <group.AppField name="date">
      {(field) => (
        <field.Input
          className="fr-flex-basis-0 fr-flex-grow-1 fr-mb-8v"
          isPending={isPending}
          nativeInputProps={{
            type: 'date',
            min: debutDispositifConum,
            max: derniereDateDuFormulaire(),
          }}
          classes={{ nativeInputOrTextArea: 'fr-input--tall' }}
          label={
            <>
              {libelle} <RedAsterisk />
            </>
          }
          {...(aide === undefined ? {} : { hintText: aide })}
        />
      )}
    </group.AppField>
  ),
})
