import type { CraAnimationData } from '@/features/activites/abilities/enregistrer-une-activite-de-coordination/ui/forms/cra-animation.validation'
import { THEMATIQUE_ANIMATION_OPTIONS } from '@/features/activites/ui/labels/libelles/animation.labels'
import type { DefaultValues } from '@/libraries/formulaire'
import { withFieldGroup } from '@/libraries/formulaire/hooks'
import { RedAsterisk } from '@/libraries/ui/form'

const valeursDuGroupe: Pick<
  DefaultValues<CraAnimationData>,
  'thematiquesAnimation' | 'thematiqueAnimationAutre'
> = {}

export const ThematiquesDAnimationFields = withFieldGroup({
  defaultValues: valeursDuGroupe,
  props: {} as { isPending: boolean },
  render: ({ group, isPending }) => (
    <group.AppField name="thematiquesAnimation">
      {(field) => (
        <>
          <field.Checkbox
            className="fr-flex-basis-0 fr-flex-grow-1 fr-mt-8v"
            classes={{
              content: 'fr-display-grid fr-grid--1x1 fr-grid-gap-2v',
            }}
            isPending={isPending}
            options={THEMATIQUE_ANIMATION_OPTIONS}
            orientation="horizontal"
            legend={
              <>
                Thématiques d’animation <RedAsterisk />
              </>
            }
            hintText="Vous pouvez sélectionner un ou plusieurs choix."
          />
          {field.state.value?.includes('Autre') && (
            <group.AppField name="thematiqueAnimationAutre">
              {(subField) => (
                <subField.Input
                  label="Veuillez préciser le choix “Autre” :"
                  className="fr-mb-8v"
                  size="x-large"
                  nativeInputProps={{ placeholder: 'À compléter' }}
                  isPending={isPending}
                />
              )}
            </group.AppField>
          )}
        </>
      )}
    </group.AppField>
  ),
})
