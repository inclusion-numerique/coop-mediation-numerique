import Button from '@codegouvfr/react-dsfr/Button'
import type { CraPartenariatData } from '@/features/activites/abilities/enregistrer-une-activite-de-coordination/ui/forms/cra-partenariat.validation'
import type { DefaultValues } from '@/libraries/formulaire'
import { withFieldGroup } from '@/libraries/formulaire/hooks'
import { StructurePartenaireFields } from './StructurePartenaireFields'

const valeursDuGroupe: Pick<
  DefaultValues<CraPartenariatData>,
  'structuresPartenaires'
> = {}

export const StructuresPartenairesFields = withFieldGroup({
  defaultValues: valeursDuGroupe,
  props: {} as { isPending: boolean },
  render: ({ group, isPending }) => (
    <>
      <p className="fr-text--bold fr-mb-0">Structure·s partenaire·s</p>
      <p className="fr-text--xs fr-text-mention--grey fr-mb-4v">
        Vous pouvez renseigner une ou plusieurs structure·s partenaires
      </p>
      <group.Field name="structuresPartenaires" mode="array">
        {(field) => (
          <>
            {field.state.value?.map((_, index: number) => (
              <fieldset
                key={index}
                className="fr-fieldset--neutre fr-position-relative fr-border fr-px-8v fr-my-6v fr-border-radius--4"
              >
                <legend className="fr-my-6v fr-text--xs fr-text-mention--grey fr-text--bold fr-text--uppercase">
                  Partenaire #{index + 1}
                </legend>
                {(field.state.value?.length ?? 0) > 1 && (
                  <Button
                    type="button"
                    size="small"
                    className="fr-position-absolute fr-top-0 fr-right-0 fr-mt-5v fr-mr-8v"
                    priority="tertiary no outline"
                    iconId="fr-icon-close-circle-line"
                    iconPosition="right"
                    onClick={() => field.removeValue(index)}
                  >
                    Retirer
                    <span className="fr-sr-only">
                      {' '}
                      le partenaire #{index + 1}
                    </span>
                  </Button>
                )}
                <StructurePartenaireFields
                  form={group}
                  fields={`structuresPartenaires[${index}]`}
                  isPending={isPending}
                />
              </fieldset>
            ))}
            <Button
              type="button"
              priority="secondary"
              size="large"
              iconId="fr-icon-add-line"
              className="fr-width-full fr-justify-content-center"
              onClick={() => {
                field.pushValue({})
                group.form.validate('change')
              }}
            >
              Ajouter une structure partenaire
            </Button>
          </>
        )}
      </group.Field>
    </>
  ),
})
