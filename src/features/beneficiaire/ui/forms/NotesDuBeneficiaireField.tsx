import { formOptions } from '@tanstack/react-form'
import FormSection from '@/features/beneficiaire/ui/components/FormSection'
import type { BeneficiaireData } from '@/features/beneficiaire/ui/forms/beneficiaire.validation'
import type { DefaultValues } from '@/libraries/formulaire'
import { withForm } from '@/libraries/formulaire/hooks'

const valeursDuFormulaire: DefaultValues<BeneficiaireData> & {
  mediateurId: string
} = { mediateurId: '' }

const options = formOptions({
  defaultValues: valeursDuFormulaire,
})

export const NotesDuBeneficiaireField = withForm({
  ...options,
  props: {} as { isPending: boolean },
  render: ({ form, isPending }) => {
    return (
      <FormSection>
        <form.AppField name="notes">
          {(field) => (
            <field.RichTextarea
              isPending={isPending}
              disabled={isPending}
              label={
                <>
                  <h2 className="fr-h5 fr-mb-1v">Notes complémentaires</h2>
                  <p className="fr-text--xs fr-text-mention--grey fr-mb-4v">
                    Il est interdit de stocker des informations sensibles
                    (données de santé, mots de passe, etc).
                    <br />
                    Il est fortement recommandé de ne stocker que les
                    informations utiles au suivi du bénéficiaire.
                  </p>
                </>
              }
            />
          )}
        </form.AppField>
      </FormSection>
    )
  },
})
