import { formOptions } from '@tanstack/react-form'
import type { CraIndividuelData } from '@/features/activites/abilities/enregistrer-un-accompagnement-individuel/ui/forms/cra-individuel.validation'
import { autonomieOptionsWithExtras } from '@/features/activites/ui/labels/libelles/autonomie.labels'
import {
  genreOptions,
  statutSocialOptions,
  trancheAgeOptions,
} from '@/features/activites/ui/labels/libelles/profil.labels'
import { structuresRedirectionOptions } from '@/features/activites/ui/labels/libelles/structures-redirection.labels'
import type { DefaultValues } from '@/libraries/formulaire'
import { withForm } from '@/libraries/formulaire/hooks'
import { yesNoBooleanOptions } from '@/libraries/ui'
import { AutonomieBeneficiaireField } from './AutonomieBeneficiaireField'
import { BeneficiaireAnonymeFields } from './BeneficiaireAnonymeFields'
import { estAnonyme } from './BeneficiaireFields'
import { OrientationFields } from './OrientationFields'

const valeursDuFormulaire: DefaultValues<CraIndividuelData> & {
  mediateurId: string
} = { mediateurId: '' }

const options = formOptions({
  defaultValues: valeursDuFormulaire,
})

export const SuiteDeLAccompagnementFields = withForm({
  ...options,
  props: {} as { isPending: boolean },
  render: ({ form, isPending }) => (
    <>
      <AutonomieBeneficiaireField
        form={form}
        isPending={isPending}
        autonomieOptionsWithExtras={autonomieOptionsWithExtras}
      />
      <OrientationFields
        form={form}
        isPending={isPending}
        yesNoBooleanOptions={yesNoBooleanOptions}
        structuresRedirectionOptions={structuresRedirectionOptions}
      />
      <form.AppField name="beneficiaire">
        {(field) =>
          estAnonyme(field) && (
            <>
              <hr className="fr-separator-12v" />
              <BeneficiaireAnonymeFields
                form={form}
                isPending={isPending}
                genreOptions={genreOptions}
                trancheAgeOptions={trancheAgeOptions}
                statutSocialOptions={statutSocialOptions}
              />
            </>
          )
        }
      </form.AppField>
    </>
  ),
})
