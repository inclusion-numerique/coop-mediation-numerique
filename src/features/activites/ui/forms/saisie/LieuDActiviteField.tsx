import Button from '@codegouvfr/react-dsfr/Button'
import type { CraData } from '@/features/activites/ui/forms/cra.validation'
import {
  LieuComboBox,
  LieuOptions,
} from '@/features/activites/ui/forms/saisie/LieuComboBox'
import type { LieuDuCra } from '@/features/activites/ui/presenters/saisie/lieu-du-cra.presenter'
import type { DefaultValues } from '@/libraries/formulaire'
import { withFieldGroup } from '@/libraries/formulaire/hooks'
import { Options } from '@/libraries/ui/primitives'

const COTE_DU_BOUTON = 56

const BOUTON_CARRE = {
  width: COTE_DU_BOUTON,
  maxWidth: COTE_DU_BOUTON,
  minWidth: COTE_DU_BOUTON,
}

const valeursDuGroupe: Pick<DefaultValues<CraData>, 'structure'> = {}

export const LieuDActiviteField = withFieldGroup({
  defaultValues: valeursDuGroupe,
  props: {} as {
    isPending: boolean
    lieuxProposes: readonly LieuDuCra[]
  },
  render: ({ group, isPending, lieuxProposes }) => (
    <group.AppField name="structure">
      {(field) => (
        <field.ComboBox
          isPending={isPending}
          defaultItems={[...lieuxProposes]}
          {...LieuComboBox}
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
                    title="Voir la liste des lieux d’activité"
                    aria-label="Voir la liste des lieux d’activité"
                    className="fr-border-left-0 fr-py-7v fr-pl-4v"
                    style={BOUTON_CARRE}
                    priority="tertiary"
                    iconId="fr-icon-arrow-down-s-line"
                    {...getToggleButtonProps({ type: 'button' })}
                  />
                }
                addinEnd={
                  field.state.value != null && (
                    <Button
                      title="Désélectionner le lieu d’activité"
                      aria-label="Désélectionner le lieu d’activité"
                      type="button"
                      iconId="fr-icon-close-circle-fill"
                      className="fr-border-left-0 fr-py-7v fr-pl-4v"
                      style={BOUTON_CARRE}
                      priority="tertiary no outline"
                      onClick={() => {
                        field.setValue(null)
                        options.setInputValue('')
                      }}
                    />
                  )
                }
                classes={{
                  nativeInputOrTextArea: 'fr-input--tall',
                }}
                isConnected={false}
                isPending={isPending}
                nativeLabelProps={getLabelProps()}
                nativeInputProps={{
                  ...getInputProps(),
                  placeholder: 'Rechercher un lieu d’activité',
                }}
                label="Lieu d’activité"
                hideLabel
              />
              <Options {...options} {...LieuOptions} showEmpty />
            </>
          )}
        </field.ComboBox>
      )}
    </group.AppField>
  ),
})
