import { formOptions, useSelector } from '@tanstack/react-form'
import { Fragment, useCallback } from 'react'
import type { CraCollectifData } from '@/features/activites/abilities/enregistrer-un-atelier-collectif/ui/forms/cra-collectif.validation'
import { nombreDeStatutsSociauxNonCommuniques } from '@/features/activites/abilities/enregistrer-un-atelier-collectif/ui/forms/participants-anonymes.form-data'
import {
  statutSocialLabels,
  statutsSociauxAffiches as statutSocialValues,
} from '@/features/activites/ui/labels/libelles/profil.labels'
import type { DefaultValues } from '@/libraries/formulaire'
import { withForm } from '@/libraries/formulaire/hooks'
import { NonCommuniqueCount } from '../components/NonCommuniqueCount'
import { Serie } from '../components/Serie'

const valeursDuFormulaire: DefaultValues<CraCollectifData> = {}

const options = formOptions({
  defaultValues: valeursDuFormulaire,
})

export const SerieDesStatutsSociauxFields = withForm({
  ...options,
  props: {} as { isPending: boolean },
  render: ({ form, isPending }) => {
    const participantsAnonymes = useSelector(
      form.store,
      (state) => state.values.participantsAnonymes,
    ) ?? { total: 0 }

    const onStatutSocialStepperChange = useCallback(() => {
      if (!form.state.values.participantsAnonymes) {
        return
      }
      form.setFieldValue(
        'participantsAnonymes.statutSocialNonCommunique',
        nombreDeStatutsSociauxNonCommuniques(
          form.state.values.participantsAnonymes,
        ),
      )
    }, [form])

    return (
      <Serie
        titre="Statut du bénéficiaire"
        depassement={(participantsAnonymes.statutSocialNonCommunique ?? 0) < 0}
        erreur="Le nombre de statuts renseignés dépasse le nombre de bénéficiaires anonymes"
        className="fr-col-sm-6 fr-col-12"
      >
        {statutSocialValues.map((statutSocial) => (
          <Fragment key={statutSocial}>
            {statutSocial === 'NonCommunique' ? (
              <NonCommuniqueCount
                label={statutSocialLabels[statutSocial]}
                count={participantsAnonymes.statutSocialNonCommunique ?? 0}
              />
            ) : (
              <form.AppField
                name={`participantsAnonymes.statutSocial${statutSocial}`}
                listeners={{
                  onChange: onStatutSocialStepperChange,
                }}
              >
                {(field) => (
                  <field.StepperStacked
                    label={statutSocialLabels[statutSocial]}
                    addTitle={`Ajouter un statut social ${statutSocialLabels[statutSocial]}`}
                    removeTitle={`Retirer un statut social ${statutSocialLabels[statutSocial]}`}
                    max={
                      (participantsAnonymes.statutSocialNonCommunique ?? 0) +
                      (field.state.value ?? 0)
                    }
                    isPending={isPending}
                  />
                )}
              </form.AppField>
            )}
          </Fragment>
        ))}
      </Serie>
    )
  },
})
