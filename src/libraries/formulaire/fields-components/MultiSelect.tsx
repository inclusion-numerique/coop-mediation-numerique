import Button from '@codegouvfr/react-dsfr/Button'
import type { ReactNode } from 'react'
import type { SelectOption } from '@/libraries/ui'
import { Options } from '@/libraries/ui/primitives'
import { ComboBox } from './ComboBox'
import { Input } from './Input'

type MultiSelectProps = {
  isPending: boolean
  label: ReactNode
  hint?: ReactNode | undefined
  placeholder?: string | undefined
  libelleDuBouton?: string | undefined
  grand?: boolean | undefined
  options: readonly SelectOption[]
}

const sansAccent = (texte: string): string =>
  texte
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()

const correspondA =
  (recherche: string) =>
  ({ label }: SelectOption): boolean =>
    sansAccent(label).includes(sansAccent(recherche.trim()))

const cle = (valeur: string): string => valeur

const COTE_DU_BOUTON = 48
const COTE_DU_GRAND_BOUTON = 56

const MultiSelect = ({
  isPending,
  label,
  hint,
  placeholder = 'Sélectionnez une ou plusieurs options',
  libelleDuBouton = 'Voir la liste des options',
  grand = false,
  options,
}: MultiSelectProps) => {
  const cote = grand ? COTE_DU_GRAND_BOUTON : COTE_DU_BOUTON
  const libelleDe = (valeur: string): string =>
    options.find(({ value }) => value === valeur)?.label ?? valeur

  return (
    <ComboBox<string, object>
      multiple
      isPending={isPending}
      defaultItems={options.map(({ value }) => value)}
      itemToKey={cle}
      itemToString={(valeur) => (valeur === null ? '' : libelleDe(valeur))}
      loadSuggestions={async (recherche) => ({
        items: options.filter(correspondA(recherche)).map(({ value }) => value),
      })}
    >
      {({
        getLabelProps,
        getInputProps,
        getToggleButtonProps,
        ...optionsProps
      }) => (
        <div className="fr-display-flow-root fr-mb-4v">
          <Input
            isConnected={false}
            isPending={isPending}
            label={label}
            hintText={hint}
            nativeLabelProps={getLabelProps()}
            {...(grand
              ? { classes: { nativeInputOrTextArea: 'fr-input--tall' } }
              : {})}
            nativeInputProps={{ ...getInputProps(), placeholder }}
            addonEnd={
              <Button
                title={libelleDuBouton}
                aria-label={libelleDuBouton}
                className={
                  grand
                    ? 'fr-border-left-0 fr-py-7v fr-pl-4v'
                    : 'fr-border-left-0 fr-pl-3v'
                }
                style={{ width: cote, maxWidth: cote, minWidth: cote }}
                priority="tertiary"
                iconId="fr-icon-arrow-down-s-line"
                disabled={isPending}
                {...getToggleButtonProps({ type: 'button' })}
              />
            }
          />
          <Options
            {...optionsProps}
            className="fr-mt-n4v"
            showEmpty
            itemToKey={cle}
            renderItem={({ item }) => libelleDe(item)}
          >
            <p className="fr-text-mention--grey fr-mb-0">Aucun résultat</p>
          </Options>
        </div>
      )}
    </ComboBox>
  )
}

export default MultiSelect
