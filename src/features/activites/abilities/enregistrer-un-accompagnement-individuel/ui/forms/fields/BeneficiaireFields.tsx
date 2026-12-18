import Button from '@codegouvfr/react-dsfr/Button'
import { formOptions, useSelector } from '@tanstack/react-form'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import type { CraIndividuelData } from '@/features/activites/abilities/enregistrer-un-accompagnement-individuel/ui/forms/cra-individuel.validation'
import {
  BeneficiaireComboBox,
  BeneficiaireOptions,
} from '@/features/activites/ui/forms/saisie/beneficiaire-combo-box.form-options'
import { hrefDeCreationDuBeneficiaire } from '@/features/activites/ui/presenters/liens.presenter'
import type { BeneficiaireDuCra } from '@/features/activites/ui/presenters/saisie/beneficiaire-du-cra.presenter'
import type { DefaultValues } from '@/libraries/formulaire'
import { withForm } from '@/libraries/formulaire/hooks'
import { IconInSquare } from '@/libraries/ui/components'
import { useFocusALaFermeture } from '@/libraries/ui/hooks'
import { Options } from '@/libraries/ui/primitives'

const valeursDuFormulaire: DefaultValues<CraIndividuelData> & {
  mediateurId: string
} = { mediateurId: '' }

const options = formOptions({
  defaultValues: valeursDuFormulaire,
})

const isBeneficiaire = (field: {
  state: {
    value?:
      | { prenom?: string | null | undefined; nom?: string | null | undefined }
      | null
      | undefined
  }
}): field is { state: { value: { prenom: string; nom: string } } } =>
  field.state.value?.prenom != null && field.state.value?.nom != null

export const estAnonyme = (field: {
  state: {
    value?:
      | { prenom?: string | null | undefined; nom?: string | null | undefined }
      | null
      | undefined
  }
}) => !isBeneficiaire(field)

export const BeneficiaireFields = withForm({
  ...options,
  props: {} as {
    isPending: boolean
    creerBeneficiaireRetourUrl: string
    beneficiairesProposes: readonly BeneficiaireDuCra[]
    onSelectBeneficiaire?: (beneficiaire: BeneficiaireDuCra) => void
  },
  render: ({
    form,
    isPending,
    creerBeneficiaireRetourUrl,
    beneficiairesProposes,
    onSelectBeneficiaire,
  }) => {
    const router = useRouter()

    const [isSearching, setIsSearching] = useState<boolean>(false)

    const beneficiaire = useSelector(
      form.store,
      (state) => state.values.beneficiaire,
    )
    const boutonLier = useFocusALaFermeture<HTMLButtonElement>(
      isSearching || isBeneficiaire({ state: { value: beneficiaire } }),
    )

    const onCreer = () => {
      const creationUrl = hrefDeCreationDuBeneficiaire(
        creerBeneficiaireRetourUrl,
        form.state.values,
      )
      router.push(creationUrl)
    }

    return (
      <form.AppField name="beneficiaire">
        {(field) => (
          <div className="fr-background-alt--blue-france fr-px-8v fr-py-6v fr-border-radius--8 fr-my-12v fr-flex fr-flex-gap-8v fr-align-items-center fr-direction-sm-row fr-direction-column">
            <IconInSquare
              iconId="fr-icon-user-heart-line"
              size="large"
              background="fr-background-default--grey"
            />
            <div className="fr-width-full">
              {isBeneficiaire(field) && (
                <p className="fr-text--sm fr-text--bold fr-mb-1v">
                  BÉNÉFICIAIRE DE L’ACCOMPAGNEMENT
                </p>
              )}
              {estAnonyme(field) && !isSearching && (
                <>
                  <p className="fr-text--bold fr-mb-1v">
                    Lier à un bénéficiaire
                  </p>
                  <p className="fr-text--sm fr-mb-0">
                    Si vous ne liez pas cette activité à un bénéficiaire, alors
                    il restera anonyme.
                  </p>
                </>
              )}
              {estAnonyme(field) && isSearching && (
                <>
                  <field.ComboBox
                    isPending={isPending}
                    defaultItems={[...beneficiairesProposes]}
                    resetValue={{}}
                    onSelect={onSelectBeneficiaire}
                    {...BeneficiaireComboBox()}
                  >
                    {({
                      getLabelProps,
                      getInputProps,
                      getToggleButtonProps,
                      ...options
                    }) => (
                      <>
                        <field.Input
                          addonEnd={
                            <Button
                              title="Voir la liste des bénéficiaires"
                              aria-label="Voir la liste des bénéficiaires"
                              className="fr-border-left-0"
                              iconId="fr-icon-search-line"
                              {...getToggleButtonProps({ type: 'button' })}
                            />
                          }
                          isConnected={false}
                          isPending={isPending}
                          nativeLabelProps={getLabelProps()}
                          nativeInputProps={{
                            ...getInputProps(),
                            autoFocus: true,
                            placeholder:
                              'Rechercher parmi vos bénéficiaires enregistrés',
                          }}
                          label="Lier à un bénéficiaire"
                        />
                        <Options {...options} {...BeneficiaireOptions} />
                      </>
                    )}
                  </field.ComboBox>
                  <p className="fr-mb-0">
                    Ou{' '}
                    <button
                      type="button"
                      className="fr-px-1v fr-link fr-text--medium"
                      onClick={onCreer}
                    >
                      Créer un bénéficiaire
                    </button>
                  </p>
                </>
              )}
              {isBeneficiaire(field) && (
                <p className="fr-text--lg fr-text-title--blue-france fr-text--bold fr-mb-0">
                  {field.state.value.prenom} {field.state.value.nom}
                </p>
              )}
            </div>
            {estAnonyme(field) && !isSearching && (
              <Button
                ref={boutonLier}
                type="button"
                priority="secondary"
                iconId="fr-icon-add-line"
                onClick={() => {
                  setIsSearching(true)
                }}
              >
                Lier&nbsp;à&nbsp;un&nbsp;bénéficiaire
              </Button>
            )}
            {(isBeneficiaire(field) || isSearching) && (
              <Button
                type="button"
                priority="tertiary no outline"
                iconId="fr-icon-close-line"
                iconPosition="right"
                onClick={() => {
                  setIsSearching(false)
                  if (isBeneficiaire(field)) {
                    field.setValue({})
                  }
                }}
              >
                Annuler
              </Button>
            )}
          </div>
        )}
      </form.AppField>
    )
  },
})
