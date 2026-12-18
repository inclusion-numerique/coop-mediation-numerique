import Button from '@codegouvfr/react-dsfr/Button'
import type { CraIndividuelData } from '@/features/activites/abilities/enregistrer-un-accompagnement-individuel/ui/forms/cra-individuel.validation'
import { LienDeCreationDuBeneficiaire } from '@/features/activites/ui/components/saisie/LienDeCreationDuBeneficiaire'
import {
  BeneficiaireComboBox,
  BeneficiaireOptions,
} from '@/features/activites/ui/forms/saisie/beneficiaire-combo-box.form-options'
import type { BeneficiaireDuCra } from '@/features/activites/ui/presenters/saisie/beneficiaire-du-cra.presenter'
import type { DefaultValues } from '@/libraries/formulaire'
import { withFieldGroup } from '@/libraries/formulaire/hooks'
import { Options } from '@/libraries/ui/primitives'

const valeursDuGroupe: Pick<
  DefaultValues<CraIndividuelData>,
  'beneficiaire'
> = {}

export const RechercheDuBeneficiaireField = withFieldGroup({
  defaultValues: valeursDuGroupe,
  props: {} as {
    isPending: boolean
    beneficiairesProposes: readonly BeneficiaireDuCra[]
    onSelectBeneficiaire?:
      | ((beneficiaire: BeneficiaireDuCra) => void)
      | undefined
    onCreer: () => void
  },
  render: ({
    group,
    isPending,
    beneficiairesProposes,
    onSelectBeneficiaire,
    onCreer,
  }) => (
    <group.AppField name="beneficiaire">
      {(field) => (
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
          <LienDeCreationDuBeneficiaire onCreer={onCreer} />
        </>
      )}
    </group.AppField>
  ),
})
