import Button from '@codegouvfr/react-dsfr/Button'
import type { BeneficiaireData } from '@/features/beneficiaire/ui/forms/beneficiaire.validation'
import { CommuneComboBox, CommuneOptions } from '@/libraries/ban/composants'
import type { DefaultValues } from '@/libraries/formulaire'
import { withFieldGroup } from '@/libraries/formulaire/hooks'
import { Options } from '@/libraries/ui/primitives'

const COTE_DU_BOUTON = 48

const BOUTON_CARRE = {
  width: COTE_DU_BOUTON,
  maxWidth: COTE_DU_BOUTON,
  minWidth: COTE_DU_BOUTON,
}

const valeursDuGroupe: Pick<
  DefaultValues<BeneficiaireData>,
  'communeResidence'
> = {}

export const CommuneDeResidenceDuBeneficiaireField = withFieldGroup({
  defaultValues: valeursDuGroupe,
  props: {} as { isPending: boolean },
  render: ({ group, isPending }) => (
    <group.AppField name="communeResidence">
      {(field) => (
        <field.ComboBox isPending={isPending} {...CommuneComboBox}>
          {({
            getLabelProps,
            getInputProps,
            setInputValue,
            getToggleButtonProps,
            ...options
          }) => (
            <div className="fr-mb-6v">
              <field.Input
                addonEnd={
                  <Button
                    title="Rechercher une commune"
                    aria-label="Rechercher une commune"
                    className="fr-border-left-0 fr-pl-3v"
                    style={BOUTON_CARRE}
                    iconId="fr-icon-search-line"
                    {...getToggleButtonProps({ type: 'button' })}
                  />
                }
                addinEnd={
                  field.state.value != null && (
                    <Button
                      title="Désélectionner la commune"
                      aria-label="Désélectionner la commune"
                      type="button"
                      iconId="fr-icon-close-line"
                      priority="tertiary no outline"
                      onClick={() => {
                        field.setValue(null)
                        setInputValue('')
                      }}
                    />
                  )
                }
                isPending={isPending}
                isConnected={false}
                nativeLabelProps={getLabelProps()}
                nativeInputProps={{
                  ...getInputProps(),
                  placeholder:
                    'Rechercher une commune par son nom ou son code postal',
                }}
                label={
                  <span className="fr-text--medium fr-mb-4v fr-display-block">
                    Commune de résidence du bénéficiaire
                  </span>
                }
              />
              <Options {...options} {...CommuneOptions} />
            </div>
          )}
        </field.ComboBox>
      )}
    </group.AppField>
  ),
})
