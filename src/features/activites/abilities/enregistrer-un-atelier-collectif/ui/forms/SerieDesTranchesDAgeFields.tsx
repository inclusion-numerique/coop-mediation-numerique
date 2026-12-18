import { formOptions, useSelector } from '@tanstack/react-form'
import { Fragment, useCallback } from 'react'
import type { CraCollectifData } from '@/features/activites/abilities/enregistrer-un-atelier-collectif/ui/forms/cra-collectif.validation'
import { nombreDeTranchesDAgeNonCommuniquees } from '@/features/activites/abilities/enregistrer-un-atelier-collectif/ui/forms/participants-anonymes.form-data'
import {
  trancheAgeLabels,
  tranchesAgeAffichees as trancheAgeValues,
} from '@/features/activites/ui/labels/libelles/profil.labels'
import type { DefaultValues } from '@/libraries/formulaire'
import { withForm } from '@/libraries/formulaire/hooks'
import { NonCommuniqueCount } from '../components/NonCommuniqueCount'
import { Serie } from '../components/Serie'

const valeursDuFormulaire: DefaultValues<CraCollectifData> = {}

const options = formOptions({
  defaultValues: valeursDuFormulaire,
})

export const SerieDesTranchesDAgeFields = withForm({
  ...options,
  props: {} as { isPending: boolean },
  render: ({ form, isPending }) => {
    const participantsAnonymes = useSelector(
      form.store,
      (state) => state.values.participantsAnonymes,
    ) ?? { total: 0 }

    const onTrancheAgeStepperChange = useCallback(() => {
      if (!form.state.values.participantsAnonymes) {
        return
      }
      form.setFieldValue(
        'participantsAnonymes.trancheAgeNonCommunique',
        nombreDeTranchesDAgeNonCommuniquees(
          form.state.values.participantsAnonymes,
        ),
      )
    }, [form])

    return (
      <Serie
        titre="Tranche d’âge"
        depassement={(participantsAnonymes.trancheAgeNonCommunique ?? 0) < 0}
        erreur="Le nombre de tranches d’âge renseignées dépasse le nombre de bénéficiaires anonymes"
        className="fr-col-sm-6 fr-col-12"
      >
        {trancheAgeValues.map((trancheAge) => (
          <Fragment key={trancheAge}>
            {trancheAge === 'NonCommunique' ? (
              <NonCommuniqueCount
                label={trancheAgeLabels[trancheAge]}
                count={participantsAnonymes.trancheAgeNonCommunique ?? 0}
              />
            ) : (
              <form.AppField
                name={`participantsAnonymes.trancheAge${trancheAge}`}
                listeners={{
                  onChange: onTrancheAgeStepperChange,
                }}
              >
                {(field) => (
                  <field.StepperStacked
                    label={trancheAgeLabels[trancheAge]}
                    addTitle={`Ajouter une tranche d’âge ${trancheAgeLabels[trancheAge]}`}
                    removeTitle={`Retirer une tranche d’âge ${trancheAgeLabels[trancheAge]}`}
                    max={
                      (participantsAnonymes.trancheAgeNonCommunique ?? 0) +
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
