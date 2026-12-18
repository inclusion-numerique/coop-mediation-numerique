import { formOptions, useSelector } from '@tanstack/react-form'
import Link from 'next/link'
import { ANNEE_NAISSANCE_MIN as anneeNaissanceMin } from '@/features/beneficiaire/domain/annee-naissance'
import FormSection from '@/features/beneficiaire/ui/components/FormSection'
import type { BeneficiaireData } from '@/features/beneficiaire/ui/forms/beneficiaire.validation'
import {
  genreOptions,
  statutSocialOptions,
  trancheAgeOptions,
} from '@/features/beneficiaire/ui/labels/options-du-beneficiaire.labels'
import type { DefaultValues } from '@/libraries/formulaire'
import { withForm } from '@/libraries/formulaire/hooks'
import { CommuneDeResidenceDuBeneficiaireField } from './CommuneDeResidenceDuBeneficiaireField'

const valeursDuFormulaire: DefaultValues<BeneficiaireData> & {
  mediateurId: string
} = { mediateurId: '' }

const options = formOptions({
  defaultValues: valeursDuFormulaire,
})

const anneeNaissanceMax = new Date().getFullYear()

const EN_SAVOIR_PLUS = (
  <Link
    href="https://docs.numerique.gouv.fr/docs/3d5bad76-8e02-4abc-b83a-c2f2965ae5d9/"
    target="_blank"
    rel="noreferrer"
    className="fr-link fr-link--xs"
  >
    En savoir plus sur les informations des bénéficiaires
  </Link>
)

const DESCRIPTION = (
  <>
    Ces informations seront utiles dans un but statistique afin de comprendre
    les types de publics accompagnés sur un territoire. En les renseignant ici,
    elles seront automatiquement complétées dans vos compte-rendus d’activités.{' '}
    {EN_SAVOIR_PLUS}
  </>
)

export const ProfilDuBeneficiaireFields = withForm({
  ...options,
  props: {} as { isPending: boolean },
  render: ({ form, isPending }) => {
    const anneeNaissance = useSelector(
      form.store,
      (state) => state.values.anneeNaissance,
    )
    const anneeNaissanceInt =
      typeof anneeNaissance === 'number' ? anneeNaissance : null
    const disableTrancheAge =
      anneeNaissanceInt != null &&
      anneeNaissanceInt >= anneeNaissanceMin &&
      anneeNaissanceInt <= anneeNaissanceMax
    return (
      <FormSection
        title="Informations socio-démographiques"
        description={DESCRIPTION}
      >
        <CommuneDeResidenceDuBeneficiaireField
          form={form}
          fields={{ communeResidence: 'communeResidence' }}
          isPending={isPending}
        />
        <form.AppField name="genre">
          {(field) => (
            <field.RadioButtons
              className="fr-mb-12v"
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
        <div className="fr-flex fr-flex-gap-6v fr-direction-column fr-direction-md-row">
          <div className="fr-flex-basis-0 fr-flex-grow-1">
            <form.AppField name="trancheAge">
              {(field) => (
                <field.RadioButtons
                  classes={{
                    content: 'fr-flex fr-direction-column fr-flex-gap-3v',
                  }}
                  isPending={isPending || disableTrancheAge}
                  options={trancheAgeOptions}
                  legend="Tranche d’âge"
                />
              )}
            </form.AppField>
          </div>
          <div className="fr-flex-basis-0 fr-flex-grow-1">
            <form.AppField name="statutSocial">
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
      </FormSection>
    )
  },
})
