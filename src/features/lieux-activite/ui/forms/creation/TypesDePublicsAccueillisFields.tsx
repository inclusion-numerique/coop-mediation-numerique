'use client'

import type { PublicSpecifiquementAdresse } from '@gouvfr-anct/lieux-de-mediation-numerique'
import { publicSpecifiquementAdresseOptions } from '@/features/lieux-activite/ui/labels/options-du-lieu.labels'
import { withForm } from '@/libraries/formulaire/hooks'
import { IntroductionDesPublicsAccueillis } from '../../components/IntroductionDesPublicsAccueillis'
import { creerLieuActiviteFormOptions } from '../creer-lieu-activite.form-options'
import { PriseEnChargeSpecifiqueField } from './PriseEnChargeSpecifiqueField'

const tousLesPublics: PublicSpecifiquementAdresse[] =
  publicSpecifiquementAdresseOptions.map(({ value }) => value)

const sontTousCoches = (publics: PublicSpecifiquementAdresse[]) =>
  publics.length === tousLesPublics.length

const proprietes: { isPending: boolean } = { isPending: false }

export const TypesDePublicsAccueillisFields = withForm({
  ...creerLieuActiviteFormOptions,
  props: proprietes,
  render: ({ form, isPending }) => (
    <>
      <IntroductionDesPublicsAccueillis />

      <form.AppField
        name="toutPublic"
        listeners={{
          onChange: ({ value }) => {
            const publics = form.state.values.publicsSpecifiquementAdresses
            if (value === true) {
              return form.setFieldValue(
                'publicsSpecifiquementAdresses',
                tousLesPublics,
              )
            }
            if (sontTousCoches(publics)) {
              form.setFieldValue('publicsSpecifiquementAdresses', [])
            }
          },
        }}
      >
        {(field) => (
          <field.Checkbox
            className="fr-mb-2v fr-mt-4v"
            isPending={isPending}
            isTiled={false}
            options={[
              { label: 'Tout public (tout sélectionner)', value: true },
            ]}
          />
        )}
      </form.AppField>

      <form.AppField
        name="publicsSpecifiquementAdresses"
        listeners={{
          onChange: ({ value }) => {
            const toutPublic = form.state.values.toutPublic === true
            if (sontTousCoches(value) && !toutPublic) {
              return form.setFieldValue('toutPublic', true)
            }
            if (!sontTousCoches(value) && toutPublic) {
              form.setFieldValue('toutPublic', null)
            }
          },
        }}
      >
        {(field) => (
          <field.Checkbox
            className="fr-mb-0 fr-ml-4v fr-mt-3v"
            classes={{ content: 'fr-checkboxes-compact' }}
            small
            isPending={isPending}
            isTiled={false}
            legend="Publics spécifiquement accueillis"
            options={publicSpecifiquementAdresseOptions}
          />
        )}
      </form.AppField>

      <PriseEnChargeSpecifiqueField form={form} isPending={isPending} />
    </>
  ),
})
