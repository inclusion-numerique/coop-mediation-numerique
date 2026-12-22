import Button from '@codegouvfr/react-dsfr/Button'
import { useRef } from 'react'
import type { ComboBoxData } from '@/libraries/formulaire/fields-components'
import { withFieldGroup } from '@/libraries/formulaire/hooks'
import { inject } from '@/libraries/nextjs/injection'
import { Options } from '@/libraries/ui/primitives'
import { LigneDuTag } from '../../../../ui/components/LigneDuTag'
import type { DestinationAffichee } from '../../action/rechercher-des-destinations.key'
import { RECHERCHER_DES_DESTINATIONS_ACTION_KEY } from '../../action/rechercher-des-destinations.key'

const rechercher =
  (sourceId: string) =>
  async (recherche: string): Promise<{ items: DestinationAffichee[] }> => {
    const resultat = await inject(RECHERCHER_DES_DESTINATIONS_ACTION_KEY)({
      sourceId,
      recherche,
    })
    return { items: resultat.success ? [...resultat.data] : [] }
  }

const cleDeLaDestination = ({ tag }: DestinationAffichee): string => tag.id

const destinationEnLigne = ({ item }: { item: DestinationAffichee }) => (
  <LigneDuTag tag={item.tag} accompagnements={item.accompagnements} small />
)

const comboBoxDesDestinations = (
  sourceId: string,
): ComboBoxData<DestinationAffichee> => ({
  itemToString: (destination) => destination?.tag.nom ?? '',
  itemToKey: cleDeLaDestination,
  loadSuggestions: rechercher(sourceId),
})

const valeursDuGroupe: { destination?: DestinationAffichee | null } = {}

export const ChampDeLaDestination = withFieldGroup({
  defaultValues: valeursDuGroupe,
  props: {} as {
    enCours: boolean
    suggestions: DestinationAffichee[]
    sourceId: string
  },
  render: function Rendu({ group, enCours, suggestions, sourceId }) {
    const conteneurRef = useRef<HTMLDivElement>(null)
    return (
      <group.AppField name="destination">
        {(field) => (
          <field.ComboBox
            isPending={enCours}
            defaultItems={suggestions}
            {...comboBoxDesDestinations(sourceId)}
          >
            {({
              getLabelProps,
              getInputProps,
              getToggleButtonProps,
              ...options
            }) => (
              <>
                <div ref={conteneurRef}>
                  <field.Input
                    addonEnd={
                      <Button
                        title="Voir la liste des tags"
                        aria-label="Voir la liste des tags"
                        className="fr-border-left-0 fr-py-7v fr-pl-4v"
                        iconId="fr-icon-search-line"
                        {...getToggleButtonProps({ type: 'button' })}
                      />
                    }
                    addinEnd={
                      field.state.value != null && (
                        <Button
                          title="Désélectionner le tag"
                          aria-label="Désélectionner le tag"
                          type="button"
                          size="large"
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
                    isPending={enCours}
                    nativeLabelProps={getLabelProps()}
                    classes={{ nativeInputOrTextArea: 'fr-input--tall' }}
                    nativeInputProps={{
                      ...getInputProps(),
                      placeholder: 'Rechercher un tag de destination',
                    }}
                    label="Sélectionner le tag de destination&nbsp;:"
                  />
                </div>
                <Options
                  {...options}
                  itemToKey={cleDeLaDestination}
                  renderItem={destinationEnLigne}
                  anchorRef={conteneurRef}
                  className="fr-index-2000"
                />
              </>
            )}
          </field.ComboBox>
        )}
      </group.AppField>
    )
  },
})
