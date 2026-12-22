import { formOptions, useSelector } from '@tanstack/react-form'
import { Fragment, useCallback } from 'react'
import type { CraCollectifData } from '@/features/activites/abilities/enregistrer-un-atelier-collectif/ui/forms/cra-collectif.validation'
import { nombreDeGenresNonCommuniques } from '@/features/activites/abilities/enregistrer-un-atelier-collectif/ui/forms/participants-anonymes.form-data'
import {
  genreLabels,
  genresAffiches as genreValues,
} from '@/features/activites/ui/labels/libelles/profil.labels'
import type { DefaultValues } from '@/libraries/formulaire'
import { withForm } from '@/libraries/formulaire/hooks'
import { NonCommuniqueCount } from '../components/NonCommuniqueCount'
import { Serie } from '../components/Serie'

const valeursDuFormulaire: DefaultValues<CraCollectifData> = {}

const options = formOptions({
  defaultValues: valeursDuFormulaire,
})

export const SerieDesGenresFields = withForm({
  ...options,
  props: {} as { isPending: boolean },
  render: ({ form, isPending }) => {
    const participantsAnonymes = useSelector(
      form.store,
      (state) => state.values.participantsAnonymes,
    ) ?? { total: 0 }

    const onGenreStepperChange = useCallback(() => {
      if (!form.state.values.participantsAnonymes) {
        return
      }
      form.setFieldValue(
        'participantsAnonymes.genreNonCommunique',
        nombreDeGenresNonCommuniques(form.state.values.participantsAnonymes),
      )
    }, [form])

    return (
      <Serie
        titre="Genre"
        depassement={(participantsAnonymes.genreNonCommunique ?? 0) < 0}
        erreur="Le nombre de genres renseignés dépasse le nombre de bénéficiaires anonymes"
      >
        <div className="fr-grid-row fr-grid-row-sm--gutters">
          {genreValues.map((genre) => (
            <Fragment key={genre}>
              {genre === 'NonCommunique' ? (
                <NonCommuniqueCount
                  className="fr-col-sm-4 fr-col-12"
                  label={genreLabels[genre]}
                  count={participantsAnonymes.genreNonCommunique ?? 0}
                />
              ) : (
                <form.AppField
                  name={`participantsAnonymes.genre${genre}`}
                  listeners={{
                    onChange: onGenreStepperChange,
                  }}
                >
                  {(field) => (
                    <field.StepperStacked
                      classes={{
                        label: 'fr-mt-1v',
                      }}
                      className="fr-col-12 fr-col-sm-4"
                      label={genreLabels[genre]}
                      addTitle={`Ajouter un genre ${genreLabels[genre]}`}
                      removeTitle={`Retirer un genre ${genreLabels[genre]}`}
                      max={
                        (participantsAnonymes.genreNonCommunique ?? 0) +
                        (field.state.value ?? 0)
                      }
                      isPending={isPending}
                    />
                  )}
                </form.AppField>
              )}
            </Fragment>
          ))}
        </div>
      </Serie>
    )
  },
})
