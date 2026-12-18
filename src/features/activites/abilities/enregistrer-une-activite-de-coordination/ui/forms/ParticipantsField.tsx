import { withFieldGroup } from '@/libraries/formulaire/hooks'
import { RedAsterisk } from '@/libraries/ui/form'

const valeursDuGroupe: { participants?: number | null | undefined } = {}

export const ParticipantsField = withFieldGroup({
  defaultValues: valeursDuGroupe,
  props: {} as { isPending: boolean },
  render: ({ group, isPending }) => (
    <group.AppField name="participants">
      {(field) => (
        <field.Stepper
          className="fr-grid-row fr-flex-sm fr-align-items-center fr-border fr-p-6v fr-border-radius--4"
          classes={{
            label:
              'fr-col-12 fr-col-md-10 fr-col-sm-9 fr-mb-0 fr-text--medium fr-my-1v',
            wrap: 'fr-col-12 fr-col-md-2 fr-col-sm-3 fr-mt-0',
            nativeInputOrTextArea: 'fr-input--plus-minus',
          }}
          label={
            <>
              Nombre de participants à l’évènement <RedAsterisk />
            </>
          }
          addTitle="Ajouter un participant"
          removeTitle="Retirer un participant"
          size="small"
          isPending={isPending}
        />
      )}
    </group.AppField>
  ),
})
