import { formOptions } from '@tanstack/react-form'
import {
  AnneeNaissance,
  ANNEE_NAISSANCE_MIN as anneeNaissanceMin,
} from '@/features/beneficiaire/domain/annee-naissance'
import { effectiveTrancheAge } from '@/features/beneficiaire/domain/tranche-age'
import FormSection from '@/features/beneficiaire/ui/components/FormSection'
import type { BeneficiaireData } from '@/features/beneficiaire/ui/forms/beneficiaire.validation'
import type { DefaultValues } from '@/libraries/formulaire'
import { withForm } from '@/libraries/formulaire/hooks'
import {
  BoutonDInformation,
  InformationDepliable,
  TexteDInformation,
} from '@/libraries/ui/components'
import { RedAsterisk, RequiredFieldsDisclaimer } from '@/libraries/ui/form'

const valeursDuFormulaire: DefaultValues<BeneficiaireData> & {
  mediateurId: string
} = { mediateurId: '' }

const options = formOptions({
  defaultValues: valeursDuFormulaire,
})

const anneeSaisie = (
  valeur: number | null,
  maintenant: Date,
): AnneeNaissance | null =>
  valeur === null ? null : AnneeNaissance(maintenant).safe(valeur)

const anneeNaissanceMax = new Date().getFullYear()

export const IdentiteDuBeneficiaireFields = withForm({
  ...options,
  props: {} as { isPending: boolean },
  render: ({ form, isPending }) => {
    const deriveTrancheAge = ({
      value,
    }: {
      value?: number | null | undefined
    }) => {
      const maintenant = new Date()
      const trancheAgeFromAnnee = effectiveTrancheAge(
        anneeSaisie(value ?? null, maintenant),
        null,
        maintenant,
      )
      if (
        trancheAgeFromAnnee &&
        form.getFieldValue('trancheAge') !== trancheAgeFromAnnee
      ) {
        form.setFieldValue('trancheAge', trancheAgeFromAnnee)
      }
    }
    return (
      <FormSection title="Identité du bénéficiaire">
        <RequiredFieldsDisclaimer className="fr-mb-4v" />
        <div className="fr-grid-row fr-grid-row--gutters">
          <div className="fr-col-12 fr-col-md-6">
            <form.AppField name="prenom">
              {(field) => (
                <field.Input
                  className="fr-flex-grow-1 fr-flex-basis-0"
                  isPending={isPending}
                  label={
                    <>
                      Prénom(s) <RedAsterisk />
                    </>
                  }
                />
              )}
            </form.AppField>
          </div>
          <div className="fr-col-12 fr-col-md-6">
            <form.AppField name="nom">
              {(field) => (
                <field.Input
                  className="fr-flex-grow-1 fr-flex-basis-0"
                  isPending={isPending}
                  label={
                    <>
                      Nom d’usage <RedAsterisk />
                    </>
                  }
                />
              )}
            </form.AppField>
          </div>
        </div>
        <div className="fr-grid-row fr-grid-row--gutters">
          <div className="fr-col-12 fr-col-md-6">
            <form.AppField
              name="anneeNaissance"
              listeners={{ onChange: deriveTrancheAge }}
            >
              {(field) => (
                <InformationDepliable>
                  <field.Input
                    isPending={isPending}
                    nativeInputProps={{
                      type: 'number',
                      min: anneeNaissanceMin,
                      max: anneeNaissanceMax,
                      step: 1,
                    }}
                    label="Année de naissance"
                    aide={
                      <BoutonDInformation
                        icone="question"
                        className="fr-my-n1v"
                        libelle="Plus d’information à propos de l’année de naissance"
                      />
                    }
                  />
                  <TexteDInformation>
                    L’année de naissance permet d’éviter les doublons de
                    bénéficiaires (en cas d’homonyme) et de compléter la tranche
                    d’âge automatiquement.
                  </TexteDInformation>
                </InformationDepliable>
              )}
            </form.AppField>
          </div>
        </div>
      </FormSection>
    )
  },
})
