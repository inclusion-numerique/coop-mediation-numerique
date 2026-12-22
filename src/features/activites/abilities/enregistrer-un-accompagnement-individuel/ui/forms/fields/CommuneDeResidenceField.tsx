import Button from '@codegouvfr/react-dsfr/Button'
import type { CommuneDuCra } from '@/features/activites/ui/forms/commune-du-cra.validation'
import {
  CommuneComboBox,
  CommuneOptions,
} from '@/features/activites/ui/forms/saisie/commune-combo-box.form-options'
import { PropositionsDAdresse } from '@/libraries/ban/composants'
import type { DefaultValues } from '@/libraries/formulaire'
import { withFieldGroup } from '@/libraries/formulaire/hooks'

const COTE_DU_BOUTON = 56

const BOUTON_CARRE = {
  width: COTE_DU_BOUTON,
  maxWidth: COTE_DU_BOUTON,
  minWidth: COTE_DU_BOUTON,
}

const valeursDuGroupe: {
  communeResidence?: DefaultValues<CommuneDuCra> | null | undefined
} = {}

export const CommuneDeResidenceField = withFieldGroup({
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
            <div className="fr-mb-12v">
              <field.Input
                addonEnd={
                  <Button
                    title="Voir la liste des communes"
                    aria-label="Voir la liste des communes"
                    className="fr-border-left-0 fr-py-7v fr-pl-4v"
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
                      className="fr-mr-2v"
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
                classes={{ nativeInputOrTextArea: 'fr-input--tall' }}
                nativeInputProps={{
                  ...getInputProps(),
                  placeholder:
                    'Rechercher une commune par son nom ou son code postal',
                }}
                label="Commune de résidence du bénéficiaire"
              />
              <PropositionsDAdresse {...options} {...CommuneOptions} />
            </div>
          )}
        </field.ComboBox>
      )}
    </group.AppField>
  ),
})
