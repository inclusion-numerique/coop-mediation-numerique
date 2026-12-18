import { formOptions, useSelector } from '@tanstack/react-form'
import { useCallback } from 'react'
import type { CraCollectifData } from '@/features/activites/abilities/enregistrer-un-atelier-collectif/ui/forms/cra-collectif.validation'
import {
  nombreDeGenresNonCommuniques,
  nombreDeStatutsSociauxNonCommuniques,
  nombreDeTranchesDAgeNonCommuniquees,
  participantsAnonymesDefault,
} from '@/features/activites/abilities/enregistrer-un-atelier-collectif/ui/forms/participants-anonymes.form-data'
import type { DefaultValues } from '@/libraries/formulaire'
import { withForm } from '@/libraries/formulaire/hooks'
import { DejaAccompagnesField } from './DejaAccompagnesField'
import { SerieDesGenresFields } from './SerieDesGenresFields'
import { SerieDesStatutsSociauxFields } from './SerieDesStatutsSociauxFields'
import { SerieDesTranchesDAgeFields } from './SerieDesTranchesDAgeFields'

const valeursDuFormulaire: DefaultValues<CraCollectifData> = {}

const options = formOptions({
  defaultValues: valeursDuFormulaire,
})

const CLASSES_DU_TOTAL = {
  label: 'fr-col-12 fr-col-sm-9 fr-mb-0 fr-text--medium fr-my-1v',
  wrap: 'fr-col-12 fr-col-sm-3 fr-mt-0',
  nativeInputOrTextArea: 'fr-input--plus-minus',
}

type ParticipantsAnonymes = NonNullable<
  DefaultValues<CraCollectifData>['participantsAnonymes']
>

const recomptes = (anonymes: ParticipantsAnonymes): ParticipantsAnonymes => ({
  ...anonymes,
  genreNonCommunique: nombreDeGenresNonCommuniques(anonymes),
  trancheAgeNonCommunique: nombreDeTranchesDAgeNonCommuniquees(anonymes),
  statutSocialNonCommunique: nombreDeStatutsSociauxNonCommuniques(anonymes),
})

export const ParticipantsAnonymesFields = withForm({
  ...options,
  props: {} as { isPending: boolean },
  render: ({ form, isPending }) => {
    const participantsAnonymes = useSelector(
      form.store,
      (state) => state.values.participantsAnonymes,
    ) ?? { total: 0 }

    const onTotalStepperChange = useCallback(
      ({ value = 0 }: { value?: number }) => {
        if (value <= 0) {
          form.setFieldValue(
            'participantsAnonymes',
            participantsAnonymesDefault,
          )
          return
        }
        const anonymes = form.state.values.participantsAnonymes
        if (!anonymes) {
          return
        }
        form.setFieldValue('participantsAnonymes', recomptes(anonymes))
      },
      [form],
    )

    return (
      <div className="fr-p-8v">
        <form.AppField
          name="participantsAnonymes.total"
          listeners={{ onChange: onTotalStepperChange }}
        >
          {(field) => (
            <>
              <field.Stepper
                className="fr-grid-row fr-flex-sm fr-align-items-center"
                classes={CLASSES_DU_TOTAL}
                label="Bénéficiaires anonymes"
                addTitle="Ajouter un bénéficiaire anonyme"
                removeTitle="Retirer un bénéficiaire anonyme"
                size="small"
                isPending={isPending}
              />
              {(participantsAnonymes.total ?? 0) > 0 && (
                <>
                  <p className="fr-text--xs fr-text-mention--grey fr-my-6v">
                    Ajoutez des informations anonymes sur les bénéficiaires que
                    vous ne souhaitez pas enregistrer afin d’enrichir vos
                    statistiques.
                  </p>
                  <DejaAccompagnesField form={form} isPending={isPending} />
                  <SerieDesGenresFields form={form} isPending={isPending} />
                  <div className="fr-grid-row fr-grid-row-sm--gutters">
                    <SerieDesTranchesDAgeFields
                      form={form}
                      isPending={isPending}
                    />
                    <SerieDesStatutsSociauxFields
                      form={form}
                      isPending={isPending}
                    />
                  </div>
                </>
              )}
            </>
          )}
        </form.AppField>
      </div>
    )
  },
})
