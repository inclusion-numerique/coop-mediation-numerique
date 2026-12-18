import { formOptions } from '@tanstack/react-form'
import type { CraIndividuelData } from '@/features/activites/abilities/enregistrer-un-accompagnement-individuel/ui/forms/cra-individuel.validation'
import type {
  Genre,
  StatutSocial,
  TrancheAge,
} from '@/features/activites/ui/labels/libelles/profil.labels'
import type { DefaultValues } from '@/libraries/formulaire'
import { withForm } from '@/libraries/formulaire/hooks'
import type { SelectOption } from '@/libraries/ui'
import { CommuneDeResidenceField } from './CommuneDeResidenceField'

const valeursDuFormulaire: DefaultValues<CraIndividuelData> & {
  mediateurId: string
} = { mediateurId: '' }

const options = formOptions({
  defaultValues: valeursDuFormulaire,
})

export const BeneficiaireAnonymeFields = withForm({
  ...options,
  props: {} as {
    isPending: boolean
    genreOptions: SelectOption<Genre>[]
    trancheAgeOptions: SelectOption<TrancheAge>[]
    statutSocialOptions: SelectOption<StatutSocial>[]
  },
  render: ({
    form,
    isPending,
    genreOptions,
    trancheAgeOptions,
    statutSocialOptions,
  }) => {
    return (
      <>
        <h2 className="fr-h3 fr-mb-1v fr-text-title--blue-france">
          Informations optionnelles sur le bénéficiaire
        </h2>
        <p className="fr-text--xs fr-text-mention--grey fr-mb-12v">
          Vous pouvez renseigner des informations anonymes sur le bénéficiaire
          pour compléter vos statistiques.
        </p>
        <form.AppField name="beneficiaire.dejaAccompagne">
          {(field) => (
            <field.Checkbox
              className="fr-mb-8v"
              isPending={isPending}
              isTiled={false}
              options={[
                {
                  label: 'J’ai déjà accompagné ce bénéficiaire',
                  extra: {
                    tooltips: [
                      'Cette case à cocher permet, lorsque vous filtrez vos statistiques sur une période donnée, de compter le nombre de nouveaux bénéficiaires sur cette période',
                    ],
                  },
                  value: true,
                },
              ]}
            />
          )}
        </form.AppField>
        <CommuneDeResidenceField
          form={form}
          fields={{ communeResidence: 'beneficiaire.communeResidence' }}
          isPending={isPending}
        />
        <form.AppField name="beneficiaire.genre">
          {(field) => (
            <field.RadioButtons
              className="fr-flex-basis-0 fr-flex-grow-1 fr-mb-12v"
              classes={{
                content:
                  'fr-display-grid fr-grid--1x1 fr-grid-md--3x1 fr-grid-gap-2v',
              }}
              isPending={isPending}
              options={genreOptions}
              orientation="horizontal"
              legend="Genre"
            />
          )}
        </form.AppField>
        <div className="fr-flex fr-flex-gap-12v fr-direction-column fr-direction-md-row">
          <div className="fr-flex-basis-0 fr-flex-grow-1">
            <form.AppField name="beneficiaire.trancheAge">
              {(field) => (
                <field.RadioButtons
                  classes={{
                    content: 'fr-flex fr-direction-column fr-flex-gap-3v',
                  }}
                  isPending={isPending}
                  options={trancheAgeOptions}
                  legend="Tranche d’âge"
                />
              )}
            </form.AppField>
          </div>
          <div className="fr-flex-basis-0 fr-flex-grow-1">
            <form.AppField name="beneficiaire.statutSocial">
              {(field) => (
                <field.RadioButtons
                  classes={{
                    content: 'fr-flex fr-direction-column fr-flex-gap-3v',
                  }}
                  isPending={isPending}
                  options={statutSocialOptions}
                  legend="Statut du bénéficiaire"
                />
              )}
            </form.AppField>
          </div>
        </div>
      </>
    )
  },
})
