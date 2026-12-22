import Button from '@codegouvfr/react-dsfr/Button'
import type { CommuneDuCra } from '@/features/activites/ui/forms/commune-du-cra.validation'
import type { CraData } from '@/features/activites/ui/forms/cra.validation'
import {
  CommuneComboBox,
  CommuneOptions,
} from '@/features/activites/ui/forms/saisie/commune-combo-box.form-options'
import { PropositionsDAdresse } from '@/libraries/ban/composants'
import type { DefaultValues } from '@/libraries/formulaire'
import { withFieldGroup } from '@/libraries/formulaire/hooks'
import { RedAsterisk } from '@/libraries/ui/form'

const valeursDuGroupe: Pick<DefaultValues<CraData>, 'lieuCommuneData'> = {}

export const CommuneDuLieuField = withFieldGroup({
  defaultValues: valeursDuGroupe,
  props: {} as {
    isPending: boolean
    onSelectLieuCommuneData?: ((item: CommuneDuCra) => void) | undefined
  },
  render: ({ group, isPending, onSelectLieuCommuneData }) => (
    <group.AppField name="lieuCommuneData">
      {(field) => (
        <field.ComboBox
          isPending={isPending}
          {...CommuneComboBox}
          onSelect={onSelectLieuCommuneData}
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
                    title="Voir la liste des communes"
                    aria-label="Voir la liste des communes"
                    className="fr-border-left-0"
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
                        options.setInputValue('')
                      }}
                    />
                  )
                }
                isConnected={false}
                isPending={isPending}
                nativeLabelProps={getLabelProps()}
                nativeInputProps={{
                  ...getInputProps(),
                  placeholder:
                    'Rechercher une commune par son nom ou son code postal',
                }}
                label={
                  <>
                    Commune <RedAsterisk />
                  </>
                }
              />
              <PropositionsDAdresse {...options} {...CommuneOptions} />
            </>
          )}
        </field.ComboBox>
      )}
    </group.AppField>
  ),
})
