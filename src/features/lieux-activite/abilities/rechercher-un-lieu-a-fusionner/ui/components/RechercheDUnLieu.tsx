'use client'

import Button from '@codegouvfr/react-dsfr/Button'
import { useAppForm, useHydrated } from '@/libraries/formulaire/hooks'
import { pluriel } from '@/libraries/pluriel'
import { Options } from '@/libraries/ui/primitives'
import {
  LieuAFusionnerComboBox,
  LieuAFusionnerOptions,
  type LieuChoisi,
  rechercheMinimum,
} from '../forms/LieuAFusionnerComboBox'

const RechercheDUnLieu = ({
  excludeStructureIds = [],
  defaultStructure,
  onSelect,
}: {
  excludeStructureIds?: string[]
  defaultStructure?: LieuChoisi | undefined
  onSelect: (lieu: LieuChoisi) => void
}) => {
  const valeursInitiales: { lieu: LieuChoisi | null } = {
    lieu: defaultStructure ?? null,
  }

  const form = useAppForm({ defaultValues: valeursInitiales })

  const isPending = !useHydrated()

  return (
    <form.AppForm>
      <form.AppField name="lieu">
        {(field) => (
          <field.ComboBox
            isPending={isPending}
            onSelect={onSelect}
            {...LieuAFusionnerComboBox(excludeStructureIds)}
          >
            {({
              getLabelProps,
              getInputProps,
              getToggleButtonProps,
              payload,
              ...optionsProps
            }) => {
              const {
                recherche = '',
                enCours = false,
                nonAffiches = 0,
              } = payload
              const rechercheFaite =
                !enCours && recherche.trim().length >= rechercheMinimum

              const sansResultat =
                rechercheFaite && optionsProps.items.length === 0

              const tronquee =
                rechercheFaite &&
                optionsProps.items.length > 0 &&
                nonAffiches > 0

              return (
                <>
                  <field.Input
                    addonEnd={
                      <Button
                        title="Rechercher"
                        aria-label="Rechercher"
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
                      placeholder: 'Rechercher une structure...',
                    }}
                    label="Structure"
                    hideLabel
                  />
                  <Options
                    {...optionsProps}
                    {...LieuAFusionnerOptions}
                    showEmpty={sansResultat}
                    footer={
                      tronquee ? (
                        <p className="fr-text--sm fr-text-mention--grey fr-mb-0">
                          Précisez votre recherche&nbsp;: {nonAffiches}{' '}
                          {pluriel(
                            nonAffiches,
                            'structure n’est pas affichée',
                            'structures ne sont pas affichées',
                          )}
                        </p>
                      ) : null
                    }
                  >
                    {sansResultat ? (
                      <p className="fr-text--sm fr-text-mention--grey fr-mb-0">
                        Aucun lieu ne correspond à votre recherche.
                      </p>
                    ) : null}
                  </Options>
                </>
              )
            }}
          </field.ComboBox>
        )}
      </form.AppField>
    </form.AppForm>
  )
}

export default RechercheDUnLieu
