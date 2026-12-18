import { formOptions, useSelector } from '@tanstack/react-form'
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

export const CoordonneesDuBeneficiaireFields = withForm({
  ...options,
  props: {} as { isPending: boolean },
  render: ({ form, isPending }) => {
    const pasDeTelephone = useSelector(
      form.store,
      (state) => state.values.pasDeTelephone === true,
    )
    const eraseTelephoneIfNeeded = ({ value }: { value?: boolean | null }) => {
      if (value === true && form.getFieldValue('telephone')) {
        form.setFieldValue('telephone', null)
      }
    }
    return (
      <FormSection
        title="Coordonnées"
        description={
          <>
            Les coordonnées sont utiles notamment pour planifier un rendez-vous
            via RDV Service Public et envoyer un rappel par SMS à vos
            bénéficiaires.
          </>
        }
      >
        <div className="fr-grid-row fr-grid-row--gutters">
          <div className="fr-col-12 fr-col-md-6">
            <form.AppField name="telephone">
              {(field) => (
                <field.Input
                  className="fr-flex-grow-1 fr-flex-basis-0 fr-mb-0"
                  isPending={isPending || pasDeTelephone}
                  label="Numéro de téléphone"
                  hintText="Exemple : 06 00 00 00 00"
                />
              )}
            </form.AppField>
            <form.AppField
              name="pasDeTelephone"
              listeners={{ onChange: eraseTelephoneIfNeeded }}
            >
              {(field) => (
                <field.Checkbox
                  className="fr-flex-grow-1 fr-flex-basis-0 fr-mt-4v"
                  isPending={isPending}
                  isTiled={false}
                  options={[{ label: 'N’a pas de téléphone', value: true }]}
                />
              )}
            </form.AppField>
          </div>
          <div className="fr-col-12 fr-col-md-6">
            <form.AppField name="email">
              {(field) => (
                <field.Input
                  className="fr-flex-grow-1 fr-flex-basis-0"
                  isPending={isPending}
                  nativeInputProps={{ type: 'email' }}
                  label="E-mail"
                  hintText="Format attendu : nom@domaine.fr"
                />
              )}
            </form.AppField>
          </div>
        </div>
      </FormSection>
    )
  },
})
