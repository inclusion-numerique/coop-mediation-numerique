import Button from '@codegouvfr/react-dsfr/Button'
import { formOptions, useSelector } from '@tanstack/react-form'
import { useRouter } from 'next/navigation'
import type { CraCollectifData } from '@/features/activites/abilities/enregistrer-un-atelier-collectif/ui/forms/cra-collectif.validation'
import { LienDeCreationDuBeneficiaire } from '@/features/activites/ui/components/saisie/LienDeCreationDuBeneficiaire'
import {
  BeneficiaireComboBox,
  BeneficiaireOptions,
  BeneficiaireSelectedItems,
} from '@/features/activites/ui/forms/saisie/beneficiaire-combo-box.form-options'
import { hrefDeCreationDuBeneficiaire } from '@/features/activites/ui/presenters/liens.presenter'
import type { BeneficiaireDuCra } from '@/features/activites/ui/presenters/saisie/beneficiaire-du-cra.presenter'
import type { DefaultValues } from '@/libraries/formulaire'
import { withForm } from '@/libraries/formulaire/hooks'
import { pluriel } from '@/libraries/pluriel'
import { IconInSquare } from '@/libraries/ui/components'
import { Options } from '@/libraries/ui/primitives'

const valeursDuFormulaire: DefaultValues<CraCollectifData> = {}

const options = formOptions({
  defaultValues: valeursDuFormulaire,
})

const ICONE_DU_BENEFICIAIRE = (
  <IconInSquare
    iconId="fr-icon-user-heart-line"
    size="large"
    background="fr-background-default--grey"
  />
)

const libelleDesSuivis = (nombre: number) => (
  <>
    {pluriel(nombre, 'Bénéficiaire suivi', 'Bénéficiaires suivis')} · {nombre}
  </>
)

export const BeneficiairesSuivisFields = withForm({
  ...options,
  props: {} as {
    isPending: boolean
    creerBeneficiaireRetourUrl: string
    beneficiairesProposes: readonly BeneficiaireDuCra[]
  },
  render: ({
    form,
    isPending,
    creerBeneficiaireRetourUrl,
    beneficiairesProposes,
  }) => {
    const router = useRouter()

    const participants =
      useSelector(form.store, (state) => state.values.participants) ?? []

    const onCreer = () =>
      router.push(
        hrefDeCreationDuBeneficiaire(
          creerBeneficiaireRetourUrl,
          form.state.values,
        ),
      )

    return (
      <form.AppField name="participants">
        {(field) => (
          <>
            <div className="fr-background-alt--blue-france fr-px-8v fr-py-6v fr-border-radius-top--8 fr-flex fr-flex-gap-8v fr-align-items-center fr-direction-sm-row fr-direction-column">
              {ICONE_DU_BENEFICIAIRE}
              <div className="fr-flex-grow-1 fr-width-full">
                <field.ComboBox
                  isPending={isPending}
                  defaultItems={[...beneficiairesProposes]}
                  {...BeneficiaireComboBox(field.state.value)}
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
                          placeholder:
                            'Rechercher parmi vos bénéficiaires enregistrés',
                        }}
                        label={libelleDesSuivis(participants.length)}
                      />
                      <Options {...options} {...BeneficiaireOptions} />
                    </>
                  )}
                </field.ComboBox>
                <LienDeCreationDuBeneficiaire onCreer={onCreer} />
              </div>
            </div>
            {(field.state.value?.length ?? 0) > 0 && (
              <>
                <field.SelectedItems
                  className="fr-px-8v fr-pt-6v fr-pb-8v fr-flex fr-flex-gap-2v fr-flex-wrap"
                  {...BeneficiaireSelectedItems}
                />
                <hr className="fr-separator-1px" />
              </>
            )}
          </>
        )}
      </form.AppField>
    )
  },
})
