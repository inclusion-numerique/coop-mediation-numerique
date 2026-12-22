import type { CraAnimationData } from '@/features/activites/abilities/enregistrer-une-activite-de-coordination/ui/forms/cra-animation.validation'
import { INITIATIVE_OPTIONS } from '@/features/activites/ui/labels/libelles/animation.labels'
import type { DefaultValues } from '@/libraries/formulaire'
import { withFieldGroup } from '@/libraries/formulaire/hooks'

const valeursDuGroupe: Pick<DefaultValues<CraAnimationData>, 'initiative'> = {}

export const InitiativeField = withFieldGroup({
  defaultValues: valeursDuGroupe,
  props: {} as { isPending: boolean },
  render: ({ group, isPending }) => (
    <group.AppField name="initiative">
      {(field) => (
        <field.RadioButtons
          className="fr-flex-basis-0 fr-flex-grow-1 fr-mt-8v"
          classes={{
            content: 'fr-display-grid fr-grid--2x1 fr-grid-gap-2v',
          }}
          isPending={isPending}
          options={INITIATIVE_OPTIONS}
          orientation="horizontal"
          legend="Qui est à l’initiative de cette intervention ?"
          hintText="Est-ce que vous répondez à une demande (problématique/besoin) ou cette intervention est à votre initiative ?"
        />
      )}
    </group.AppField>
  ),
})
