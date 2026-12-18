import type { CraAnimationData } from '@/features/activites/abilities/enregistrer-une-activite-de-coordination/ui/forms/cra-animation.validation'
import { TYPE_ANIMATION_OPTIONS } from '@/features/activites/ui/labels/libelles/animation.labels'
import type { DefaultValues } from '@/libraries/formulaire'
import { withFieldGroup } from '@/libraries/formulaire/hooks'
import { RedAsterisk } from '@/libraries/ui/form'

const valeursDuGroupe: Pick<
  DefaultValues<CraAnimationData>,
  'typeAnimation' | 'typeAnimationAutre'
> = {}

export const TypeDAnimationFields = withFieldGroup({
  defaultValues: valeursDuGroupe,
  props: {} as { isPending: boolean },
  render: ({ group, isPending }) => (
    <group.AppField name="typeAnimation">
      {(subField) => (
        <>
          <subField.Select
            isPending={isPending}
            options={TYPE_ANIMATION_OPTIONS}
            className="fr-py-4v"
            placeholder="Choisir un type"
            label={
              <>
                Type d’animation <RedAsterisk />
              </>
            }
          />
          {subField.state.value === 'Autre' && (
            <group.AppField name="typeAnimationAutre">
              {(field) => (
                <field.Input
                  label="Veuillez préciser le choix “Autre” :"
                  className="fr-mb-8v"
                  size="x-large"
                  nativeInputProps={{
                    placeholder: 'À compléter',
                  }}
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
